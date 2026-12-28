# SPECS/ACTIVE.md — Especificação ativa

## 1. Simulado completo

- 80 questões sorteadas do banco na distribuição oficial: Português 15,
  Informática 10, Raciocínio Lógico 7, Imperatriz 8, Específicos 40.
- 100 pontos (1,25 por acerto), cronômetro de 4h (14.400 s), corte 60.
- `startExam({mode:"completo"})` devolve só `id`, `discipline`, `topic`,
  `text`, `options` — **nunca** `correct`/`correctIndex`/`explanation`.
- `submitExam` rejeita qualquer envio fora da distribuição exata
  (`"O simulado completo precisa de N questões de ..."`), rejeita
  questão repetida no mesmo envio e questão desconhecida.
- Resposta: `score`, `correct`, `total`, `passed` (≥60), `isPerfect`,
  `position`, `players`, `personal`, `breakdown` por disciplina e
  `review` com gabarito + explicação de todas as 80.

## 2. Treino por disciplina

- `startExam({mode:"treino", discipline})`: até 20 questões sorteadas
  da disciplina (Lógica: 20 de 28; Imperatriz: 20 de 32).
- `checkAnswer({id, choice})`: `{correct, correctIndex, explanation}`;
  id desconhecido ou escolha fora de 0–4 → erro 400.

## 3. Ranking

- Persistente em SQLite (`DATA_DIR`; na Coolify, volume `/app/data`).
- Agregação: melhor nota, nº de notas 100, média, nº de tentativas,
  desempate por menor duração na melhor nota e primeira vez que a
  atingiu. `getHome` devolve ranking (top 100), recentes, `stats`
  (`players`, `attempts`, `perfects`, `bankTotal`) e `bank` com
  `bankCount` por disciplina.
- `getPlayer({nameKey})`: histórico de tentativas do candidato
  (nome normalizado: minúsculas, sem acento, espaços simples).

## 4. Material de estudo e dados do edital

- Material por disciplina (Anexo IV), plano de estudo, índices do TAF,
  dados do edital — todos do Edital nº 001/2026, sem dado de edital
  antigo (001/2025, R$ 2.824, 05/04/2026, 12/01/2026, 50 vagas, 2h30).
- Home exibe `bankTotal` dinâmico (320) — é o tamanho do banco, não o
  da prova (a prova sorteia 80).

## 5. Infra

- `GET /` 200 (SPA fallback 200), `GET /healthz` `{ok:true}`,
  `GET /_viewer` `{ok:true, result:null}`.
- Assets OG/favicon em `public/` servidos com 200.
- Dockerfile: node:24-alpine, porta 3000, volume `/app/data`.
- Sem dependências externas; sem segredo no repo.

## Como verificar (resumo)

Ver `DEV/VERIFY.md` — roteiro completo local + ao vivo. Critério de
aceite: todos os checks passando, banco 320 no ar, ranking do Fernando
intacto após o deploy.
