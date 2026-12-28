# HANDOFF.md — Simulado Guarda Municipal de Imperatriz

Atualizado: 28/12/2026 ~18:30 -03.

## Snapshot

- Banco de 320 questões juntado, validado e testado localmente (31 checks,
  todos passando). `bank/questions.json` idêntico a
  `repo/server/questions.json` (sha256
  `765c637d9cefde7f9f7ffaa13f84268651b41a77eab0085c4ef352661109d165`).
- **Push parcial concluído**: 20 arquivos de texto no GitHub, commit
  `210afef9079d353971dc19cfc393de25ea5bc74a` (main). Os 4 arquivos
  binários (og-image.jpg, favicon.ico, favicon.png, apple-touch-icon.png)
  **não foram enviados** — o `push-files` é UTF-8 only e o MCP
  `create_or_update_file` não aceita binário (uma tentativa com base64
  gerou arquivo corrompido, revertida no commit `b19f99879d42c2f0579d82ed3e05734b8906e79b`).
- **Deploy na Coolify NÃO feito** — exige navegador/login; sem token de
  API salvo. Site ao vivo ainda serve o banco de 144.
- Ranking ao vivo intacto (verificado 28/12 ~18:24): Fernando Bolzan,
  71,25 pts, 57/80, 1792 s, 28/12 12:07, 1º lugar.

## Latest Work

- Junção do banco de 320 + validação + teste local (28/12 ~18:00–18:10).
- `repo/README.md` atualizado; `server/bank.mjs` corrigido ("144 autorais");
  `DEV/` criado e ajustado aos gates do Maestro (`check-dev-gates`).
- Push dos 20 arquivos de texto (commit `210afef9`); tentativa de upload
  do binário `apple-touch-icon.png` via MCP corrompeu o arquivo (base64
  armazenado como texto, 2804 bytes em vez de 2101) e foi revertida
  (commit `b19f9987`).
- Verificação ao vivo pré-deploy: /healthz ok, getHome bankTotal 144,
  ranking do Fernando intacto.

## Recent Entries

- 28/12 ~10:50 — v1 no ar (banco 144), repo criado, Coolify + Cloudflare.
- 28/12 ~11:50 — correção da checagem do navegador (0 dados antigos).
- 28/12 ~13:31 — teste local do app de 144, tudo passando.
- 28/12 (tarde) — auditoria + ampliação do banco para 320 pelos autores.
- 28/12 ~18:00–18:10 — junção final do banco de 320 + teste local.
- 28/12 ~18:15–18:25 — push parcial (20 textos) + bloqueio dos binários.

## Próximo passo (ordem)

1. **Enviar os 4 binários** por um meio que suporte binário (navegador no
   github.com, `gh` autenticado, ou git com credencial): `public/og-image.jpg`
   (94.643 bytes), `public/favicon.ico` (3.766), `public/favicon.png`
   (6.009), `public/apple-touch-icon.png` (2.101). Sem eles, o site no ar
   terá 404 em `/og-image.jpg`, `/favicon.ico`, `/favicon.png` e
   `/apple-touch-icon.png` (o `index.html` já referencia todos).
2. **Push das correções dos arquivos DEV/** (esta rodada de ajustes aos
   gates) — texto, vai pelo `push-files` normal.
3. **Redeploy na Coolify** do app EXISTENTE (projeto "Fernando Bolzan"),
   no navegador (https://coolify.greenhub.buzz, login salvo).
   **NÃO apagar, não recriar, não tocar no volume `/app/data`** — o
   ranking do Fernando TEM que sobreviver.
4. **Verificação ao vivo** (roteiro em `DEV/VERIFY.md`): /healthz,
   getHome com bankTotal 320, ranking do Fernando intacto
   (getPlayer nameKey "fernando bolzan": 71.25, 57/80, 1792s), bundle
   sem dados antigos + trechos novos, OG/assets 200, simulado completo
   de 80 questões contra o site ao vivo com nome "Teste Verificacao"
   (registrar que a tentativa entra no ranking).

## Atenção

- Servidor de teste antigo (porta 3199, banco de 144) estava rodando
  desde as 18:01 e foi morto — se algum teste futuro falhar com
  bankTotal 144, conferir primeiro se não há servidor velho na porta.
- `DATA_DIR` de teste usado: `/tmp/gmi-test-data` (3 tentativas de
  "Teste Verificacao Local": 100, 50, 100). É lixo de teste local,
  não afeta o site ao vivo.
- Dockerfile nunca foi testado localmente (sem Docker nesta VM); o
  build real acontece na Coolify.
