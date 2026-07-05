import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Standard shadcn/ui className merge helper.
 * Shared here so both the frontend app and any future ui components
 * use the exact same merge behavior.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
