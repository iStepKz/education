import type { Slug } from "@/lib/catalog/model";
import styles from "../components/Catalog.module.css";

// Two ink layers per illustration, drawn on the same 100 × 76 panel.
const artwork: Record<Slug, { line: string; accent: string }> = {
  "ai-for-business": {
    line: "M10 62V45m24 17V34m24 28V43m24 19V29M5 69h90",
    accent: "M7 32 34 13l24 14L87 5M72 5h15v15",
  },
  "ai-for-employees": {
    line: "M53 43H31L14 56V43H9a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6h49a6 6 0 0 1 6 6v12M15 17h37M15 29h19",
    accent: "M44 52v4a6 6 0 0 0 6 6h20l14 10V62h6a6 6 0 0 0 6-6V36a6 6 0 0 0-6-6H60M65 46h1m9 0h1m9 0h1",
  },
  "vibe-coding": {
    line: "M50 65H9a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5h74a5 5 0 0 1 5 5v20M4 24h84M14 16h.1M23 16h.1M14 35h28v19H14Z",
    accent: "M57 35 95 49 80 54l10 11-7 7-11-11-5 13Z",
  },
  "vibe-coding-for-developers": {
    line: "M5 17 50 2l45 15-45 16ZM5 51l45 16 45-16",
    accent: "M5 34l45 16 45-16M20 29 5 34m75-5 15 5",
  },
  "ai-for-lawyers": {
    line: "M50 6v61M29 69h42M14 16h72M19 16 5 43h28Zm62 0L67 43h28Z",
    accent: "M5 43a14 14 0 0 0 28 0Zm62 0a14 14 0 0 0 28 0ZM44 16a6 6 0 1 0 12 0 6 6 0 1 0-12 0",
  },
  "ai-for-finance": {
    line: "M45 70H9V5h76v20M9 21h76M9 37h37M9 53h30M30 21v49",
    accent: "M56 52a19 19 0 1 0 38 0 19 19 0 1 0-38 0M67 44h16M67 50h16m-8 0v11",
  },
  "ai-for-hr": {
    line: "M36 21a14 14 0 1 0 28 0 14 14 0 1 0-28 0M23 68a27 24 0 0 1 54 0Z",
    accent: "M20 17a10 10 0 0 0 0 20M4 59a17 17 0 0 1 15-15M80 17a10 10 0 0 1 0 20m1 7a17 17 0 0 1 15 15",
  },
  "ai-for-marketing": {
    line: "M9 24h20L68 6v54L29 43H9a9.5 9.5 0 0 1 0-19ZM29 24v19M14 43l6 25h14l-6-25",
    accent: "M81 20l10-8m-9 21h14M81 46l10 8",
  },
  "ai-video": {
    line: "M5 6h90v64H5ZM5 18h90M5 58h90M22 6v12m19-12v12M59 6v12M78 6v12M22 58v12m19-12v12m18-12v12m19-12v12",
    accent: "M42 27v22l20-11Z",
  },
  "ai-agents": {
    line: "M4 26h24v24H4ZM70 3h24v24H70ZM70 49h24v24H70Z",
    accent: "M28 38h12q10 0 10-10V15h19M40 38q10 0 10 10v13h19",
  },
  "excel-kpi": {
    line: "M5 68V10m0 58h91M20 55V39h12v16m13 0V21h12v34",
    accent: "M70 55V6h12v49",
  },
  "ai-governance": {
    line: "M50 3Q32 15 14 15v14q0 27 36 43 36-16 36-43V15Q68 15 50 3Z",
    accent: "m33 36 12 12 22-23",
  },
  itil: {
    line: "M12 43V37a38 33 0 0 1 76 0v15q0 16-24 16H50M45 68h10",
    accent: "M11 30h13v26H11a8 8 0 0 1-8-8V38a8 8 0 0 1 8-8Zm78 0H76v26h13a8 8 0 0 0 8-8V38a8 8 0 0 0-8-8Z",
  },
  "project-management": {
    line: "M5 20h90M10 9v11M30 9v11M50 9v11M70 9v11M90 9v11M10 32h35v10H10Z",
    accent: "M48 42h12v10h30v12H60V52M28 53v11h17",
  },
  "ai-project-management": {
    line: "M52 5H8v65h81V48M20 27l5 5 9-12m7 7h11M20 49l5 5 9-12m7 7h25",
    accent: "M77 3q2 16 18 18-16 2-18 18-2-16-18-18Q75 19 77 3Z",
  },
  "hr-performance": {
    line: "M14 18h52v40H14ZM24 30h32M24 40h24M24 50h18",
    accent: "M72 28h16v34H72ZM76 40l4 4 8-10",
  },
  "hr-team": {
    line: "M36 24a12 12 0 1 0 24 0 12 12 0 1 0-24 0M22 66a26 20 0 0 1 52 0",
    accent: "M16 30a9 9 0 0 0 0 18M78 30a9 9 0 0 1 0 18M8 62a16 14 0 0 1 14-14m56 0a16 14 0 0 1 14 14",
  },
  "hr-strategy": {
    line: "M18 58 40 36l16 12 26-28",
    accent: "M70 20h16v16M18 66h64",
  },
  "hr-analytics": {
    line: "M8 66V12m0 54h84M22 52V36h12v16m14 0V24h12v28",
    accent: "M68 52V16h12v36",
  },
  "hr-model": {
    line: "M38 8h24v16H38ZM12 48h22v16H12Zm54 0h22v16H66Z",
    accent: "M50 24v12H23v12m27-12h27v12",
  },
  "hr-culture": {
    line: "M50 66V30M50 30c-16-2-24-12-24-22 14 2 22 10 24 22Zm0 0c16-2 24-12 24-22-14 2-22 10-24 22Z",
    accent: "M28 66h44",
  },
  "hr-management": {
    line: "M36 21a14 14 0 1 0 28 0 14 14 0 1 0-28 0M23 68a27 24 0 0 1 54 0Z",
    accent: "M20 17a10 10 0 0 0 0 20M80 17a10 10 0 0 1 0 20",
  },
};

export function CourseArt({ slug }: { slug: Slug }) {
  const { line, accent } = artwork[slug];
  return (
    <div className={styles.art} aria-hidden="true">
      <svg viewBox="-180 -72 360 144" fill="none">
        <g stroke="currentColor" opacity=".25">
          <path d="M-200 26h49l32-32h75M-160-25h48l34 34h48M46 4h64l28-28h62M58 29h72l20 20h50" />
          <circle r="90" /><circle r="111" />
        </g>
        <g fill="currentColor">
          <circle cx="-151" cy="26" r="4" /><circle cx="138" cy="-24" r="4" />
          <rect x="-74" y="-46" width="140" height="95" rx="14" transform="rotate(-9)" />
        </g>
        <rect x="-60" y="-49" width="138" height="96" rx="14" fill="#10b9b3" transform="rotate(8)" />
        <rect x="-67" y="-47" width="134" height="94" rx="13" fill="white" />
        <g transform="translate(-50 -38)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={line} stroke="currentColor" />
          <path d={accent} stroke="#009b97" />
        </g>
        <path d="M104 20v18m-9-9h18M-99-39v14m-7-7h14" stroke="#009b97" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
