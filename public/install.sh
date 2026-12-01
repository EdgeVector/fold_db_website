#!/bin/sh
# Compatibility entry point for people who previously downloaded install.sh.
set -eu
usage() { echo 'usage: sh install.sh [--app REGISTRY_ID] [--accept-install]'; }
app=''
while [ "$#" -gt 0 ]; do
    case "$1" in
        --app) [ "$#" -ge 2 ] && [ -n "$2" ] || { usage >&2; exit 2; }; app=$2; shift 2 ;;
        --accept-install) shift ;;
        -h|--help) usage; exit 0 ;;
        *) usage >&2; exit 2 ;;
    esac
done
if [ "$(uname -s)" != Darwin ] || [ "$(uname -m)" != arm64 ]; then
    echo 'LastDB requires macOS on Apple Silicon.' >&2
    exit 1
fi
brew install edgevector/lastdb/lastdb >&2
if [ -n "$app" ]; then
    exec lastdb setup --app "$app" --non-interactive --json
fi
exec lastdb setup --non-interactive --json
