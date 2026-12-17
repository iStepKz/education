import { useState } from "react";
import { htmlLang } from "@/lib/i18n";
import type { DemoCopy } from "@/lib/i18n/demos";
import { useI18n } from "../LocaleProvider";
import s from "./Demos.module.css";

type Props = { t: DemoCopy; preview?: boolean };

function useMoney() {
  const { locale } = useI18n();
  const format = new Intl.NumberFormat(htmlLang[locale]);
  return (value: number) => `${format.format(value)} ₸`;
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className={s.metric}><span>{label}</span><strong>{value}</strong></div>;
}

function Target({ t, target, actual }: { t: DemoCopy["finance"]; target: number; actual: number }) {
  const money = useMoney();
  const percent = Math.round(actual / target * 100);
  return (
    <div className={s.card}>
      <div className={s.line}><strong>{t.kpi}</strong><b>{percent}%</b></div>
      <div className={s.track}><div style={{ width: `${Math.min(percent, 100)}%` }} /></div>
      <div className={`${s.line} ${s.muted}`}>
        <span>{t.actual}: {money(actual)}</span><span>{t.target}: {money(target)}</span>
      </div>
    </div>
  );
}

const managers = Array.from({ length: 14 }, (_, index) => index + 1);
const seedDeals = managers.flatMap((manager) =>
  [2, manager % 4, (manager + 1) % 4].map((status, index) => ({
    id: (manager - 1) * 3 + index + 1,
    manager,
    status,
    amount: 10000 * (8 + (manager * 7 + index * 3) % 14),
  })),
);

export function Crm({ t, preview }: Props) {
  const c = t.crm;
  const money = useMoney();
  const [manager, setManager] = useState(0);
  const [stage, setStage] = useState(-1);
  const [amount, setAmount] = useState("150000");
  const [deals, setDeals] = useState(seedDeals);
  const team = deals.filter((deal) => !manager || deal.manager === manager);
  const visible = team.filter((deal) => stage < 0 || deal.status === stage);
  const counts = c.stages.map((_, index) => team.filter((deal) => deal.status === index).length);
  const revenue = team.reduce((sum, deal) => sum + (deal.status === 2 ? deal.amount : 0), 0);
  const owner = manager || 1;
  const target = (manager ? 1 : managers.length) * 280000;
  const pipeline = (
    <div className={s.card}>
      <div className={s.line}>
        <strong>{c.pipeline} · {team.length}</strong>
        <span className={s.badge}>{c.conversion} · {Math.round(100 * counts[2] / team.length)}%</span>
      </div>
      <div className={s.segments} aria-hidden="true">
        {counts.map((n, index) => <i key={index} style={{ flex: n }} />)}
      </div>
      <div className={s.legend}>
        {c.stages.map((label, index) => <span key={label}>{label} · {counts[index]}</span>)}
      </div>
    </div>
  );
  const plan = <Target t={t.finance} target={target} actual={revenue} />;
  if (preview) return <div className={s.stack}>{plan}{pipeline}</div>;

  return (
    <div className={s.stack}>
      <div className={s.row}>
        <label>{c.manager}
          <select value={manager} onChange={(event) => setManager(Number(event.target.value))}>
            <option value={0}>{c.team} · 14</option>
            {managers.map((id) => <option key={id} value={id}>{c.manager} {id}</option>)}
          </select>
        </label>
      </div>
      <div className={s.split} aria-live="polite">{plan}{pipeline}</div>
      <form
        className={s.row}
        onSubmit={(event) => {
          event.preventDefault();
          const added = { id: deals.length + 1, manager: owner, amount: Number(amount), status: 0 };
          setDeals([added, ...deals]);
          setStage(-1);
        }}
      >
        <label>{c.amount}
          <input type="number" value={amount} min="1" max="99999999" required onChange={(event) => setAmount(event.target.value)} />
        </label>
        <span>{c.manager} {owner} · {c.client} {deals.length + 1}</span>
        <button className={s.primary} type="submit">+ {c.add}</button>
      </form>
      <p className={s.muted}>{c.hint}</p>
      <div className={s.line}>
        <strong aria-live="polite">{c.deals} · {visible.length}</strong>
        <select aria-label={c.status} value={stage} onChange={(event) => setStage(Number(event.target.value))}>
          <option value={-1}>{c.all}</option>
          {c.stages.map((label, index) => <option key={label} value={index}>{label}</option>)}
        </select>
      </div>
      <ul className={s.deals}>
        {visible.map((deal) => (
          <li key={deal.id} className={s.line}>
            <div>
              <strong>{c.client} {deal.id}</strong>
              <p className={s.muted}>{c.manager} {deal.manager}</p>
            </div>
            <b>{money(deal.amount)}</b>
            <select
              aria-label={`${c.client} ${deal.id} · ${c.status}`}
              value={deal.status}
              onChange={(event) => {
                const status = Number(event.target.value);
                setDeals(deals.map((item) => item.id === deal.id ? { ...item, status } : item));
              }}
            >
              {c.stages.map((label, index) => <option key={label} value={index}>{label}</option>)}
            </select>
          </li>
        ))}
        {!visible.length && <li>{c.empty}</li>}
      </ul>
    </div>
  );
}

// Thousands of tenge, with the week and month included in the longer periods.
const periods = [
  { sales: [64, 110, 87, 132, 94, 155, 105], costs: 438, target: 700 },
  { sales: [747, 651, 792, 860, 230], costs: 2180, target: 3500 },
  { sales: [1780, 2140, 1910, 2650, 2800, 3280], costs: 9320, target: 14000 },
];

export function Dashboard({ t, preview }: Props) {
  const [index, setIndex] = useState(2);
  const { sales, target, costs } = periods[index];
  const f = t.finance;
  const money = useMoney();
  const total = sales.reduce((sum, value) => sum + value, 0);
  return (
    <div className={s.stack}>
      {!preview && (
        <>
          <div className={s.row} role="group" aria-label={f.period}>
            {f.periods.map((name, i) => (
              <button key={name} type="button" className={s.secondary} aria-pressed={i === index} onClick={() => setIndex(i)}>
                {name}
              </button>
            ))}
          </div>
          <div className={s.metrics} aria-live="polite">
            <Metric label={f.revenue} value={money(1000 * total)} />
            <Metric label={f.costs} value={money(1000 * costs)} />
            <Metric label={f.profit} value={money(1000 * (total - costs))} />
          </div>
        </>
      )}
      <div className={s.card}>
        <div className={s.line}><strong>{f.series}</strong><span className={s.badge}>{f.periods[index]}</span></div>
        <div className={s.chart}>
          {sales.map((value, i) => (
            <div key={i}>
              <b>{value}</b>
              <i style={{ height: `${value / Math.max(...sales) * 75}%` }} />
              <span>{f.labels[index][i]}</span>
            </div>
          ))}
        </div>
      </div>
      {!preview && <Target t={f} target={target * 1000} actual={total * 1000} />}
    </div>
  );
}
