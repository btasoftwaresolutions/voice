import sys,glob
from PIL import Image
for f in glob.glob('shots/[0-9]*.jpg'):
    a=Image.open(f)
    if a.size!=(1536,738):
        b=Image.new('RGB',(1536,738),a.getpixel((4,a.size[1]-6))); b.paste(a.resize((1536,int(a.size[1]*1536/a.size[0]))) if a.size[0]!=1536 else a,(0,0)); b.save(f,quality=92); print('pad',f,a.size)
