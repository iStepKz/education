"use client";

import { useEffect, useId, useState } from "react";
import { navigation } from "@/lib/i18n/navigation";
import { useI18n } from "./LocaleProvider";
import styles from "./Shell.module.css";

const storageKey = "istep:accessibility";
const sizes = [100, 115, 130];
const defaults = { size: 100, contrast: false };

export function Accessibility() {
  const { locale } = useI18n();
  const copy = navigation[locale];
  const id = useId();
  const [settings, setSettings] = useState(defaults);

  useEffect(() => {
    function restore() {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (stored && sizes.includes(stored.size) && typeof stored.contrast === "boolean") {
          setSettings({ size: stored.size, contrast: stored.contrast });
        }
      } catch {
        // Storage can be disabled, or contain an older settings format.
      }
    }
    restore();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.fontSize;
    if (settings.size !== 100) root.style.fontSize = `${settings.size}%`;
    root.classList.toggle(styles.contrast, settings.contrast);
    return () => {
      root.style.fontSize = previous;
      root.classList.remove(styles.contrast);
    };
  }, [settings]);

  function change(next: typeof settings) {
    setSettings(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The controls remain usable without persistent storage.
    }
  }

  return (
    <>
      <button
        type="button"
        className={styles.eye}
        popoverTarget={id}
        aria-label={copy.accessibility}
        title={copy.accessibility}
      >
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
      <section id={id} popover="auto" aria-labelledby={`${id}-title`} className={styles.settings}>
        <div className={styles.settingsTitle}>
          <h2 id={`${id}-title`}>{copy.accessibility}</h2>
          <button type="button" popoverTarget={id} popoverTargetAction="hide" aria-label={copy.close}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <fieldset>
          <legend>{copy.fontSize}</legend>
          <div className={styles.sizes}>
            {sizes.map(size => (
              <button
                type="button"
                key={size}
                aria-pressed={settings.size === size}
                onClick={() => change({ ...settings, size })}
              >
                {size}%
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          <input
            type="checkbox"
            checked={settings.contrast}
            onChange={event => change({ ...settings, contrast: event.target.checked })}
          />
          {copy.contrast}
        </label>
        <button type="button" className={styles.reset} onClick={() => change(defaults)}>{copy.reset}</button>
      </section>
    </>
  );
}
