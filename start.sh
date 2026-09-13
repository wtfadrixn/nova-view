#!/usr/bin/env bash
# Inicia um servidor local para o Nova View e abre no navegador.
# Uso: ./start.sh [porta]   (porta padrão: 5583)

cd "$(dirname "$0")"
PORT="${1:-5583}"
URL="http://localhost:$PORT"

open_browser() {
  sleep 1
  if command -v open >/dev/null 2>&1; then
    open "$URL" >/dev/null 2>&1
  elif command -v xdg-open >/dev/null 2>&1; then
    xdg-open "$URL" >/dev/null 2>&1
  fi
}

echo "Nova View — iniciando em $URL"
echo "(deixe esta janela aberta enquanto estiver testando; Ctrl+C para parar)"
echo

if command -v python3 >/dev/null 2>&1; then
  open_browser &
  python3 -m http.server "$PORT"
elif command -v python >/dev/null 2>&1; then
  open_browser &
  python -m http.server "$PORT"
elif command -v npx >/dev/null 2>&1; then
  open_browser &
  npx --yes serve -l "$PORT" .
else
  echo "Não encontrei Python nem Node/npx instalados."
  echo "Instale um dos dois para rodar o servidor local:"
  echo "  Python: https://python.org"
  echo "  Node:   https://nodejs.org"
  exit 1
fi
