#!/usr/bin/env bash
# Runs the offline contract test suites (bash + Node.js built-ins only).
set -uo pipefail

cd "$(dirname "$0")/.."

status=0
for suite in tests/auth.test.sh tests/panel-data.test.sh tests/error-handling.test.sh tests/write-operations.test.sh tests/extended-operations.test.sh; do
  printf '\n===== %s =====\n' "$suite"
  if bash "$suite"; then
    printf 'OK: %s\n' "$suite"
  else
    printf 'FAILED: %s\n' "$suite" >&2
    status=1
  fi
done

if [ "$status" -eq 0 ]; then
  printf '\nAll core test suites passed.\n'
else
  printf '\nOne or more core test suites failed.\n' >&2
fi
exit "$status"
