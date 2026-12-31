#!/usr/bin/env bash
set -euo pipefail
npm install --no-save --ignore-scripts --no-audit --no-fund playwright
if npx playwright install chromium --only-shell && node perfil.mjs; then
  echo "Perfil importado"
else
  echo "::warning::Mantida a última importação válida do perfil"
fi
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
git add boletim.json catalog.js estado.json
git diff --cached --quiet || (git commit -m "Sincronizar biblioteca, notícias e versões" && git push)
