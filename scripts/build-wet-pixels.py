"""Bake the city effects with Pillow and python3 -B scripts/build-wet-pixels.py /path/to/wet-pixels."""
import json
from pathlib import Path
import sys
from PIL import Image

sys.path.insert(0, str(Path(sys.argv[1]) / 'skills/pixel/scripts'))
from wet_pixels import vfx

out = Path(__file__).resolve().parents[1] / 'client/src/assets'
size = 80
cols = 16
frames = []
clips = {}
# Field effects occupy the whole square. A flame stands on its foot.
# Bursts share a center pivot so swapping elements never shifts the hit.
for kind, variant, scale in [
    ('fire', '', .55), ('fireflies', '', 1), ('bubbles', '', .8),
    ('impact', 'hit', .55), ('ice', 'shatter', .53),
    ('lightning', 'impact', .56), ('sparkle', '', .6),
    ('heal', '', .56), ('explosion', '', .48),
    ('rain', '', 1), ('snow', '', 1), ('falling-leaves', '', 1),
]:
    field = kind in ('rain', 'snow', 'falling-leaves')
    y = 64 if field else {'fire': 66, 'fireflies': 58}.get(kind, 40)
    effect = dict(kind=kind, at=[40, y], lift=0, seed=71, scale=scale)
    if kind == 'rain':
        # The city foreground falls left, with a mean slope of -0.24.
        effect['wind'] = -.7
    if variant:
        effect['variant'] = variant
    cue = vfx.cue(effect, (size, size))
    count, duration = cue['count'], cue['duration_ms']
    clips[kind] = dict(start=len(frames), count=count, ms=duration, loop=cue['loop'], y=y)
    for i in range(count):
        layers = vfx.layers(effect, ((i*2+1)*duration)//(count*2), size=(size,size))
        # Keep baked snow banks, grass, leaf litter and waterlines off city tiles.
        if field or kind in ('fireflies', 'bubbles'):
            frame = layers.front.image.copy()
            if field:
                # Fade particles entering the lamplight, avoiding a hard square edge.
                alpha = frame.getchannel('A')
                alpha.putdata([round(a * min(1, x/9, (size-1-x)/9, row/14))
                               for i,a in enumerate(alpha.getdata())
                               for row,x in [divmod(i, size)]])
                frame.putalpha(alpha)
            if kind == 'bubbles':
                frame.paste((0,0,0,0), (0,0,size,10))  # omit horizontal surface
        else:
            frame = layers.image()
        frames.append(frame)

atlas = Image.new('RGBA', (cols*size, ((len(frames)+cols-1)//cols)*size))
for i, frame in enumerate(frames):
    atlas.paste(frame, (i%cols*size, i//cols*size))
atlas.save(out/'wet.png', optimize=True)
(out/'wet.json').write_text(json.dumps(dict(size=size, cols=cols, clips=clips), indent=2)+'\n')
