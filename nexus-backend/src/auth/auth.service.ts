import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomBytes, randomUUID, pbkdf2Sync, timingSafeEqual } from 'crypto';
import type { Response } from 'express';
import { estimateTokens } from '../common/utils/token.util';
import { SessionsService } from '../sessions/sessions.service';
import { TokensService } from '../tokens/tokens.service';
import { UsersService } from '../users/users.service';
import { GuestSessionDto } from './dto/guest-session.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly sessionsService: SessionsService,
    private readonly tokensService: TokensService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto, response?: Response) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    const existing = this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new BadRequestException('Email is already registered');
    }

    const user = this.usersService.create({
      name: dto.name,
      email: dto.email,
      passwordHash: this.hashPassword(dto.password),
    });

    const session = this.sessionsService.initSession({
      userId: user._id,
      isGuest: false,
      sessionId: dto.sessionId ?? randomUUID(),
    });

    const tokens = await this.issueTokens(user._id, user.email, session.sessionId);
    this.usersService.updateRefreshToken(user._id, this.hashToken(tokens.refreshToken));
    this.sessionsService.attachUser(session.sessionId, user._id);
    this.trackAuthUsage('register', user._id, session.sessionId, dto.email);
    this.setAuthCookies(response, tokens.accessToken, tokens.refreshToken);

    return {
      user: this.usersService.toPublicUser(user),
      ...tokens,
      sessionId: session.sessionId,
    };
  }

  async login(dto: LoginDto, response?: Response) {
    const user = this.usersService.findByEmailWithPassword(dto.email);
    if (!user || !this.verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const session = this.sessionsService.initSession({
      userId: user._id,
      isGuest: false,
      sessionId: dto.sessionId ?? randomUUID(),
    });

    const tokens = await this.issueTokens(user._id, user.email, session.sessionId);
    this.usersService.updateRefreshToken(user._id, this.hashToken(tokens.refreshToken));
    this.sessionsService.attachUser(session.sessionId, user._id);
    this.trackAuthUsage('login', user._id, session.sessionId, dto.email);
    this.setAuthCookies(response, tokens.accessToken, tokens.refreshToken);

    return {
      user: this.usersService.toPublicUser(user),
      ...tokens,
      sessionId: session.sessionId,
    };
  }

  async refresh(refreshToken: string, response?: Response) {
    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token');
    }

    const payload = await this.jwtService.verifyAsync(refreshToken, {
      secret:
        this.configService.get<string>('JWT_REFRESH_SECRET') ?? 'dev-refresh-secret',
    });

    const user = this.usersService.findById(payload.sub as string);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = this.hashToken(refreshToken);
    if (!user.refreshTokenHash || user.refreshTokenHash !== tokenHash) {
      throw new UnauthorizedException('Refresh token has been revoked');
    }

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        sessionId: payload.sessionId,
      },
      {
        secret: this.configService.get<string>('JWT_SECRET') ?? 'dev-secret',
        expiresIn: 15 * 60,
      },
    );

    this.setAccessCookie(response, accessToken);
    return { accessToken };
  }

  logout(userId: string | null, sessionId: string | null) {
    if (userId) {
      this.usersService.clearRefreshToken(userId);
    }
    if (sessionId) {
      this.sessionsService.touchSession(sessionId);
    }

    return { success: true };
  }

  initGuestSession(dto: GuestSessionDto, response?: Response) {
    const session = this.sessionsService.initSession({
      sessionId: dto.sessionId ?? randomUUID(),
      isGuest: true,
      userId: null,
    });

    const guestToken = this.jwtService.sign(
      {
        sessionId: session.sessionId,
        isGuest: true,
      },
      {
        secret: this.configService.get<string>('JWT_SECRET') ?? 'dev-secret',
        expiresIn: 7 * 24 * 60 * 60,
      },
    );

    this.setAuthCookies(response, guestToken);
    this.tokensService.track({
      agentName: 'Auth',
      actionType: 'guest-init',
      inputTokens: estimateTokens(session.sessionId),
      outputTokens: estimateTokens(guestToken),
      modelId: 'system',
      sessionId: session.sessionId,
      userId: null,
    });

    return {
      sessionId: session.sessionId,
      guestToken,
    };
  }

  me(userId: string) {
    const user = this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return { user: this.usersService.toPublicUser(user) };
  }

  private async issueTokens(userId: string, email: string, sessionId: string) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: userId,
        email,
        sessionId,
      },
      {
        secret: this.configService.get<string>('JWT_SECRET') ?? 'dev-secret',
        expiresIn: 15 * 60,
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: userId,
        email,
        sessionId,
      },
      {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ??
          'dev-refresh-secret',
        expiresIn: 7 * 24 * 60 * 60,
      },
    );

    return { accessToken, refreshToken };
  }

  private setAuthCookies(
    response: Response | undefined,
    accessToken: string,
    refreshToken?: string,
  ) {
    if (!response) {
      return;
    }

    response.cookie?.('accessToken', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 15 * 60 * 1000,
    });

    if (refreshToken) {
      response.cookie?.('refreshToken', refreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
    }
  }

  private setAccessCookie(response: Response | undefined, accessToken: string) {
    if (!response) {
      return;
    }

    response.cookie?.('accessToken', accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 15 * 60 * 1000,
    });
  }

  private hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    const hash = pbkdf2Sync(password, salt, 120000, 64, 'sha512').toString('hex');
    return `pbkdf2$120000$${salt}$${hash}`;
  }

  private verifyPassword(password: string, stored: string) {
    const [algorithm, rounds, salt, hash] = stored.split('$');
    if (algorithm !== 'pbkdf2' || !rounds || !salt || !hash) {
      return false;
    }

    const computed = pbkdf2Sync(password, salt, Number(rounds), 64, 'sha512');
    const expected = Buffer.from(hash, 'hex');
    return expected.length === computed.length && timingSafeEqual(expected, computed);
  }

  private hashToken(token: string) {
    return pbkdf2Sync(token, 'nexusai-refresh', 1, 64, 'sha512').toString('hex');
  }

  private trackAuthUsage(
    actionType: string,
    userId: string,
    sessionId: string,
    seedText: string,
  ) {
    this.tokensService.track({
      agentName: 'Auth',
      actionType,
      inputTokens: estimateTokens(seedText),
      outputTokens: 8,
      modelId: 'system',
      sessionId,
      userId,
    });
  }
}
