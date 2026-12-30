#!/bin/bash
# Read-only HTTPS checks for the local release, run from the project root.
set -euo pipefail
base=https://nkrbro.online
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
check() {
    local path=$1 mime=$2
    curl --compressed --fail --silent --show-error --max-time 100 \
        -H 'Accept-Encoding: gzip' -D "$temp/headers" -o "$temp/body" \
        -w "$path %{http_code} %{size_download} bytes %{time_total}s %{speed_download} B/s\n" "$base/$path"
    tr -d '\r' < "$temp/headers" > "$temp/h"
    grep -Ei '^(content-type|content-encoding|cache-control|cross-origin-|vary)' "$temp/h"
    grep -Eiq "^content-type: *($mime)(;|$)" "$temp/h"
    cmp "$temp/body" "dist/${path:-index.html}"
    if [[ -z $path || $path == assets/pythonWorker-* ]]; then
        grep -Eiq '^cross-origin-embedder-policy: *require-corp$' "$temp/h"
    fi
    if [[ -z $path ]]; then
        grep -Eiq '^cross-origin-opener-policy: *same-origin$' "$temp/h"
        grep -Eiq '^cache-control:.*(no-cache|no-store|max-age=0)' "$temp/h"
    else
        grep -Eiq '^cache-control:.*max-age=[1-9][0-9]+' "$temp/h"
    fi
    if [[ -f "dist/$path.gz" ]]; then
        grep -Eiq '^content-encoding: *gzip$' "$temp/h"
    fi
}
check '' text/html
for file in dist/assets/*.js dist/monaco/*/vs/loader.js dist/pyodide/*/*.mjs; do
    check "${file#dist/}" '(application|text)/javascript'
done
for file in dist/pyodide/*/*.{json,wasm,zip}; do
    check "${file#dist/}" "application/${file##*.}"
done
