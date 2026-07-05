import { Injectable } from "@nestjs/common";
import type { SalaryCalculationInputSchema } from "@repo/validation";

export interface SalaryBreakdown {
  gross: number;
  net: number;
  deductions: {
    bpjsKesehatan: number;
    bpjsKetenagakerjaan: number;
    incomeTax: number;
  };
}

/**
 * Pure formula-based Indonesian salary calculator.
 * NO AI involvement — see doc section "6. Salary Calculator" (AI Usage: ❌ Tidak ada).
 * Rates are simplified approximations for MVP; refine against current BPJS/PPh21 regulations
 * before production use.
 */
@Injectable()
export class SalaryService {
  private readonly BPJS_KESEHATAN_RATE = 0.01; // employee portion
  private readonly BPJS_KETENAGAKERJAAN_RATE = 0.02; // employee portion (JHT)
  private readonly PTKP_SINGLE = 54_000_000; // annual, simplified
  private readonly PTKP_PER_DEPENDENT = 4_500_000;
  private readonly PTKP_MARRIED_BONUS = 4_500_000;

  calculate(input: SalaryCalculationInputSchema): SalaryBreakdown {
    const { grossSalary, maritalStatus, dependents } = input;

    const bpjsKesehatan = grossSalary * this.BPJS_KESEHATAN_RATE;
    const bpjsKetenagakerjaan = grossSalary * this.BPJS_KETENAGAKERJAAN_RATE;

    const annualGross = grossSalary * 12;
    const ptkp =
      this.PTKP_SINGLE +
      (maritalStatus === "married" ? this.PTKP_MARRIED_BONUS : 0) +
      dependents * this.PTKP_PER_DEPENDENT;

    const taxableAnnual = Math.max(0, annualGross - ptkp);
    const incomeTax = this.calculateProgressiveTax(taxableAnnual) / 12;

    const totalDeductions = bpjsKesehatan + bpjsKetenagakerjaan + incomeTax;
    const net = grossSalary - totalDeductions;

    return {
      gross: grossSalary,
      net: Math.round(net),
      deductions: {
        bpjsKesehatan: Math.round(bpjsKesehatan),
        bpjsKetenagakerjaan: Math.round(bpjsKetenagakerjaan),
        incomeTax: Math.round(incomeTax),
      },
    };
  }

  /** Simplified Indonesian PPh21 progressive bracket (2022 rules, for MVP purposes). */
  private calculateProgressiveTax(taxableAnnual: number): number {
    const brackets: Array<[number, number]> = [
      [60_000_000, 0.05],
      [190_000_000, 0.15],
      [250_000_000, 0.25],
      [4_500_000_000, 0.3],
      [Infinity, 0.35],
    ];

    let remaining = taxableAnnual;
    let previousCap = 0;
    let tax = 0;

    for (const [cap, rate] of brackets) {
      if (remaining <= 0) break;
      const bracketSize = cap - previousCap;
      const taxableInBracket = Math.min(remaining, bracketSize);
      tax += taxableInBracket * rate;
      remaining -= taxableInBracket;
      previousCap = cap;
    }

    return tax;
  }
}
