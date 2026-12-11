"""Share of pixels that differ in each a/b screenshot pair made by shot-parity.js.  python3 diff.py <dir>   (needs Pillow)"""
import glob, os, sys
from PIL import Image, ImageChops

for a in sorted(glob.glob(os.path.join(sys.argv[1], "*-a.png"))):
    b = a[:-6] + "-b.png"
    x, y = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if x.size != y.size:
        print(os.path.basename(a)[:-6], "sizes differ", x.size, y.size)
        continue
    mask = ImageChops.difference(x, y).convert("L").point(lambda v: 255 if v > 24 else 0)
    share = mask.histogram()[255] / (x.size[0] * x.size[1])
    print(os.path.basename(a)[:-6], f"{share:.2%}")
