# CONTEXT.md — Simulado Guarda Municipal de Imperatriz

Atualizado: 28/12/2026 ~18:30 -03.

## State

- Banco de 320 questões juntado, validado e testado localmente; push
  parcial no GitHub (20 textos, commit `210afef9`); 4 binários
  pendentes por falta de meio de upload binário; redeploy Coolify
  pendente (exige navegador); site ao vivo ainda serve o banco de 144
  com o ranking do Fernando intacto (71,25 pts, 57/80, 1792 s).
- Próximo passo: enviar os 4 binários, push dos DEV/ ajustados,
  redeploy na Coolify, verificação ao vivo (ver `DEV/HANDOFF.md`).

## Edital (verdade única)

- Edital nº 001/2026, banca Fundação Sousândrade (FSADU).
- 30 vagas imediatas + 50 CR; só ensino médio; base R$ 2.833,21.
- Inscrições 18/01–08/03/2027, taxa R$ 110.
- **Prova Objetiva 04/04/2027**, 80 questões, 4 horas, 5 alternativas,
  1,25 ponto por questão, 100 pontos, corte 60 pontos.
- Distribuição (Anexo III): Português 15, Informática 10, Raciocínio
  Lógico 7, Imperatriz 8, Específicos 40.
- PDF oficial: `~/workspace/edital-guarda-imperatriz/edital-001-2026-guarda-municipal-imperatriz.pdf`
  (fora do repo).

## Banco (28/12/2026, pós-correção da auditoria)

| Disciplina | Banco | Prova |
|---|---|---|
| Língua Portuguesa | 60 | 15 |
| Noções de Informática | 40 | 10 |
| Raciocínio Lógico | 28 | 7 |
| Aspectos de Imperatriz – MA | 32 | 8 |
| Conhecimentos Específicos | 160 | 40 |
| **Total** | **320** | **80** |

- Fonte canônica: `~/workspace/simulado-guarda-imperatriz-deploy/bank/`
  (`<disciplina>.json` + `questions.json` gerado).
- Correções aplicadas nesta rodada: por51 reescrita (era duplicata exata
  de por29 — mesmas 5 opções); log03 com valor trocado de R$ 2.800,00
  para R$ 2.000,00 (o valor antigo era próximo demais do salário real
  e podia ser fixado como se fosse o vencimento); por20 reescrita pelos
  autores (não testa mais o verbo "haver" — resolve o achado por02×por20
  da auditoria).
- Validação: ids únicos (320), 5 opções, `correctIndex` 0–4,
  `explanation` em todas, zero enunciados duplicados, zero dados de
  edital antigo (001/2025, 2.824, 05/04/2026, 12/01/2026, 50 vagas,
  2h30, 2.800).
- O material de estudo no bundle já traz os trechos novos (Decreto
  11.841/2023, Decreto 11.615/2023, 160ª posição) e zero dados antigos.

## App

- Zero dependências, Node 24 (`node:http` + `node:sqlite`).
- `POST /actions` (`getHome`, `startExam`, `checkAnswer`, `submitExam`,
  `getPlayer`), `GET /healthz` (`{ok:true}`), `GET /_viewer`.
- Ranking em SQLite, `DATA_DIR` (padrão `./data`); na Coolify, volume
  persistente `/app/data`.
- OG/Twitter + `og-image.jpg` (1200×630), `favicon.ico`, `favicon.png`
  (512), `apple-touch-icon.png` (180) em `public/`.

## Deploy

- Repo: `FernandoBolzan/simulado-guarda-imperatriz` (branch `main`),
  público, criado 28/12/2026.
- Coolify: projeto "Fernando Bolzan", app existente, porta 3000,
  healthcheck `GET /healthz`, domínio
  `guarda-imperatriz.fernandobolzan.com`, volume `/app/data`.
- DNS Cloudflare: A `guarda-imperatriz` → 95.217.11.123 (proxied) +
  CNAME `www` → `guarda-imperatriz` (proxied).
- **Site ao vivo ainda serve o banco de 144** (deploy 28/12 ~10:50);
  o banco de 320 só entra no ar após push + redeploy.
- Ranking ao vivo: 1º lugar Fernando Bolzan — 71,25 pts, 57/80,
  1792 s (29min52s), tentativa de 28/12 12:07. **O volume `/app/data`
  não pode ser apagado nem recriado — o ranking tem que sobreviver.**

## Histórico curto

- 28/12 ~10:59: site no ar com banco de 144 (2× a prova por disciplina).
- 28/12: auditoria achou cobertura incompleta do Anexo IV (~45 subtópicos
  com zero questão) e 1 duplicata; autores ampliaram o banco para 320.
- 28/12 ~13:31: teste local do app de 144, tudo passando.
- 28/12 ~18:05: junção do banco de 320 + teste local completo (31 checks).
- 28/12 ~18:15–18:25: push parcial (20 textos, commit `210afef9`);
  binários bloqueados; verificação ao vivo pré-deploy feita.

## Commands

```bash
# Teste local (matar servidor velho na 3199 antes)
rm -rf /tmp/gmi-test-data
DATA_DIR=/tmp/gmi-test-data PORT=3199 node repo/server/server.mjs

# Push de arquivos de texto
/opt/hatch/bin/github push-files --owner FernandoBolzan \
  --repo simulado-guarda-imperatriz --branch main \
  --message "<msg>" \
  --source-dir ~/workspace/simulado-guarda-imperatriz-deploy/repo \
  --paths-file ~/workspace/simulado-guarda-imperatriz-deploy/push-paths.nul

# Gates do Maestro
~/.local/bin/orquestrador-maestro check-dev-gates \
  --project-path ~/workspace/simulado-guarda-imperatriz-deploy/repo
```

## Constraints And Risks

- **Volume `/app/data` na Coolify é intocável** — apagar ou recriar zera
  o ranking (tentativa do Fernando: 71,25 pts, 28/12 12:07).
- **Binários não sobem pelo MCP nem pelo `push-files`** (UTF-8 only);
  `gh` não está autenticado nesta VM. Upload dos 4 binários depende de
  navegador ou git autenticado.
- **Dados de edital antigo são proibidos** em qualquer conteúdo:
  001/2025, R$ 2.824, 05/04/2026, 12/01/2026, 50 vagas, 2h30.
- Dockerfile nunca testado localmente (sem Docker nesta VM).
- Servidor de teste velho na porta 3199 invalida testes se não for morto.

## Next Context

- Enviar os 4 binários; push dos DEV/ ajustados; redeploy na Coolify;
  verificação ao vivo completa (roteiro em `DEV/VERIFY.md`); registrar
  `maestro verify` e `check-dev-gates` no `DEV/VERIFY.md`.
