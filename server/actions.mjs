// Actions do simulado — porte 1:1 de server/src/actions.ts do espaço.
// O cliente (bundle React) chama POST /actions {action, args} e espera
// {data} no sucesso ou {error} na falha, igual ao protocolo do SDK.

import {
  DISCIPLINES,
  QUESTIONS,
  shuffle,
  toPublic,
  normalizeName,
  aggregate,
} from "./bank.mjs";
import {
  allAttemptsDesc,
  allAttempts,
  insertAttempt,
  attemptsByNameKey,
} from "./db.mjs";

const DISCIPLINE_KEYS = DISCIPLINES.map((d) => d.key);

// O SQLite devolve snake_case; o resto do código usa camelCase.
function mapRow(r) {
  return {
    id: r.id,
    name: r.name,
    nameKey: r.name_key,
    score: r.score,
    correct: r.correct,
    total: r.total,
    durationSec: r.duration_sec,
    breakdown: r.breakdown,
    createdAt: r.created_at,
  };
}

function fail(message) {
  const err = new Error(message);
  err.status = 400;
  throw err;
}

function isInt(n) {
  return Number.isInteger(n);
}

function validateChoice(choice) {
  if (choice !== null && (!isInt(choice) || choice < 0 || choice > 4)) {
    fail("Resposta inválida.");
  }
}

const actions = {
  getHome() {
    const rows = allAttemptsDesc().map(mapRow);
    const ranking = aggregate(rows).map((p, i) => ({ position: i + 1, ...p }));
    return {
      ranking: ranking.slice(0, 100),
      recent: rows.slice(0, 12).map((r) => ({
        id: r.id,
        name: r.name,
        score: r.score,
        correct: r.correct,
        total: r.total,
        durationSec: r.durationSec,
        createdAt: new Date(r.createdAt).toISOString(),
      })),
      stats: {
        players: ranking.length,
        attempts: rows.length,
        perfects: rows.filter((r) => r.score >= 100).length,
        bankTotal: QUESTIONS.length,
      },
      bank: DISCIPLINES.map((d) => ({
        discipline: d.key,
        label: d.label,
        examCount: d.examCount,
        points: d.points,
        bankCount: QUESTIONS.filter((q) => q.discipline === d.key).length,
      })),
    };
  },

  startExam(args) {
    const mode = args?.mode;
    if (mode !== "completo" && mode !== "treino") fail("Modo inválido.");
    if (mode === "treino") {
      const discipline = args?.discipline ?? "especificos";
      if (!DISCIPLINE_KEYS.includes(discipline)) fail("Disciplina inválida.");
      const pool = QUESTIONS.filter((q) => q.discipline === discipline);
      return { questions: shuffle(pool).slice(0, 20).map(toPublic) };
    }
    const picked = [];
    for (const d of DISCIPLINES) {
      const pool = shuffle(QUESTIONS.filter((q) => q.discipline === d.key));
      picked.push(...pool.slice(0, d.examCount));
    }
    return { questions: picked.map(toPublic) };
  },

  checkAnswer(args) {
    const id = args?.id;
    const choice = args?.choice;
    if (typeof id !== "string" || id.length < 1) fail("Questão inválida.");
    if (!isInt(choice) || choice < 0 || choice > 4) fail("Resposta inválida.");
    const question = QUESTIONS.find((q) => q.id === id);
    if (!question) fail("Questão não encontrada.");
    return {
      correct: choice === question.correct,
      correctIndex: question.correct,
      explanation: question.explanation,
    };
  },

  submitExam(args) {
    const name = typeof args?.name === "string" ? args.name.trim() : "";
    if (name.length < 2) fail("Escreve teu nome para entrar no ranking.");
    if (name.length > 40) fail("Nome muito longo (máx. 40 caracteres).");
    const durationSec = args?.durationSec;
    if (!isInt(durationSec) || durationSec < 0 || durationSec > 60 * 60 * 8) {
      fail("Duração inválida.");
    }
    const answers = args?.answers;
    if (!Array.isArray(answers) || answers.length < 1 || answers.length > 200) {
      fail("Respostas inválidas.");
    }
    const byId = new Map(QUESTIONS.map((q) => [q.id, q]));
    const seen = new Set();
    const graded = [];
    for (const answer of answers) {
      const question = byId.get(answer?.id);
      if (!question) fail("Questão inválida no envio.");
      if (seen.has(answer.id)) fail("Questão repetida no envio.");
      seen.add(answer.id);
      validateChoice(answer.choice ?? null);
      graded.push({ question, choice: answer.choice ?? null });
    }
    // Só entra no ranking o simulado completo, na distribuição do edital.
    for (const d of DISCIPLINES) {
      const count = graded.filter((g) => g.question.discipline === d.key).length;
      if (count !== d.examCount) {
        fail(`O simulado completo precisa de ${d.examCount} questões de ${d.label}.`);
      }
    }
    const correct = graded.filter((g) => g.choice === g.question.correct).length;
    const total = graded.length;
    const score = Math.round(correct * 1.25 * 100) / 100;
    const breakdown = DISCIPLINES.map((d) => {
      const items = graded.filter((g) => g.question.discipline === d.key);
      const hits = items.filter((g) => g.choice === g.question.correct).length;
      return {
        discipline: d.key,
        label: d.label,
        correct: hits,
        total: items.length,
        points: Math.round(hits * 1.25 * 100) / 100,
        maxPoints: d.points,
      };
    });

    const displayName = name.replace(/\s+/g, " ");
    const nameKey = normalizeName(name);
    insertAttempt({
      name: displayName,
      nameKey,
      score,
      correct,
      total,
      durationSec,
      breakdown,
    });

    const rows = allAttempts().map(mapRow);
    const ranking = aggregate(rows);
    const position = ranking.findIndex((p) => p.nameKey === nameKey) + 1;
    const mine = ranking.find((p) => p.nameKey === nameKey);

    return {
      score,
      correct,
      total,
      passed: score >= 60,
      isPerfect: score >= 100,
      position,
      players: ranking.length,
      personal: {
        attempts: mine?.attempts ?? 1,
        perfects: mine?.perfects ?? 0,
        bestScore: mine?.bestScore ?? score,
      },
      breakdown,
      review: graded.map((g) => ({
        id: g.question.id,
        discipline: g.question.discipline,
        topic: g.question.topic,
        text: g.question.text,
        options: g.question.options,
        choice: g.choice,
        correctIndex: g.question.correct,
        explanation: g.question.explanation,
      })),
    };
  },

  getPlayer(args) {
    const nameKey = args?.nameKey;
    if (typeof nameKey !== "string" || nameKey.length < 1 || nameKey.length > 80) {
      fail("Nome inválido.");
    }
    const mine = attemptsByNameKey(nameKey).map(mapRow);
    return {
      name: mine[0]?.name ?? "",
      attempts: mine.map((r) => ({
        id: r.id,
        score: r.score,
        correct: r.correct,
        total: r.total,
        durationSec: r.durationSec,
        createdAt: new Date(r.createdAt).toISOString(),
      })),
    };
  },
};

export function dispatchAction(action, args) {
  const fn = actions[action];
  if (!fn) {
    const err = new Error(`Ação desconhecida: ${action}`);
    err.status = 404;
    throw err;
  }
  return fn(args ?? {});
}
