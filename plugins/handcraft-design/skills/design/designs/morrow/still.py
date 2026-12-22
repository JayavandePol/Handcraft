"""The first picture, mixed from the light files the way page.js does it, for before the script runs. python still.py"""
from pathlib import Path
import numpy as np
from PIL import Image

IMG = Path(__file__).resolve().parent / 'img'
IN = np.array([[.842479, .0784336, .0792237], [.0423282, .8784686, .0791661], [.0423757, .0784336, .879143]])
OUT = np.array([[1.196879, -.0980209, -.0990297], [-.0528969, 1.151903, -.0989612], [-.0529716, -.0980434, 1.151074]])


def film(x):
    x = np.clip((np.log2(np.maximum(x @ IN.T, 1e-10)) + 12.47393) / 16.5, 0, 1)
    y = 15.5 * x**6 - 40.14 * x**5 + 31.96 * x**4 - 6.868 * x**3 + .4298 * x**2 + .1191 * x - .00232
    l = (y @ [.2126, .7152, .0722])[..., None]
    y = np.maximum(y, 0) ** 1.32
    return np.clip((l + 1.28 * (y - l)) @ OUT.T, 0, 1)


for size in 'wt':
    light = (np.asarray(Image.open(IMG / f'day-{size}.webp').convert('RGB')) / 255.) ** 3 * 2.2
    y = np.clip(np.linspace(0, 1, len(light)) / .3, 0, 1)[:, None, None]; light = light * (1 + .5 * (1 - y * y * (3 - 2 * y)))      # the lift behind the menu, as in the shader
    Image.fromarray((film(light * 1.5) * 255).astype('uint8')).save(IMG / f'still-{size}.webp', quality=84, method=6)
