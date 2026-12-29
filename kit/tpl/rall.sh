#!/bin/bash
N=$(python3 -c "import json;print(len(json.load(open('timeline.json'))['items']))")
rm -f seg/*.mp4; mkdir -p seg
python3 render.py seg $(seq 0 2 $((N-1))) > rA.log 2>&1 &
python3 render.py seg $(seq 1 2 $((N-1))) > rB.log 2>&1 &
wait; ls seg/*.mp4 | wc -l
