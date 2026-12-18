import { databaseConfigured } from "@/lib/db";
import { features } from "@/lib/features";

export function authConfigured() {
  return databaseConfigured() && (process.env.SESSION_SECRET?.length ?? 0) >= 32;
}

export function lmsAvailable() {
  return features().lms && authConfigured();
}

export function registrationAvailable() {
  return lmsAvailable() && features().registration;
}
