import { notFound } from "next/navigation";
import { features } from "@/lib/features";
import { lmsAvailable } from "@/lib/auth/ready";

export function requireLmsFlag() {
  if (!features().lms) notFound();
  return lmsAvailable();
}
