import { clsx } from "clsx";
import type { ClassValue } from "clsx";

/**
 * Merge NativeWind class names.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
