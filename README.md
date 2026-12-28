# Simulado Guarda Municipal de Imperatriz

Site de simulado para o concurso da Guarda Municipal de Imperatriz – MA
(Edital nº 001/2026, Fundação Sousândrade). Prova objetiva: **04/04/2027**,
80 questões, 4 horas, nota de corte 60 pontos.

- **Material de estudo** por disciplina (Anexo IV do edital), plano de
  estudo, índices do TAF e dados do edital.
- **Simulado completo**: 80 questões na distribuição oficial (Português 15,
  Informática 10, Raciocínio Lógico 7, Imperatriz 8, Específicos 40),
  100 pontos, cronômetro de 4h, mapa de questões, marcar para revisar e
  retomada de onde parou (rascunho salvo no navegador).
- **Treino por disciplina**: 20 questões sorteadas, com gabarito comentado
  na hora.
- **Resultado**: nota, aprovação acima de 60, desempenho por disciplina e
  gabarito comentado de todas as questões.
- **Ranking persistente**: melhor nota, nº de notas 100, média, nº de
  tentativas e histórico por candidato.

Banco com **144 questões autorais** no estilo da banca (FSADU). Não são
questões da prova real.

## Como roda

Zero dependências externas — só Node 24 (usa `node:http` e o `node:sqlite`
embutido). O ranking fica num SQLite local em `DATA_DIR` (padrão `./data`).

```bash
node server/server.mjs   # http://localhost:3000
```

### Docker / Coolify

```bash
docker build -t simulado-guarda-imperatriz .
docker run -p 3000:3000 -v simulado-data:/app/data simulado-guarda-imperatriz
```

Na Coolify: app a partir deste repo, Dockerfile na raiz, porta 3000,
healthcheck em `/healthz`, domínio `guarda-imperatriz.fernandobolzan.com` e
**volume persistente em `/app/data`** (sem ele o ranking zera a cada deploy).

## Estrutura

- `public/` — frontend (bundle React do projeto original, servido estático)
- `server/server.mjs` — HTTP, arquivos estáticos e rotas `/actions`, `/_viewer`, `/healthz`
- `server/actions.mjs` — regras do simulado (sorteio, correção, ranking)
- `server/bank.mjs` — disciplinas, distribuição oficial e agregação do ranking
- `server/db.mjs` — SQLite local (tentativas do simulado)
- `server/questions.json` — banco de 144 questões (texto, 5 alternativas,
  gabarito e comentário)

## Endpoints

- `POST /actions` `{action, args}` — `getHome`, `startExam`, `checkAnswer`,
  `submitExam`, `getPlayer` (mesmo contrato do espaço original)
- `GET /healthz` — `{ok:true}`
