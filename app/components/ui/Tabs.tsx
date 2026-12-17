"use client";

import { useId, useState, type ReactNode } from "react";

type Tab = { id: string; label: ReactNode; content: ReactNode };

export function Tabs({ label, items }: { label: string; items: Tab[] }) {
  const prefix = useId();
  const [selected, setSelected] = useState(items[0]?.id);
  const current = items.find((item) => item.id === selected) ?? items[0];

  return (
    <>
      <div role="tablist" aria-label={label}>
        {items.map(({ id, label }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${prefix}-tab-${id}`}
            aria-controls={`${prefix}-panel-${id}`}
            aria-selected={id === current.id}
            tabIndex={id === current.id ? 0 : -1}
            onClick={() => setSelected(id)}
            onKeyDown={(event) => {
              const positions: Record<string, number> = {
                ArrowRight: (index + 1) % items.length,
                ArrowLeft: (index + items.length - 1) % items.length,
                Home: 0,
                End: items.length - 1,
              };
              const next = items[positions[event.key]];
              if (!next) return;
              event.preventDefault();
              setSelected(next.id);
              document.getElementById(`${prefix}-tab-${next.id}`)?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {items.map(({ id, content }) => (
        <div
          key={id}
          id={`${prefix}-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`${prefix}-tab-${id}`}
          hidden={id !== current.id}
        >
          {id === current.id && content}
        </div>
      ))}
    </>
  );
}
