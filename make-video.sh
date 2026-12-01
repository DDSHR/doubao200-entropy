#!/usr/bin/env bash
# macOS / Linux 一键出片包装脚本
cd "$(dirname "$0")" || exit 1
exec python3 tools/make_video.py "$@"
