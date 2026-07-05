import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { createHash } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { AppError } from "@repo/shared";
import { DEFAULT_STARTING_CREDITS } from "@repo/constants";
import type { RegisterDto, LoginDto } from "./dto/auth.dto";

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new AppError("An account with this email already exists.", "EMAIL_TAKEN", 409);
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        name: dto.name,
        authProvider: "EMAIL",
        creditAccount: {
          create: { balance: DEFAULT_STARTING_CREDITS },
        },
      },
    });

    const tokens = await this.issueTokens(user.id, user.email);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException("Invalid email or password.");
    }

    const tokens = await this.issueTokens(user.id, user.email);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async loginWithGoogle(profile: { email: string; name: string; avatarUrl?: string }) {
    let user = await this.prisma.user.findUnique({ where: { email: profile.email } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: profile.email,
          name: profile.name,
          avatarUrl: profile.avatarUrl,
          authProvider: "GOOGLE",
          creditAccount: {
            create: { balance: DEFAULT_STARTING_CREDITS },
          },
        },
      });
    }

    const tokens = await this.issueTokens(user.id, user.email);
    return { user: this.sanitizeUser(user), ...tokens };
  }

  async refresh(refreshToken: string) {
    let payload: { sub: string; email: string };
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
      });
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token.");
    }

    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub, tokenHash, revokedAt: null },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException("Invalid or expired refresh token.");
    }

    // Rotate: revoke old, issue new
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(payload.sub, payload.email);
  }

  private async issueTokens(userId: string, email: string): Promise<AuthTokens> {
    const accessExpiresIn = this.configService.get<string>("JWT_ACCESS_EXPIRES_IN") ?? "15m";
    const refreshExpiresIn = this.configService.get<string>("JWT_REFRESH_EXPIRES_IN") ?? "7d";

    const accessToken = this.jwtService.sign(
      { sub: userId, email },
      {
        secret: this.configService.get<string>("JWT_ACCESS_SECRET"),
        expiresIn: accessExpiresIn,
      },
    );

    const refreshToken = this.jwtService.sign(
      { sub: userId, email },
      {
        secret: this.configService.get<string>("JWT_REFRESH_SECRET"),
        expiresIn: refreshExpiresIn,
      },
    );

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: this.addDurationToDate(new Date(), refreshExpiresIn),
      },
    });

    return { accessToken, refreshToken, expiresIn: 15 * 60 };
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private addDurationToDate(date: Date, duration: string): Date {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) return new Date(date.getTime() + 7 * 24 * 60 * 60 * 1000); // fallback 7d
    const value = match[1];
    const unit = match[2];
    if (!value || !unit) return new Date(date.getTime() + 7 * 24 * 60 * 60 * 1000);
    const n = Number(value);
    const msMap: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
    const multiplier = msMap[unit] ?? 86_400_000;
    return new Date(date.getTime() + n * multiplier);
  }

  private sanitizeUser(user: { passwordHash?: string | null; [key: string]: unknown }) {
    const { passwordHash: _passwordHash, ...rest } = user;
    return rest;
  }
}
