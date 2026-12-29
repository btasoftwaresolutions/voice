import json,subprocess,os,sys
from playwright.sync_api import sync_playwright
TL=json.load(open('timeline.json'))
open('_v.html','w').write(open('v.html').read().replace('__TL__',json.dumps(TL,ensure_ascii=False).replace('`','')))
FPS=30; os.makedirs('seg',exist_ok=True)
mode=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto('file://'+os.getcwd()+'/_v.html'); pg.wait_for_timeout(1000)
    def prev(i):
        if i==0 or TL['items'][i-1].get('card'): return 'null'
        return json.dumps(pg.evaluate(f"R({i-1},{TL['items'][i-1]['dur']-0.02},null)"))
    if mode=='still':
        for a in sys.argv[2:]:
            i,lt=a.split(':'); i=int(i); lt=float(lt); pv=prev(i)
            pg.evaluate(f'R({i},{lt},{pv})'); pg.wait_for_timeout(200); pg.screenshot(path=f'st_{i:02d}_{lt}.jpg',type='jpeg',quality=85)
    else:
        idx=[int(x) for x in sys.argv[2:]] or range(len(TL['items']))
        for i in idx:
            it=TL['items'][i]; n=round(it['dur']*FPS); pv=prev(i); tmp=f'seg/_{i:02d}.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
            pg.evaluate(f'R({i},0,{pv})'); pg.wait_for_timeout(300)
            for k in range(n):
                pg.evaluate(f'R({i},{k/FPS},{pv})'); ff.stdin.write(pg.screenshot(type='jpeg',quality=90))
            ff.stdin.close(); assert ff.wait()==0; os.rename(tmp,f'seg/{i:02d}.mp4'); print(i,n,flush=True)
    b.close()
