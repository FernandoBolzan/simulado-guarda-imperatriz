# DEV/ — arquivos de controle (Orquestrador Maestro)

Pasta de trabalho do projeto. Não é servida pelo site; vai para o repo
para que o estado do projeto viaje junto com o código.

| Arquivo | Conteúdo |
|---|---|
| `AGENTS.md` | Regras de trabalho no repo (verdade única, banco, deploy) |
| `README.md` | Este índice |
| `CONTEXT.md` | Contexto atual: edital, banco, deploy, estado ao vivo |
| `SPECS/ACTIVE.md` | Especificação ativa (o que o app faz e como é verificado) |
| `HANDOFF.md` | Estado para a próxima sessão/agente |
| `WORKLOG.md` | Registro cronológico do que foi feito |
| `VERIFY.md` | Roteiro de verificação com prova (local + ao vivo) |

## Estado (28/12/2026 ~18:10 -03)

- Banco de 320 questões juntado e validado; `server/questions.json`
  idêntico a `bank/questions.json` (sha256
  `765c637d9cefde7f9f7ffaa13f84268651b41a77eab0085c4ef352661109d165`).
- Teste local de ponta a ponta: 31 checks, todos passando (ver
  `VERIFY.md`).
- Push para o GitHub e redeploy na Coolify: **pendentes** (ver
  `HANDOFF.md` — dependem de push via API e de redeploy; volume
  `/app/data` intocável).
- Site ao vivo ainda serve o banco antigo de 144 questões até o deploy.
