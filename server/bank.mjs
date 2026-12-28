// Banco de questões + regras do exame, portados de
// server/src/questions.ts do espaço (fonte que as actions leem).
// Banco ampliado em 28/12/2026: 320 questões autorais (60/40/28/32/160),
// cobrindo o Anexo IV do Edital nº 001/2026.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export const DISCIPLINES = [
  { key: "portugues", label: "Língua Portuguesa", examCount: 15, points: 18.75 },
  { key: "informatica", label: "Noções de Informática", examCount: 10, points: 12.5 },
  { key: "logica", label: "Raciocínio Lógico", examCount: 7, points: 8.75 },
  { key: "imperatriz", label: "Aspectos de Imperatriz – MA", examCount: 8, points: 10 },
  { key: "especificos", label: "Conhecimentos Específicos", examCount: 40, points: 50 },
];

export const QUESTIONS = JSON.parse(
  readFileSync(join(here, "questions.json"), "utf8"),
).map((q) => ({
  // O JSON do deploy guarda o gabarito como `correctIndex`; aqui ele volta
  // ao nome original do espaço (`correct`), que o resto do código usa.
  ...q,
  correct: q.correctIndex,
}));

export function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function toPublic(q) {
  return {
    id: q.id,
    discipline: q.discipline,
    topic: q.topic,
    text: q.text,
    options: q.options,
  };
}

export function normalizeName(name) {
  return name
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Agregação do ranking: idêntica à do espaço (actions.ts).
// Desempate: melhor nota, nº de notas 100, média, menos tentativas,
// primeira vez que atingiu a melhor nota.
export function aggregate(rows) {
  const map = new Map();
  for (const row of rows) {
    const cur = map.get(row.nameKey);
    if (!cur) {
      map.set(row.nameKey, {
        name: row.name,
        nameKey: row.nameKey,
        bestScore: row.score,
        perfects: row.score >= 100 ? 1 : 0,
        attempts: 1,
        avgScore: row.score,
        sum: row.score,
        bestDurationSec: row.durationSec,
        lastAt: new Date(row.createdAt).toISOString(),
        firstBestAt: row.createdAt,
      });
      continue;
    }
    cur.attempts += 1;
    cur.sum += row.score;
    cur.avgScore = cur.sum / cur.attempts;
    if (row.score >= 100) cur.perfects += 1;
    if (row.score > cur.bestScore) {
      cur.bestScore = row.score;
      cur.bestDurationSec = row.durationSec;
      cur.firstBestAt = row.createdAt;
      cur.name = row.name;
    } else if (row.score === cur.bestScore && row.durationSec < cur.bestDurationSec) {
      cur.bestDurationSec = row.durationSec;
    }
    if (new Date(row.createdAt).toISOString() > cur.lastAt) {
      cur.lastAt = new Date(row.createdAt).toISOString();
      cur.name = row.name;
    }
  }
  return [...map.values()]
    .sort(
      (a, b) =>
        b.bestScore - a.bestScore ||
        b.perfects - a.perfects ||
        b.avgScore - a.avgScore ||
        a.attempts - b.attempts ||
        a.firstBestAt - b.firstBestAt,
    )
    .map(({ sum: _sum, firstBestAt: _first, ...rest }) => rest);
}
