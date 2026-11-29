#!/bin/sh
# Instantiate every registered experiment against a stubbed DOM, to catch
# runtime errors that a syntax check cannot see — the kind that leave the
# experiment mount blank in the browser.
#
#   tools/runtime-check.sh            # all experiments
#   tools/runtime-check.sh --stack    # with stack traces
#
# It loads the framework and every js/lab/exp/*.js in order, then calls the
# constructor of each class in LAB.registry. Canvas drawing is stubbed, so a
# pass means "constructs without throwing", NOT "looks right".
dir=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$dir")
cd "$root" || exit 1
osascript -l JavaScript "$dir/runtime-check.jxa" "$@" \
  js/lab/core.js js/lab/rodent.js js/lab/guineapig.js js/lab/engine.js \
  js/lab/pharm.js js/lab/kymograph.js js/lab/organbath.js js/lab/heartrig.js \
  js/lab/exp/*.js
