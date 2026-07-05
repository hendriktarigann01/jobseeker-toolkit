import { Injectable } from "@nestjs/common";
import type { NoticePeriodInputSchema } from "@repo/validation";
import { addDays, diffInDays, toISODate } from "@repo/utils";

export interface NoticePeriodResult {
  effectiveLastDay: string;
  daysRemaining: number;
  isCompliant: boolean;
}

/**
 * Pure date-library based calculator. NO AI — see doc section "7. Notice Period Calculator"
 * (AI Usage: ❌ Tidak ada, "Semua menggunakan Date Library").
 */
@Injectable()
export class NoticeService {
  calculate(input: NoticePeriodInputSchema): NoticePeriodResult {
    const resignationDate = new Date(input.resignationDate);
    const effectiveLastDay = addDays(resignationDate, input.noticePeriodDays);
    const today = new Date();
    const daysRemaining = Math.max(0, diffInDays(effectiveLastDay, today));

    return {
      effectiveLastDay: toISODate(effectiveLastDay),
      daysRemaining,
      isCompliant: input.noticePeriodDays >= 0,
    };
  }
}
