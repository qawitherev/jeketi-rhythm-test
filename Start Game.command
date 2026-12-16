#!/bin/zsh
# Double-click this file in Finder to start the local build and open it in the
# default browser. Close the Terminal window or press Ctrl+C to stop the server.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
( sleep 1; open "http://127.0.0.1:4173/game?v=1.0" ) &
exec node server.mjs --port 4173
