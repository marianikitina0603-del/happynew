"""Run from repo root: python modules/firebird/split-star.py
Requires Pillow and numpy. Exports full-canvas lossless WebP, geometry, and verifies visible RGBA.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[2]
src=root/'assets/props/firebird_star_master.webp'
out=root/'assets/props/firebird'
im=Image.open(src).convert('RGBA')
a=np.asarray(im)
h,w=a.shape[:2]
assert w==h and np.any(a[:,:,3]==0) and np.any(a[:,:,3]>0)
y,x=np.indices((h,w))
dx=(x+.5)/w-.5
dy=(y+.5)/h-.523
owner=1+np.floor((np.degrees(np.arctan2(dx,-dy))+396)%360/72).astype(int)
owner[np.hypot(dx,dy)<=.129]=0
out.mkdir(exist_ok=True)
joined=np.zeros_like(a)
anchors=[[.5,.23],[.79,.445],[.70,.79],[.30,.79],[.21,.445]]
meta={'source':'assets/props/firebird_star_master.webp','size':[w,h],'layers':[]}
for k,name in enumerate(['center']+['ray%02d'%i for i in range(1,6)]):
    layer=np.zeros_like(a); mask=owner==k; layer[mask]=a[mask]
    path=out/(name+'.webp')
    Image.fromarray(layer).save(path,lossless=True,quality=100,method=6,exact=True)
    decoded=np.asarray(Image.open(path).convert('RGBA'))
    visible=layer[:,:,3]>0
    assert np.array_equal(decoded[:,:,3],layer[:,:,3])
    assert np.array_equal(decoded[visible],layer[visible])
    assert not np.any((joined[:,:,3]>0)&(decoded[:,:,3]>0))
    joined[visible]=decoded[visible]
    yy,xx=np.where(visible)
    box=[int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)]
    entry={'id':name,'asset':str(path.relative_to(root)),'pixelBounds':box,
           'bbox':[box[0]/w,box[1]/h,(box[2]-box[0])/w,(box[3]-box[1])/h],
           'anchor':[.5,.523] if not k else anchors[k-1]}
    if k: entry['targetId']='slot%02d'%k
    meta['layers'].append(entry)
assert np.array_equal(joined[:,:,3],a[:,:,3])
assert np.array_equal(joined[a[:,:,3]>0],a[a[:,:,3]>0])
(out/'geometry.json').write_text(json.dumps(meta,indent=2),encoding='utf-8')
print('PASS: 6 lossless WebP layers, original canvas, visible RGBA exact, no overlaps.')
