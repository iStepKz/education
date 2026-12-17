import { memo, useEffect, useId, useRef, useState } from "react";
import { heroCopy, type CrmCopy } from "@/lib/i18n/hero";
import { useI18n } from "./LocaleProvider";
import s from "./Hero.module.css";

const cycle = 22_000;
const typed = 4_100;
const checks = 5_200;
const dashboard = 9_200;
const cursor = 14_200;
const selected = cursor + 1_550;
const ready = 18_500;
const closing = 21_400;
const milestones = [typed, checks, dashboard, cursor, selected, ready, closing, cycle];

function usePlayback() {
  const player = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const playing = visible && !paused && !reduced;

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = !("IntersectionObserver" in window);
    function update() {
      setVisible(inView && !document.hidden);
      setReduced(motion.matches);
    }
    const observer = inView ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    if (player.current) observer?.observe(player.current);
    update();
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Between cues CSS handles the motion; React only ticks while typing.
  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - position.current;
    let timer: number;
    function tick() {
      const time = (performance.now() - start) % cycle;
      setElapsed(time);
      const next = milestones.find((cue) => cue > time) ?? cycle;
      timer = window.setTimeout(tick, time < typed ? 45 : Math.ceil(next - time));
    }
    timer = window.setTimeout(tick, 0);
    return () => {
      window.clearTimeout(timer);
      position.current = (performance.now() - start) % cycle;
    };
  }, [playing]);

  return { player, playing, paused, setPaused, time: reduced ? ready : elapsed };
}

function Spark() {
  return (
    <svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M17 4C19 16 21 18 34 21 21 24 19 26 17 38 14 26 12 24 0 21 12 18 14 16 17 4Z" />
      <path d="M33 0Q34 6 40 7Q34 8 33 14Q32 8 26 7Q32 6 33 0Z" />
    </svg>
  );
}

