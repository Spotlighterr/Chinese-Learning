#!/bin/sh
# Native recordings (Audio-CMN, CC BY-SA 4.0). Usage: scripts/fetch-audio.sh [target-dir]
set -eu
target=${1:-public/audio}
commit=3b48e380c5eb5d23c1d3d815d52c182a812c81c8
work=$(mktemp -d)
git -C "$work" init -q
git -C "$work" remote add origin https://github.com/hugolpz/audio-cmn.git
git -C "$work" sparse-checkout set 24k-abr
git -C "$work" fetch -q --depth 1 --filter=blob:none origin "$commit"
git -C "$work" checkout -q FETCH_HEAD
mkdir -p "$target"
cp -r "$work/24k-abr/hsk" "$work/24k-abr/syllabs" "$target/"
rm -rf "$work"
