# AGENTS.md — Simulado Guarda Municipal de Imperatriz

Instruções de trabalho neste repositório. Ler antes de qualquer mudança.

## O que é

Site de simulado do concurso da Guarda Municipal de Imperatriz – MA,
Edital nº 001/2026 (Fundação Sousândrade), prova objetiva 04/04/2027.
App standalone, zero dependências: Node 24 puro (`node:http` +
`node:sqlite`). Frontend é o bundle React do projeto original, servido
estático. Deploy: GitHub `FernandoBolzan/simulado-guarda-imperatriz` →
Coolify (projeto "Fernando Bolzan") → https://guarda-imperatriz.fernandobolzan.com.

## Verdade única

- Edital nº 001/2026. PDF oficial e texto extraído ficam FORA do repo, na
  pasta de deploy (`~/workspace/edital-guarda-imperatriz/`).
- Distribuição oficial (Anexo III): Português 15, Informática 10,
  Raciocínio Lógico 7, Imperatriz 8, Específicos 40 = 80 questões,
  100 pontos, 1,25 por questão, 4h, corte 60 pontos.
- Banco: 320 questões autorais (60/40/28/32/160). Fonte canônica:
  `../bank/<disciplina>.json` (pasta de deploy, fora do repo);
  `bank/questions.json` é a junção dos 5 arquivos nessa ordem;
  `server/questions.json` é a cópia idêntica usada pelo servidor.
- NUNCA inventar dado de edital. Dados proibidos (de edital antigo):
  001/2025, R$ 2.824, 05/04/2026, 12/01/2026, 50 vagas, 2h30,
  prova de 40 questões.

## Regras de mudança

1. **Banco**: editar só `bank/<disciplina>.json`, regenerar
   `bank/questions.json` (ordem: portugues, informatica, logica,
   imperatriz, especificos) e copiar para `server/questions.json`;
   conferir hash idêntico. Validar: total 320; por disciplina
   60/40/28/32/160; ids únicos; 5 opções; `correctIndex` 0–4;
   `explanation` preenchida; nenhum enunciado duplicado (normalização +
   Jaccard com ≥3 opções iguais = duplicata real); zero dados antigos.
2. **Código**: `server/bank.mjs` (disciplinas/distribuição) e
   `server/actions.mjs` (regras) são porte 1:1 do espaço original — não
   mudar regra de sorteio, correção ou ranking sem registrar em
   `DEV/WORKLOG.md` e retestar de ponta a ponta.
3. **Teste local obrigatório antes de push**: subir o servidor numa porta
   de teste com `DATA_DIR` em `/tmp` e rodar o roteiro de
   `DEV/VERIFY.md` (getHome 320, startExam 80 na distribuição exata, sem
   vazamento de gabarito, treino Lógica 20, checkAnswer, submitExam
   100 pts e rejeição de distribuição errada, persistência após reinício).
4. **Deploy**: nunca apagar, recriar ou tocar no volume `/app/data` da
   Coolify — o ranking vive nele. Redeploy do app existente apenas.
5. **Frontend**: o bundle em `public/assets/` vem do espaço; não editar
   JS minificado à mão. Mudança de estudo/conteúdo = novo bundle do
   espaço + verificação de dados antigos no bundle servido.

## Estrutura

- `public/` — frontend + `og-image.jpg`, favicons, meta OG/Twitter
- `server/` — `server.mjs`, `actions.mjs`, `bank.mjs`, `db.mjs`, `questions.json`
- `Dockerfile` — node:24-alpine, porta 3000, volume `/app/data`
- `DEV/` — controle do Orquestrador Maestro (este arquivo, README,
  CONTEXT, SPECS/ACTIVE, HANDOFF, WORKLOG, VERIFY)