const Aura = memo(function Aura() {
  const id = useId();
  return (
    <div className={s.aura}>
      <svg className={s.waves} viewBox="0 0 620 240" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id={id}>
            <stop stopColor="#4386ff" />
            <stop offset=".43" stopColor="#71dcff" />
            <stop offset=".65" stopColor="#a1fff9" />
            <stop offset="1" stopColor="#16ddcc" />
          </linearGradient>
        </defs>
        <g stroke={`url(#${id})`}>
          {Array.from({ length: 26 }, (_, i) => (
            <path
              key={i}
              opacity={0.17 + i * 0.018}
              strokeWidth={i === 25 ? 2 : 0.8}
              d={`M-8 ${48 + i * 4} C118 ${260 - i * 7} 180 ${-35 + i * 9} 310 120
                 S510 ${247 - i * 10} 628 ${70 + i * 3}`}
            />
          ))}
        </g>
      </svg>
      <div className={s.orb}>
        <div className={s.ribbons}>
          {[0, 60, 120].map((angle) => <i key={angle} style={{ rotate: `${angle}deg` }} />)}
        </div>
        <Spark />
      </div>
    </div>
  );
});

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="m5 12 5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Assistant({ t, time }: { t: CrmCopy; time: number }) {
  const prefix = t.prompt.indexOf(" ", 16);
  const count = prefix + Math.floor((t.prompt.length - prefix) * Math.min(time / typed, 1));
  return (
    <div className={s.assistant}>
      <Aura />
      {time < checks ? (
        <div className={s.prompt}>
          <span>{t.prompt.slice(0, count)}<i /></span>
          <span className={s.reserve}>{t.prompt.slice(count)}</span>
        </div>
      ) : (
        <ul className={s.checks}>
          {t.checks.map((label, index) => (
            <li key={index} style={{ animationDelay: `${index * 700}ms` }}><Check />{label}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

const team = {
  sales: 48.6, clients: 328, deals: 126, target: 92,
  funnel: [328, 241, 182, 126], kpi: [98, 94, 89],
  line: "M0 82 Q13 84 25 67 T53 59 T82 52 T112 46 T142 40 T173 25 T201 28 T226 21 T250 8",
};
const manager = {
  sales: 5.2, clients: 42, deals: 18, target: 98,
  funnel: [42, 35, 26, 18], kpi: [9, 6, 3],
  line: "M0 90 Q16 86 25 76 T55 72 T85 55 T112 29 T141 43 T170 45 T198 25 T227 16 T250 5",
};

function SalesChart({ line, t }: { line: string; t: CrmCopy }) {
  const fill = useId();
  return (
    <div className={s.chart}>
      <b>{t.chart}</b>
      <svg viewBox="0 0 250 100" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id={fill} x2="0" y2="1">
            <stop stopColor="#2facef" stopOpacity=".6" />
            <stop offset="1" stopColor="#257fff" stopOpacity=".02" />
          </linearGradient>
        </defs>
        <path d="M0 10H250M0 40H250M0 70H250M0 99H250" stroke="#40557a" strokeDasharray="3 5" />
        <g key={line}>
          <path d={`${line} V100 H0 Z`} fill={`url(#${fill})`} />
          <path d={line} stroke="#50e4e8" strokeWidth="3" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <div>{t.months.map((month) => <span key={month}>{month}</span>)}</div>
    </div>
  );
}

function Dashboard({ t, time }: { t: CrmCopy; time: number }) {
  const { locale } = useI18n();
  const { product, indicator } = heroCopy[locale];
  const filtered = time >= selected;
  const data = filtered ? manager : team;
  const sales = data.sales.toLocaleString(locale === "en" ? "en" : "ru");
  const values = [`${sales} ${t.million} ₸`, data.clients, data.deals, `${data.target}%`];
  return (
    <div className={s.dashboard} data-filtered={filtered}>
      <div className={s.sidebar}>
        <Spark />
        <svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" /></svg>
        <svg viewBox="0 0 24 24"><path d="M3 20V4m0 16h18M8 16v-5m5 5V5m5 11V8" /></svg>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
      </div>
      <div className={s.overview}>
        <strong>{filtered ? t.managers[0] : t.overview}</strong>
        <span>{product}</span>
      </div>
      <div className={s.kpis}>
        {[t.sales, t.clients, t.deals, t.target].map((name, i) => (
          <div key={name}>
            {name}
            <strong key={values[i]}>{values[i]}</strong>
          </div>
        ))}
      </div>
      <SalesChart t={t} line={data.line} />
      <div className={s.funnel}>
        <b>{t.funnel}</b>
        {data.funnel.map((n, i) => (
          <span key={n} style={{ width: `${100 - i * 16}%` }}>{n}</span>
        ))}
      </div>
      <div className={s.ranking}>
        <b>{filtered ? t.details : t.ranking}<span>{filtered ? t.deals : indicator}</span></b>
        {(filtered ? t.accounts : t.managers).map((label, i) => (
          <div key={label}>
            <i>{label[0]}</i>{label}
            <span><i style={{ width: `${filtered ? data.kpi[i] / data.deals * 100 : data.kpi[i]}%` }} /></span>
            <strong>{data.kpi[i]}{!filtered && "%"}</strong>
            {i === 0 && time >= cursor && !filtered && (
              <svg className={s.cursor} viewBox="0 0 28 32" fill="white" stroke="#14244a" strokeWidth="1.5">
                <path d="M2 2 25 16 15 18 21 28 15 31 10 20 3 27Z" />
              </svg>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CrmAnimation() {
  const { locale } = useI18n();
  const copy = heroCopy[locale];
  const t = copy.crm;
  const { player, playing, paused, setPaused, time } = usePlayback();
  const stage = [checks, dashboard, cursor, ready].filter((cue) => time >= cue).length;
  const control = paused ? t.resume : t.pause;

  return (
    <div ref={player} className={s.player} data-playing={playing}>
      <p className="sr-only">{t.description}</p>
      <div className={s.toolbar}>
        <Spark />
        <strong>{copy.assistant}</strong>
        <span>{t.demo}</span>
        <button type="button" onClick={() => setPaused(!paused)} aria-label={control} title={control}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M6 3v18l15-9z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
          </svg>
        </button>
      </div>
      <div className={s.scene} data-closing={time >= closing} aria-hidden="true">
        {(time < dashboard || time >= closing) && <Assistant t={t} time={time >= closing ? 0 : time} />}
        {time >= dashboard && <Dashboard t={t} time={time} />}
      </div>
      <div className={s.footer} aria-hidden="true">
        {stage === 4 ? <Check /> : <span>0{stage + 1} / 05</span>}
        <b key={stage}>{t.stages[stage]}</b>
        <div className={s.track}><i style={{ animationDuration: `${cycle}ms` }} /></div>
      </div>
    </div>
  );
}
