#!/bin/bash
# usage: fin.sh <outname>
set -e
N=$(python3 -c "import json;print(len(json.load(open('timeline.json'))['items']))")
python3 tv.py >/dev/null && python3 audio.py
ffmpeg -v error -y -i mix_raw.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 160k mix.m4a
(for i in $(seq 0 $((N-1))); do printf "file 'seg/%02d.mp4'\n" $i; done) > list.txt
ffmpeg -v error -y -f concat -safe 0 -i list.txt -c copy v_only.mp4
ffmpeg -v error -y -i v_only.mp4 -i mix.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart out/$1.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 out/$1.mp4
