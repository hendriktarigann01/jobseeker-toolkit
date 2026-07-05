import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import type { FeatureKey } from "@repo/types";

@Injectable()
export class ActivityLogService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: {
    userId?: string;
    action: string;
    feature?: FeatureKey;
    metadata?: Record<string, unknown>;
  }) {
    await this.prisma.activityLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        feature: params.feature,
        metadata: params.metadata as any,
      },
    });
  }
}
