#!/bin/bash
# usage: job.sh <jobname>  (run inside video dir with lines.txt)
set -e
python3 - <<'P'
import json
L=[l.split('|',1) for l in open('lines.txt').read().strip().split('\n')]
t=0.5; out=[]
for i,(k,v) in enumerate(L):
    d=len(v)/11.5+0.8; out.append(dict(key=f'{i:02d}_{k}',start=round(t,2),end=round(t+d,2),vi=v)); t+=d+0.9
json.dump(dict(total=round(t+2,1),lines=out),open('script.json','w'),ensure_ascii=False,indent=1)
print(len(out))
P
cd /home/claude/voice && git pull -q && mkdir -p jobs/$1 && cp $OLDPWD/script.json jobs/$1/ && echo '{"voice":"Hải Đăng","lang":"vi"}' > jobs/$1/req.json && git add jobs/$1 && git commit -qm "job: $1 (Hải Đăng)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" && git push -q && echo pushed $1
