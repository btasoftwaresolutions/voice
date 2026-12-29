# Lồng tiếng tiếng Anh bằng Kokoro (chạy ngay trong phiên, không cần VPS)
# pip install kokoro-onnx soundfile --break-system-packages
# model: tải kokoro-v1.0.onnx + voices-v1.0.bin từ github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
# usage: python3 tts_en.py script.json out.wav [voice=am_michael] [model_dir]
# script.json giống job tiếng Việt: {"lines":[{"key":..,"start":..,"end":..,"en":"..."}]} — ghép từng câu tại start+0.15
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
S = json.load(open(sys.argv[1])); out = sys.argv[2]; V = sys.argv[3] if len(sys.argv) > 3 else 'am_michael'; M = sys.argv[4] if len(sys.argv) > 4 else '.'
k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin'); SR = 24000
T = S.get('total') or (S['lines'][-1]['end'] + 2); buf = np.zeros(int(T * SR) + SR)
for l in S['lines']:
    a, sr = k.create(l.get('en') or l['vi'], voice=l.get('voice', V), speed=1.0, lang='en-us')
    i = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, i[0] - 600):i[-1] + 1800]; a = a / np.abs(a).max() * 0.89
    s = int((l['start'] + 0.15) * SR); buf[s:s + len(a)] += a[:len(buf) - s]
    print(l['key'], round(len(a) / SR, 2), 'win', round(l['end'] - l['start'], 2), flush=True)
sf.write(out, buf.astype(np.float32), SR, subtype='PCM_16'); print('ok', out)
