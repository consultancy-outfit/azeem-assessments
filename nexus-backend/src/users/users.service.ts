import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { MockDbService } from '../common/services/mock-db.service';
import { UserRecord } from '../common/domain.types';

@Injectable()
export class UsersService {
  constructor(private readonly db: MockDbService) {}

  create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRecord['role'];
  }) {
    const now = new Date();
    const user: UserRecord = {
      _id: randomUUID(),
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      role: input.role ?? 'user',
      preferences: {
        defaultModel: 'gpt-4o-mini',
        theme: 'light',
        language: 'en',
      },
      tokenStats: {
        totalUsed: 0,
        totalCost: 0,
      },
      refreshTokenHash: null,
      createdAt: now,
      updatedAt: now,
    };

    return this.db.saveUser(user);
  }

  findByEmail(email: string) {
    const user = this.db.getUserByEmail(email);
    if (!user) {
      return null;
    }

    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }

  findByEmailWithPassword(email: string) {
    return this.db.getUserByEmail(email);
  }

  findById(id: string) {
    return this.db.getUserById(id);
  }

  findByIdPublic(id: string) {
    const user = this.findById(id);
    return user ? this.toPublicUser(user) : null;
  }

  toPublicUser(user: UserRecord) {
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferences: user.preferences,
      tokenStats: user.tokenStats,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  updateRefreshToken(userId: string, refreshTokenHash: string) {
    const user = this.db.getUserById(userId);
    if (!user) {
      return null;
    }

    user.refreshTokenHash = refreshTokenHash;
    user.updatedAt = new Date();
    return this.db.saveUser(user);
  }

  clearRefreshToken(userId: string) {
    const user = this.db.getUserById(userId);
    if (!user) {
      return null;
    }

    user.refreshTokenHash = null;
    user.updatedAt = new Date();
    return this.db.saveUser(user);
  }

  addTokenUsage(userId: string, tokens: number, cost: number) {
    const user = this.db.getUserById(userId);
    if (!user) {
      return null;
    }

    user.tokenStats.totalUsed += tokens;
    user.tokenStats.totalCost += cost;
    user.updatedAt = new Date();
    return this.db.saveUser(user);
  }
}
