"""Builds src/data/projects.generated.json from manifest/ (output of process-assets.py)."""
import json, glob, os, re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATS=["conference-posters","brochures","final-programs","id-cards","certificates","abstract-books","branding-logos","event-branding","social-media","ui-ux"]
MANUAL={
 "social-media":lambda s:"Social Media Design "+re.sub(r'\D','',s).zfill(2),
 "ui-ux":{"web-1-2":"Website UI — Web 1 (Full Page)","web-1-5":"Website UI — Web 1 (Preview)","web-2-5":"Website UI — Web 2","mobile-tamp-2":"Mobile UI"},
 "branding-logos":{"ck-logo-file":"CK Logo File 1","ck-logo-file-2":"CK Logo File 2","logo-final":"Logo Final","my-logo-mockups":"My Logo Mockups","rk-logo-new-1":"RK Logo New"},
}
FIX={"Resrach":"Research","Psges":"Pages"}
def clean(stem):
    t=re.sub(r'\([^)]*\)?','',stem); t=re.sub(r'\s*\d{1,2}$','',t.strip()) if re.search(r'[A-Za-z]\s*\d{1,2}$',t.strip()) and not re.search(r'20\d\d\d?$',t.strip()) else t
    t=re.sub(r'\.+$','',t.strip())
    for a,b in FIX.items(): t=t.replace(a,b)
    return re.sub(r'\s+',' ',t).strip()
out=[]
for ci,cat in enumerate(CATS):
    for mf in sorted(glob.glob(f"{ROOT}/manifest/{cat}/*.json")):
        m=json.load(open(mf)); slug=m["slug"]
        title=clean(m["stem"])
        man=MANUAL.get(cat)
        if callable(man): title=man(m["stem"])
        elif isinstance(man,dict): title=man.get(slug,title)
        idx=re.search(r'\)\s*(\d+)\s*$',m["stem"]) or re.search(r'(?:Banner|Backdrop|Backdrops)\s+(\d+)\s*$',m["stem"])
        code=title.split(" ")[0] if cat not in("social-media","ui-ux","branding-logos") else ""
        base=f"/media/{cat}/{slug}/"
        out.append({"id":f"{cat}__{slug}","slug":slug,"title":title,"code":code,"category":cat,"kind":m["kind"],
          "variant":idx.group(1) if (idx and m["kind"]=="image") else None,
          "cover":{"src":base+"cover.webp","w":m["thumb"][0],"h":m["thumb"][1]},
          "pages":[{"src":base+p["src"],"w":p["w"],"h":p["h"]} for p in m["pages"]]})
nat=lambda t:[int(x) if x.isdigit() else x.lower() for x in re.split(r"(\d+)",t)]
out.sort(key=lambda p:(CATS.index(p["category"]),nat(p["title"]),int(p["variant"] or 0)))
json.dump(out,open(f"{ROOT}/src/data/projects.generated.json","w"),separators=(",",":"))
print(len(out),"projects;",sum(len(p["pages"]) for p in out),"page images")
from collections import Counter; print(Counter(p["category"] for p in out))
for p in out[:3]+out[80:83]+out[-12:]: print(p["category"],"|",p["title"],"|",p["variant"])
