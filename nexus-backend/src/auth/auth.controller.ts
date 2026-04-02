import {
  Body,
  Controller,
  Get,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { LogoutDto } from './dto/logout.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';
import { GuestSessionDto } from './dto/guest-session.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  register(@Body() dto: RegisterDto, @Res({ passthrough: true }) response: Response) {
    return this.authService.register(dto, response);
  }

  @Post('login')
  @Public()
  @ApiOperation({ summary: 'Login with email and password' })
  login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    return this.authService.login(dto, response);
  }

  @Post('refresh')
  @Public()
  @ApiOperation({ summary: 'Refresh access token' })
  refresh(@Body() dto: RefreshTokenDto, @Res({ passthrough: true }) response: Response) {
    return this.authService.refresh(dto.refreshToken, response);
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout the current session' })
  logout(@Body() body: LogoutDto) {
    return this.authService.logout(body.userId ?? null, body.sessionId ?? null);
  }

  @Post('guest')
  @Public()
  @ApiOperation({ summary: 'Initialize a guest session' })
  initGuestSession(@Body() dto: GuestSessionDto, @Res({ passthrough: true }) response: Response) {
    return this.authService.initGuestSession(dto, response);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user' })
  me(@CurrentUser() user: { userId?: string; sub?: string; email?: string }) {
    return this.authService.me((user.userId ?? user.sub) ?? '');
  }
}
