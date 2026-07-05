import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { InsufficientCreditsError } from "@repo/shared";
import { DEFAULT_STARTING_CREDITS } from "@repo/constants";
import type { FeatureKey } from "@repo/types";

/**
 * Central credit ledger. Every AI-invoking feature must call `spend()` BEFORE
 * calling AiService, and `refund()` if the AI call subsequently fails.
 * See doc section "Credit System".
 */
@Injectable()
export class CreditsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateAccount(userId: string) {
    return this.prisma.creditAccount.upsert({
      where: { userId },
      update: {},
      create: { userId, balance: DEFAULT_STARTING_CREDITS },
    });
  }

  async getBalance(userId: string): Promise<number> {
    const account = await this.getOrCreateAccount(userId);
    return account.balance;
  }

  async spend(userId: string, amount: number, feature: FeatureKey): Promise<void> {
    const account = await this.getOrCreateAccount(userId);

    if (account.balance < amount) {
      throw new InsufficientCreditsError(amount, account.balance);
    }

    const newBalance = account.balance - amount;

    await this.prisma.$transaction([
      this.prisma.creditAccount.update({
        where: { userId },
        data: { balance: newBalance },
      }),
      this.prisma.creditTransaction.create({
        data: {
          userId,
          feature,
          type: "SPEND",
          amount: -amount,
          balanceAfter: newBalance,
        },
      }),
    ]);
  }

  async refund(userId: string, amount: number, feature: FeatureKey): Promise<void> {
    const account = await this.getOrCreateAccount(userId);
    const newBalance = account.balance + amount;

    await this.prisma.$transaction([
      this.prisma.creditAccount.update({
        where: { userId },
        data: { balance: newBalance },
      }),
      this.prisma.creditTransaction.create({
        data: {
          userId,
          feature,
          type: "REFUND",
          amount,
          balanceAfter: newBalance,
        },
      }),
    ]);
  }
}
