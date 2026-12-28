# VERIFY.md — Roteiro de verificação com prova

## A. Banco (local, sem rede)

```bash
cd ~/workspace/simulado-guarda-imperatriz-deploy
python3 - <<'EOF'
import json, unicodedata, re
merged = json.load(open("bank/questions.json", encoding="utf-8"))
# total 320; por disciplina 60/40/28/32/160; ids únicos; 5 opções;
# correctIndex 0-4; explanation preenchida; zero enunciados duplicados;
# zero dados antigos: 001/2025, 2.824, 05/04/2026, 12/01/2026,
# 50 vagas, 2h30
EOF
sha256sum bank/questions.json repo/server/questions.json  # idênticos
```

## B. Teste local de ponta a ponta

```bash
rm -rf /tmp/gmi-test-data
DATA_DIR=/tmp/gmi-test-data PORT=3199 node repo/server/server.mjs &
# (matar qualquer servidor velho na 3199 antes — um com o banco de 144
#  ficou rodando e invalida o teste)
```

Checks (todos devem passar):

1. `GET /` 200 com o título; `GET /healthz` `{ok:true}`.
2. `GET /og-image.jpg`, `/favicon.ico`, `/favicon.png`,
   `/apple-touch-icon.png` → 200. `GET /index.html` contém `og:image`
   e `twitter:card`.
3. `getHome`: `stats.bankTotal` 320; `bank` com bankCount
   60/40/28/32/160.
4. `startExam {mode:"completo"}`: 80 questões, distribuição exata
   15/10/7/8/40, 80 ids únicos, 5 opções cada, **sem** `correct`,
   `correctIndex` ou `explanation` na resposta.
5. `startExam {mode:"treino", discipline:"logica"}`: 20 questões.
6. `checkAnswer {id, choice}`: certa → `correct:true` + `correctIndex`
   + `explanation`; errada → `correct:false`; id inválido → 400.
7. `submitExam` com 80/80 certas: score 100, `passed:true`,
   `isPerfect:true`, breakdown 18.75/12.5/8.75/10/50, posição 1/1,
   review com 80 itens.
8. `submitExam` com 79 questões → 400 (distribuição errada);
   com questão repetida no mesmo envio → 400 "Questão repetida no envio."
9. `getPlayer {nameKey}`: histórico de tentativas.
10. Matar o servidor e reiniciar com o mesmo `DATA_DIR`: ranking
    intacto (mesmo nº de jogadores/tentativas).

**Resultado 28/12 ~18:05: 31 checks, todos passando.** (Detalhe: a
primeira bateria teve 1 "FAIL" que era um check errado do script de
teste — um reenvio válido de 80 respostas únicas, aceito como 3ª
tentativa — e não um defeito do servidor; a rejeição real de duplicata
foi confirmada depois: 400 "Questão repetida no envio.")

## C. Verificação ao vivo (após push + redeploy)

Contra https://guarda-imperatriz.fernandobolzan.com:

1. `GET /healthz` → `{ok:true}`.
2. `getHome`: `bankTotal` 320, distribuição 15/10/7/8/40.
3. Ranking vivo com a tentativa do Fernando intacta:
   `getPlayer {nameKey:"fernando bolzan"}` → 71.25, 57/80, 1792 s.
4. Bundle servido: grep por dado de edital antigo = 0 ocorrências
   (001/2025, 2.824, 05/04/2026, 12/01/2026, 50 vagas, 2h30);
   contém 11.841/2023, 11.615/2023, 160ª posição.
5. OG tags no HTML servido; `/og-image.jpg`, `/favicon.ico`,
   `/favicon.png`, `/apple-touch-icon.png` → 200.
6. Simulado completo de 80 questões de ponta a ponta ao vivo
   (startExam + submitExam, nome "Teste Verificacao", distribuição
   exata, sem vazamento de gabarito). **A tentativa entra no ranking —
   registrar no relatório.**
7. `~/.local/bin/orquestrador-maestro verify` no repo; registrar o
   resultado.

## D. Maestro

```bash
~/.local/bin/orquestrador-maestro verify   # no repo
```
