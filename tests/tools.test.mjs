import assert from "node:assert/strict";
import test from "node:test";
import { records } from "../lib/catalog/model.ts";
import { choices, diagnose, questions } from "../lib/tools/diagnostics.ts";

const initial = Object.fromEntries(questions.map(key => [key, choices[key][0]]));

test("diagnostics: require seven valid answers before generating results", () => {
  assert.equal(questions.length, 7);
  assert.equal(diagnose({}), null);
  for (const key of questions) {
    assert.equal(diagnose({ ...initial, [key]: undefined }), null);
    assert.equal(diagnose({ ...initial, [key]: "unknown" }), null);
  }
});

test("diagnostics: size and industry tailor recommendations, not readiness", () => {
  const start = diagnose(initial);
  assert.equal(start.score, 0);
  assert.equal(start.level, "start");
  assert.equal(start.next, "rules");
  const legal = diagnose({ ...initial, size: "enterprise", industry: "legal" });
  assert.equal(legal.score, start.score);
  assert.notEqual(legal.format, start.format);
  assert.ok(legal.programs.includes("ai-for-lawyers"));
  const expert = diagnose({ ...initial, task: "development", usage: "integrated", policy: "reviewed", skills: "advanced" });
  assert.equal(expert.score, 100);
  assert.equal(expert.level, "mature");
  assert.equal(expert.programs[0], "vibe-coding-for-developers");
});

test("diagnostics: every profile recommends three distinct published programs", () => {
  function check(answers, index) {
    if (index === questions.length) {
      const { programs, score } = diagnose(answers);
      assert.ok(score >= 0 && score <= 100);
      assert.equal(programs.length, 3);
      assert.equal(new Set(programs).size, 3);
      for (const slug of programs) assert.equal(records[slug]?.published, true);
      return;
    }
    const key = questions[index];
    for (const option of choices[key]) check({ ...answers, [key]: option }, index + 1);
  }
  check({}, 0);
});
