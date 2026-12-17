import assert from "node:assert/strict";
import test from "node:test";
import { getPrograms } from "../lib/catalog.ts";

test("program durations stay in the selected language", () => {
  const ru = getPrograms("ru");
  const kz = getPrograms("kz");
  const en = getPrograms("en");
  assert.equal(ru.length, 22);
  assert.deepEqual(ru.map(item => item.duration), [
    "3 часа", "5 часов", "6 часов", "6 часов", "5 часов", "5 часов", "5 часов",
    "5 часов", "6 часов", "6 часов", "6 часов", "4 часа", "16 часов", "16 часов", "6 часов",
    "6 часов", "6 часов", "6 часов", "6 часов", "6 часов", "5 часов", "6 часов",
  ]);
  assert.deepEqual(
    ru.filter(item => item.category === "Управление персоналом").map(item => item.title),
    [
      "Управление эффективностью и система KPI",
      "Управление командой",
      "HR-стратегия и HR бизнес-партнерство",
      "HR-аналитика и принятие решений",
      "Интегрированная HR-модель",
      "Организационная культура и лидерство",
      "Управление человеческими ресурсами",
    ],
  );
  assert.ok(kz.every(item => item.duration === `${item.hours} сағ`));
  assert.ok(en.every(item => item.duration === `${item.hours} hours`));
  assert.ok(kz.every(item => !/hour/i.test(item.duration)));
});
