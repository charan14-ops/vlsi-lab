"""Render selected SKY130 routing polygons directly from the final GDS."""
from pathlib import Path
import sys

import gdstk
from PIL import Image, ImageDraw

src, dst = map(Path, sys.argv[1:])
top, = gdstk.read_gds(src).top_level()
assert top.name == "pwm_timer"
(x0, y0), (x1, y1) = top.bounding_box()
print(top.name, x1-x0, y1-y0)
scale = 32
image = Image.new("RGB", (round(scale*(x1-x0)), round(scale*(y1-y0))), "#07141d")
draw = ImageDraw.Draw(image, "RGBA")
palette = {65:"#295358", 66:"#78504e", 67:"#44697c", 68:"#4e9ec7",
           69:"#61d6b5", 70:"#ffb662", 71:"#d68acc", 72:"#edede3"}
polygons = top.get_polygons()
for layer, color in palette.items():
    for polygon in polygons:
        if polygon.layer != layer or polygon.datatype not in (20, 44):
            continue
        ink = color + ("cc" if layer <= 70 else "99")
        if polygon.datatype == 44:
            ink = "#f5efe396"
        draw.polygon([(round((x-x0)*scale),round((y1-y)*scale)) for x,y in polygon.points],fill=ink)
image.resize((image.width//2, image.height//2), Image.Resampling.LANCZOS).save(dst)
