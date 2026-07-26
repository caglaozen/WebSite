#!/usr/bin/env bash
#
# Converts an AI-generated video into a scroll-scrubbable JPEG frame sequence.
#
# Usage:
#   ./scripts/extract_frames.sh <input-video> <scene-name> [fps] [width]
#
# Example:
#   ./scripts/extract_frames.sh assets-raw/hero.mp4 hero 24 1280
#
# Output: public/frames/<scene-name>/frame_0001.webp, frame_0002.webp, ...
# After extraction, point the scene's frame settings in src/config/scenes.ts at the new
# frame count and the .webp extension.
set -euo pipefail

DEFAULT_FPS=24
DEFAULT_WIDTH=1280
JPEG_QUALITY=3

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <input-video> <scene-name> [fps=${DEFAULT_FPS}] [width=${DEFAULT_WIDTH}]" >&2
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ffmpeg is required. Install it with: brew install ffmpeg" >&2
  exit 1
fi

INPUT_VIDEO="$1"
SCENE_NAME="$2"
FPS="${3:-${DEFAULT_FPS}}"
WIDTH="${4:-${DEFAULT_WIDTH}}"
OUTPUT_DIR="$(dirname "$0")/../public/frames/${SCENE_NAME}"

mkdir -p "${OUTPUT_DIR}"
rm -f "${OUTPUT_DIR}"/frame_*.jpg "${OUTPUT_DIR}"/frame_*.svg

ffmpeg -i "${INPUT_VIDEO}" \
  -vf "fps=${FPS},scale=${WIDTH}:-2:flags=lanczos" \
  -c:v mjpeg -q:v "${JPEG_QUALITY}" \
  "${OUTPUT_DIR}/frame_%04d.jpg"

FRAME_COUNT=$(find "${OUTPUT_DIR}" -name 'frame_*.jpg' | wc -l | tr -d ' ')
echo "Extracted ${FRAME_COUNT} frames into ${OUTPUT_DIR}."
echo "Next: update the '${SCENE_NAME}' entry in src/config/scenes.ts (frameCount: ${FRAME_COUNT}, extension: 'jpg')."
