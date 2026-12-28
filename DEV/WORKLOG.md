# WORKLOG.md — Simulado Guarda Municipal de Imperatriz

## 28/12/2026 ~10:50 — v1 no ar (banco 144)

- Repo `FernandoBolzan/simulado-guarda-imperatriz` criado (público).
- Push inicial (13 arquivos) via `/opt/hatch/bin/github push-files`.
- App na Coolify (projeto "Fernando Bolzan", porta 3000, healthcheck
  `/healthz`, volume `/app/data`), domínio
  `guarda-imperatriz.fernandobolzan.com` (Cloudflare A → 95.217.11.123).
- Verificação ao vivo: site respondendo, /healthz ok, getHome bankTotal
  144, distribuição 15/10/7/8/40, ranking vazio.
- Fernando fez a primeira tentativa: 71,25 pts, 57/80, 29min52s
  (28/12 12:07), 1º lugar do ranking.

## 28/12/2026 ~11:50 — correção da checagem do navegador

- Checagem rápida tinha relatado dados de edital antigo na página de
  estudo (001/2025, 50 vagas, R$ 2.824, prova 05/04/2026); conferência
  direta do arquivo servido provou 0 ocorrências — só dados do 001/2026.

## 28/12/2026 ~13:31 — teste local do app de 144

- Servidor de teste porta 3199, DATA_DIR em /tmp: tudo passou (GET /,
  /healthz, getHome 144, startExam 80 na distribuição, sem vazamento de
  gabarito, treino Lógica 14, checkAnswer, submitExam 100 pts e rejeição
  de distribuição errada, persistência após reinício).
- Bug achado e corrigido no teste: `correctIndex` vs `correct` em
  `bank.mjs`.

## 28/12/2026 (tarde) — auditoria + ampliação do banco

- Auditoria do banco de 144: reclamação "edital antigo" NÃO procede
  (0 dados antigos); reclamação "número de questões" procede em parte
  (144 é o banco, a prova sorteia 80 — site não explicava); problema
  real: cobertura incompleta do Anexo IV (~45 subtópicos com 0 questão).
- Autores ampliaram o banco para 320 (60/40/28/32/160) e corrigiram o
  material de estudo (Decretos 11.841/2023 e 11.615/2023, 160ª posição);
  OG/favicon adicionados; espaço sincronizado.

## 28/12/2026 ~18:00–18:10 — junção final do banco de 320

- `bank/questions.json` regenerado (ordem portugues, informatica,
  logica, imperatriz, especificos) e copiado para
  `repo/server/questions.json` (hash idêntico).
- Achados na validação e correções:
  - por51 era duplicata exata de por29 (mesmas 5 opções) → reescrita
    com polissemia de "folha".
  - log03 com R$ 2.800,00 (próximo do salário real) → R$ 2.000,00
    (resposta R$ 2.200,00).
  - por02×por20 (achado da auditoria) já resolvido pelos autores:
    por20 agora testa sujeito composto posposto, não o verbo "haver".
  - Demais pares Jaccard ≥0,55: mesmo tópico, conteúdos distintos,
    0 opções em comum — legítimos.
- Validação final: 320 total, 60/40/28/32/160, ids únicos, 5 opções,
  correctIndex 0–4, explanation em todas, zero duplicados, zero dados
  antigos (001/2025, 2.824, 05/04/2026, 12/01/2026, 50 vagas, 2h30).
- Bundle conferido: 0 dados antigos; 11.841/2023, 11.615/2023 e
  160ª posição presentes; OG tags e 4 assets OK.
- `README.md` atualizado; comentário "144 autorais" em `bank.mjs`
  corrigido; `DEV/` criado; `app/` vazio removido; `push-paths.nul`
  atualizado (24 arquivos).
- Teste local (porta 3199, DATA_DIR `/tmp/gmi-test-data`): 31 checks,
  todos passando; persistência em 2 reinícios. Servidor velho da
  porta 3199 (banco 144, desde 18:01) morto antes do teste.
- Pendente: push + redeploy Coolify + verificação ao vivo.

## 28/12/2026 ~18:15–18:35 — push parcial + bloqueios (binários e Coolify)

- Spec: `DEV/SPECS/ACTIVE.md` — banco de 320 no ar, OG/assets 200, ranking intacto.
- Changed: push de 20 arquivos de texto ao GitHub (commit `210afef9`); DEV/
  ajustado aos gates do Maestro (INDEX.md criado; headings `## Snapshot`,
  `## State`, `## Goal` etc. adicionados); `STATUS.md` atualizado.
- Verified: local 31/31 checks (28/12 ~18:05); ao vivo pré-deploy 28/12 ~18:24
  (/healthz ok, bankTotal 144, ranking do Fernando intacto: 71,25 pts, 57/80,
  1792 s); `maestro verify` FALHOU (instalação — perfis globais ausentes);
  `check-dev-gates` FALHOU na 1ª rodada (estrutura DEV/) — corrigido, a re-rodar.
- Next context: enviar os 4 binários por meio com suporte a binário; push dos
  DEV/ ajustados; redeploy na Coolify (navegador, volume `/app/data` intocável);
  verificação ao vivo pós-deploy (roteiro em `DEV/VERIFY.md`).
- Push do `push-files` rejeitou `public/og-image.jpg` ("is not UTF-8") —
  a ferramenta é texto apenas. Tentativa de `create_or_update_file` com
  base64 gerou arquivo corrompido no repo (base64 armazenado como texto,
  2804 bytes em vez de 2101; blob sha divergente) — revertida por
  `delete_file` (commit `b19f9987`). Os 4 binários seguem fora do repo.
- `gh` não está autenticado nesta VM; nenhum token de API da Coolify
  salvo. Deploy e upload binário dependem de navegador/login.

## 28/12/2026 ~18:35–18:40 — gates do Maestro + 2º push

- Spec: `DEV/SPECS/ACTIVE.md` — DEV/ conforme os gates do Maestro.
- Changed: `DEV/WORKLOG.md` com bullets `Spec:/Changed:/Verified:/
  Next context:` (o parser exige bullets `- Label:`); 2º push dos 8
  arquivos DEV/ (commit `ee55ff29`).
- Verified: `check-dev-gates` **passed** (6 entradas, máx. 12); único
  warning: hotspot de recorrência 28/12/2026 (6) — as 6 entradas são
  do mesmo dia porque o projeto inteiro aconteceu hoje; sem ação.
  `maestro verify` FALHOU (instalação — perfis globais ausentes).
  Confirmado no GitHub: `server/questions.json` com 191.737 bytes.
- Next context: enviar os 4 binários; redeploy na Coolify (navegador,
  volume `/app/data` intocável); verificação ao vivo pós-deploy.
