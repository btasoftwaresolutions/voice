#!/bin/bash
# usage: build.sh <jobname> <outname>   (inside video dir)
set -e
J=/home/claude/voice/jobs/$1
cd /home/claude/voice; for i in $(seq 1 40); do git pull -q 2>/dev/null; [ -f $J/vo_vi.m4a ] && break; sleep 20; done; cd $OLDPWD
mkdir -p clips seg out
ffmpeg -v error -y -i $J/vo_vi.m4a -ar 44100 -ac 1 vo_full.wav
python3 clip.py vo_full.wav script.json m clips_main.json | grep '!!' || true
python3 mk.py
