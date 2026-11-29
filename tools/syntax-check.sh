#!/bin/sh
# Syntax-check JavaScript without node, using the JavaScriptCore engine that
# ships with macOS via osascript. Each file is compiled with new Function(),
# which parses it without executing it.
#
#   tools/syntax-check.sh js/lab/exp/*.js
#   tools/syntax-check.sh $(git diff --name-only --cached | grep '\.js$')
#
# Exits non-zero if any file fails to parse.
dir=$(cd "$(dirname "$0")" && pwd)
osascript -l JavaScript "$dir/syntax-check.jxa" "$@" || exit 1
