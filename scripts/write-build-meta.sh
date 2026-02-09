#!/bin/sh
set -eu

# Generate a deploy-time stamp for Pages middleware to read.
# Output format intentionally matches site footer style: M/D/YY (America/New_York).
m="$(TZ=America/New_York date '+%m')"
d="$(TZ=America/New_York date '+%d')"
y="$(TZ=America/New_York date '+%y')"

m="${m#0}"
d="${d#0}"

if [ -z "$m" ]; then m="0"; fi
if [ -z "$d" ]; then d="0"; fi

updated="${m}/${d}/${y}"
printf '{"updated":"%s"}\n' "$updated" > build-meta.json
