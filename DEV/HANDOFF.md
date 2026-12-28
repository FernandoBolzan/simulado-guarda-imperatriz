# HANDOFF.md — Simulado Guarda Municipal de Imperatriz

Atualizado: 28/12/2026 ~18:10 -03 (junção do banco de 320 concluída,
teste local passando; push + deploy + verificação ao vivo pendentes).

## Feito nesta rodada

- `bank/questions.json` regenerado dos 5 arquivos de disciplina
  (60/40/28/32/160 = 320) e copiado para `repo/server/questions.json`
  (hash idêntico, sha256
  `765c637d9cefde7f9f7ffaa13f84268651b41a77eab0085c4ef352661109d165`).
- Correções no banco: por51 reescrita (duplicata exata de por29);
  log03 com R$ 2.800,00 → R$ 2.000,00.
- Validação completa do banco: ids únicos, 5 opções, correctIndex 0–4,
  zero enunciados duplicados (incl. Jaccard ≥0,55 com ≥3 opções iguais),
  zero dados de edital antigo.
- `repo/README.md` atualizado (banco 320, tabela, fonte canônica).
- `repo/server/bank.mjs`: comentário de "144 autorais" corrigido.
- `repo/DEV/` criado (AGENTS, README, CONTEXT, SPECS/ACTIVE, HANDOFF,
  WORKLOG, VERIFY).
- Bundle conferido: zero dados antigos; trechos novos presentes
  (11.841/2023, 11.615/2023, 160ª posição); OG tags e assets OK.
- Teste local de ponta a ponta: 31 checks, todos passando (o único
  "FAIL" da primeira bateria era um check errado do meu próprio script
  de teste — um reenvio válido — e o comportamento real foi confirmado
  depois: questão repetida no mesmo envio → 400 "Questão repetida no
  envio."). Persistência verificada em 2 reinícios com o mesmo DATA_DIR.
- Diretório vazio `app/` da primeira montagem: **removido**.
- `push-paths.nul` atualizado com todos os arquivos do repo.

## Próximo passo (ordem)

1. **Push** (ver comando em `~/workspace/simulado-guarda-imperatriz-deploy/STATUS.md`):
   `/opt/hatch/bin/github push-files --owner FernandoBolzan --repo
   simulado-guarda-imperatriz --branch main --message "Simulado GMI:
   banco 320 questões (Anexo IV 001/2026), OG/favicon, estudo corrigido"
   --source-dir .../repo --paths-file .../push-paths.nul`.
   Se pedir aprovação/login/captcha e travar: PARAR e reportar o
   bloqueio exato.
2. **Redeploy na Coolify** do app EXISTENTE (projeto "Fernando Bolzan").
   **NÃO apagar, não recriar, não tocar no volume `/app/data`** — o
   ranking do Fernando (71,25 pts, 57/80, 1792 s, 28/12 12:07, 1º lugar)
   TEM que sobreviver. Se exigir navegador/login: PARAR e reportar o
   que falta para o agente principal fazer no navegador.
3. **Verificação ao vivo** (roteiro em `DEV/VERIFY.md`): /healthz,
   getHome com bankTotal 320, ranking do Fernando intacto
   (getPlayer nameKey "fernando bolzan": 71.25, 57/80, 1792s), bundle
   sem dados antigos + trechos novos, OG/assets 200, simulado completo
   de 80 questões contra o site ao vivo com nome "Teste Verificacao"
   (registrar que a tentativa entra no ranking).
4. Rodar `~/.local/bin/orquestrador-maestro verify` no repo e registrar.

## Atenção

- Servidor de teste antigo (porta 3199, banco de 144) estava rodando
  desde as 18:01 e foi morto — se algum teste futuro falhar com
  bankTotal 144, conferir primeiro se não há servidor velho na porta.
- `DATA_DIR` de teste usado: `/tmp/gmi-test-data` (3 tentativas de
  "Teste Verificacao Local": 100, 50, 100). É lixo de teste local,
  não afeta o site ao vivo.
- Dockerfile nunca foi testado localmente (sem Docker nesta VM); o
  build real acontece na Coolify.
