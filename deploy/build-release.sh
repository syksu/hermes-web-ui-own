#!/usr/bin/env bash
set -euo pipefail

VERSION="${1:-}"
if [ -z "${VERSION}" ]; then
  echo "usage: $0 VERSION" >&2
  exit 1
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT}"

npm ci
npm run build

DIST="${ROOT}/dist"
mkdir -p "${DIST}"

PACKED="$(npm pack --silent --pack-destination "${DIST}" | tail -n 1)"
OUT="${DIST}/hermes-web-ui-own-${VERSION}.tgz"

if [ "${PACKED}" != "$(basename "${OUT}")" ]; then
  mv "${DIST}/${PACKED}" "${OUT}"
fi

(
  cd "${DIST}"
  sha256sum "$(basename "${OUT}")" > "SHA256SUMS-${VERSION}"
)

echo "built: ${OUT}"
echo "sum:   ${DIST}/SHA256SUMS-${VERSION}"
