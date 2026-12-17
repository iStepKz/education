import type { Locale } from "../types";
import { en } from "./en";
import { kz } from "./kz";
import { ru, type DemoCopy } from "./ru";

export const demoCopy: Record<Locale, DemoCopy> = { ru, kz, en };
export type DemoId = keyof DemoCopy["gallery"];
export type { DemoCopy };
