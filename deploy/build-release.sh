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

# Keep old release artifacts out of the npm package (npm packs the dist/ tree).
rm -f "${ROOT}/dist"/hermes-web-ui-own-*.tgz "${ROOT}/dist"/SHA256SUMS-* 2>/dev/null || true

RELEASE_DIR="${ROOT}/release"
mkdir -p "${RELEASE_DIR}"

PACKED="$(npm pack --silent --pack-destination "${RELEASE_DIR}" | tail -n 1)"
OUT="${RELEASE_DIR}/hermes-web-ui-own-${VERSION}.tgz"

if [ "${PACKED}" != "$(basename "${OUT}")" ]; then
  mv "${RELEASE_DIR}/${PACKED}" "${OUT}"
fi

(
  cd "${RELEASE_DIR}"
  sha256sum "$(basename "${OUT}")" > "SHA256SUMS-${VERSION}"
)

echo "built: ${OUT}"
echo "sum:   ${RELEASE_DIR}/SHA256SUMS-${VERSION}"
