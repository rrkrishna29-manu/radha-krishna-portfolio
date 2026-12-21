import os, sys, re, json, glob, time, subprocess, shutil
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
START=time.time(); LIMIT=float(os.environ.get("LIMIT","255"))
A="/home/claude/assets/"; OUT="/home/claude/site/public/media/"; MAN="/home/claude/site/manifest/"
CATS=[("conference-posters","Conference_Posters","img"),("event-branding","Event_Brandings","img"),
("branding-logos","Brandings___Logos","mix"),("social-media","Social_Media_Designs","img"),("ui-ux","UI","mix"),
("brochures","Brochures__2_","pdf"),("final-programs","Final_Programs","pdf"),("id-cards","ID_Cards","pdf"),
("certificates","Certificates","pdf"),("abstract-books","Abstract_Books","pdf")]
def slugify(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def out_of_time(): return time.time()-START>LIMIT
def save_webp(im,path,maxw=None,maxh=None,q=78):
    im=im.copy()
    if im.mode not in("RGB","RGBA"): im=im.convert("RGBA" if "transparency" in im.info else "RGB")
    w,h=im.size; s=1.0
    if maxw: s=min(s,maxw/w)
    if maxh: s=min(s,maxh/h)
    if s<1: im=im.resize((max(1,round(w*s)),max(1,round(h*s))),Image.LANCZOS)
    im.save(path,"WEBP",quality=q,method=4); return im.size
def do_image(cat,f):
    stem=os.path.splitext(os.path.basename(f))[0]; slug=slugify(stem)
    d=OUT+cat+"/"+slug+"/"; mf=MAN+cat+"/"+slug+".json"
    if os.path.exists(mf): return True
    os.makedirs(d,exist_ok=True); os.makedirs(MAN+cat,exist_ok=True)
    im=Image.open(f); ow,oh=im.size; im.load()
    if im.mode=="P": im=im.convert("RGBA")
    tw,th=save_webp(im,d+"cover.webp",maxw=720,maxh=900,q=76)
    fw,fh=save_webp(im,d+"1.webp",maxw=2400,maxh=2400,q=80)
    json.dump({"slug":slug,"stem":stem,"kind":"image","original":[ow,oh],"thumb":[tw,th],
      "pages":[{"src":"1.webp","w":fw,"h":fh}]},open(mf,"w")); return True
def do_pdf(cat,f):
    stem=os.path.splitext(os.path.basename(f))[0]; slug=slugify(stem)
    d=OUT+cat+"/"+slug+"/"; mf=MAN+cat+"/"+slug+".json"
    if os.path.exists(mf): return True
    os.makedirs(d,exist_ok=True); os.makedirs(MAN+cat,exist_ok=True)
    n=int(re.search(r'Pages:\s+(\d+)',subprocess.check_output(["pdfinfo",f]).decode()).group(1))
    maxpages=n
    tmp="/tmp/pg/"+slug+"/"; os.makedirs(tmp,exist_ok=True)
    for p in range(1,maxpages+1):
        dst=d+f"{p}.webp"
        if os.path.exists(dst): continue
        if out_of_time(): return False
        subprocess.run(["pdftoppm","-f",str(p),"-l",str(p),"-scale-to-x","1100","-scale-to-y","-1","-jpeg","-jpegopt","quality=88",f,tmp+"p"],check=True,timeout=200)
        jp=[x for x in glob.glob(tmp+"p*.jpg")][0]
        im=Image.open(jp); im.load()
        save_webp(im,dst,q=74); 
        if p==1: save_webp(im,d+"cover.webp",maxw=720,q=76)
        os.remove(jp)
    pages=[]
    for p in range(1,maxpages+1):
        w,h=Image.open(d+f"{p}.webp").size; pages.append({"src":f"{p}.webp","w":w,"h":h})
    cw,ch=Image.open(d+"cover.webp").size
    json.dump({"slug":slug,"stem":stem,"kind":"pdf","pageCount":n,"thumb":[cw,ch],"pages":pages},open(mf,"w"))
    shutil.rmtree(tmp,ignore_errors=True); return True
only=sys.argv[1:] 
for cat,folder,kind in CATS:
    if only and cat not in only: continue
    files=sorted(glob.glob(A+folder+"/**/*",recursive=True))
    for f in files:
        if not os.path.isfile(f): continue
        e=f.lower().rsplit(".",1)[-1]
        if e in("jpg","jpeg","png","webp"): ok=do_image(cat,f)
        elif e=="pdf": ok=do_pdf(cat,f)
        else: continue
        if not ok or out_of_time(): print("TIMEOUT at",cat,os.path.basename(f)); sys.exit(2)
print("DONE",only)
