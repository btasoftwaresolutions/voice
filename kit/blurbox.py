import json,sys
from PIL import Image,ImageFilter
# usage: blurbox.py <dir> <shot> <boxname|x,y,w,h> ...
d=sys.argv[1]; shot=sys.argv[2]; B=json.load(open(f'{d}/shots/box.json'))
import os; os.makedirs(f'{d}/shots_orig',exist_ok=True)
src=f'{d}/shots_orig/{shot}.jpg'
if not os.path.exists(src): Image.open(f'{d}/shots/{shot}.jpg').save(src,quality=95)
im=Image.open(src).convert('RGB')
for a in sys.argv[3:]:
    x,y,w,h=B[a] if a in B else [int(v) for v in a.split(',')]
    x+=6;y+=6;w-=12;h-=12
    im.paste(im.crop((x,y,x+w,y+h)).filter(ImageFilter.GaussianBlur(10)),(x,y))
im.save(f'{d}/shots/{shot}.jpg',quality=92); print('blur',d,shot)
