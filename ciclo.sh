#!/usr/bin/env bash
set -euo pipefail
npm install --ignore-scripts --no-audit --no-fund
# A sincronização da página pública é executada pela tarefa Sincronizar jogos do Dalmoras.
node teste.mjs
node collect.mjs
if python3 -m pip install --quiet ctranslate2 sentencepiece && python3 traduzir.py; then
  echo "Tradução concluída"
else
  echo "::warning::Tradução local indisponível"
fi
npm run build
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add boletim.json catalog.js estado.json maio.js
git diff --cached --quiet || (git commit -m "Sincronizar biblioteca, notícias e versões" && git push)
