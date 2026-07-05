import { SetMetadata } from "@nestjs/common";

export const IS_PUBLIC_KEY = "isPublic";

/**
 * Marks a route as accessible without authentication.
 * Used for Guest-tier features: ATS Resume Builder, Salary Calculator, Notice Period Calculator.
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
