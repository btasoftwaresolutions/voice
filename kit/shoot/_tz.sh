#!/bin/bash
# usage: _tz.sh <tz>  — đổi múi giờ tiệm demo (stores + branches), xoá cache tenant
cd /home/claude/bts-shot/proto; set -a; . ../btaseller/apps/api/.env.test; set +a
node _tq.mjs "UPDATE stores SET timezone='$1' RETURNING 1" >/dev/null; node _tq.mjs "UPDATE branches SET timezone=CASE WHEN timezone IS NULL THEN NULL ELSE '$1' END RETURNING 1" >/dev/null
redis-cli -p 56379 --scan --pattern 'tenant:*' | xargs -r redis-cli -p 56379 del >/dev/null; echo tz=$1
