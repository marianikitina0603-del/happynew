"""Read-only alpha diagnostics for the approved master and exported layers."""
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[2]
paths=[root/'assets/props/firebird_star_master.webp']+sorted((root/'assets/props/firebird').glob('*.webp'))
for p in paths:
    a=np.asarray(Image.open(p).convert('RGBA'))[:,:,3]
    counts=[int(np.count_nonzero(a==0)),int(np.count_nonzero((a>0)&(a<16))),int(np.count_nonzero((a>=16)&(a<128))),int(np.count_nonzero((a>=128)&(a<255))),int(np.count_nonzero(a==255))]
    boxes={}
    for threshold in (1,16,128,255):
        y,x=np.where(a>=threshold)
        boxes[threshold]=[int(x.min()),int(y.min()),int(x.max()+1),int(y.max()+1)] if len(x) else None
    print(p.name,'alpha counts 0,1-15,16-127,128-254,255:',counts,'bounds:',boxes)
    assert counts[0]>0 and counts[-1]>0, p
