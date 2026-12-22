"""studio.py: a small photo studio on top of Blender, for product pictures you cannot photograph.

    python3.13 -m venv .studio && .studio/bin/pip install bpy pillow      (about 400 MB, once)
    .studio/bin/python scene.py [name ...] [--draft]

A scene file imports this, builds the set in metres (z is up) and calls shoot().
--draft renders at a quarter of the size in seconds: get the picture right there first.
"""
import math, os, random, sys, time
import bpy
from mathutils import Vector

DRAFT = '--draft' in sys.argv
ONLY = [a for a in sys.argv[1:] if not a.startswith('-')]
sc = None


def start(w, h, samples=128, clear=False, exposure=0.0, look='AgX - Medium High Contrast', bounces=8):
    """An empty studio. clear=True gives a transparent background."""
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    r.engine = 'CYCLES'
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 25 if DRAFT else 100
    r.film_transparent = clear
    c = sc.cycles
    c.samples, c.use_denoising, c.max_bounces = (24 if DRAFT else samples), True, bounces
    c.use_adaptive_sampling, c.adaptive_threshold = True, .025
    c.sample_clamp_indirect = 6
    c.caustics_reflective = c.caustics_refractive = False
    v = sc.view_settings
    v.view_transform, v.exposure = 'AgX', exposure
    try: v.look = look
    except TypeError: pass
    sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True
    sky(0)
    return sc


def sky(strength, color=(1, 1, 1)):
    b = sc.world.node_tree.nodes['Background']
    b.inputs[0].default_value, b.inputs[1].default_value = (*color, 1), strength


def rgb(hex_):
    """'#e8542f' as linear light, the way Blender wants it."""
    n = [int(hex_.lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in n)


def mat(name, color='#cccccc', rough=.5, metal=0, glass=0, coat=0, bump=0, scale=40, image=None, sheen=0, ior=1.5, vary=0, stretch=(1, 1, 1), emit=0, emit_color=None, edge=1, sss=0):
    """One material. bump and scale give the surface a grain, vary makes its colour uneven, stretch pulls both into wood.
    emit makes it glow; edge below 1 dims the glow towards the outline, the way lit opal glass does."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    s = lambda k, v: p.inputs[k].__setattr__('default_value', v)
    s('Base Color', (*rgb(color), 1)); s('Roughness', rough); s('Metallic', metal); s('Transmission Weight', glass)
    s('Coat Weight', coat); s('Coat Roughness', .06); s('Sheen Weight', sheen); s('IOR', ior); s('Subsurface Weight', sss)
    if sss: s('Subsurface Radius', (.02, .012, .008))
    if emit: s('Emission Strength', emit); s('Emission Color', (*(rgb(emit_color or color)), 1))
    if emit and edge < 1:
        lw, mr = nt.nodes.new('ShaderNodeLayerWeight'), nt.nodes.new('ShaderNodeMapRange')
        mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = emit, emit * edge
        nt.links.new(lw.outputs['Facing'], mr.inputs['Value']); nt.links.new(mr.outputs[0], p.inputs['Emission Strength'])
    if bump or vary:
        co, mp, no = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeMapping'), nt.nodes.new('ShaderNodeTexNoise')
        mp.inputs['Scale'].default_value = stretch
        no.inputs['Scale'].default_value, no.inputs['Detail'].default_value = scale, 8
        nt.links.new(co.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], no.inputs['Vector'])
        if bump:
            b = nt.nodes.new('ShaderNodeBump')
            b.inputs['Strength'].default_value, b.inputs['Distance'].default_value = min(1, bump), .01
            nt.links.new(no.outputs['Fac'], b.inputs['Height']); nt.links.new(b.outputs[0], p.inputs['Normal'])
        if vary:
            ramp = nt.nodes.new('ShaderNodeValToRGB')
            c = rgb(color)
            ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .32, .68
            ramp.color_ramp.elements[0].color = (*[x * (1 - vary) for x in c], 1)
            ramp.color_ramp.elements[1].color = (*[min(1, x * (1 + vary)) for x in c], 1)
            nt.links.new(no.outputs['Fac'], ramp.inputs[0]); nt.links.new(ramp.outputs[0], p.inputs['Base Color'])
    if image:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(os.path.abspath(image))
        nt.links.new(t.outputs['Color'], p.inputs['Base Color'])
    return m


def _put(ob, m, smooth):
    if m: ob.data.materials.append(m)
    if smooth:
        for f in ob.data.polygons: f.use_smooth = True
    return ob


def mesh(name, verts, faces, m=None, smooth=False, at=(0, 0, 0), uv=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces); me.update()
    if uv:
        l = me.uv_layers.new()
        for poly in me.polygons:
            for li, vi in zip(poly.loop_indices, poly.vertices): l.data[li].uv = uv(poly, vi)
    ob = bpy.data.objects.new(name, me); ob.location = at
    sc.collection.objects.link(ob)
    return _put(ob, m, smooth)


def box(size, at, m=None, bevel=.004, turn=0):
    x, y, z = (s / 2 for s in size)
    v = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    ob = mesh('box', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, at=at)
    ob.rotation_euler[2] = math.radians(turn)
    if bevel:
        b = ob.modifiers.new('b', 'BEVEL'); b.width, b.segments, b.limit_method = bevel, 4, 'ANGLE'
        _put(ob, None, True); ob.modifiers.new('n', 'WEIGHTED_NORMAL')
    return ob


def lathe(profile, at=(0, 0, 0), m=None, seg=128, crisp=False, uvz=None):
    """Turns a profile [(radius, height), ...] into a round body. uvz=(z0, z1) wraps a picture around it between two heights."""
    v, f, n = [], [], len(profile)
    for i in range(seg + 1):
        a = 2 * math.pi * i / seg
        v += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(seg):
        for j in range(n - 1): f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1))
    uv = None
    if uvz: uv = lambda poly, vi: ((vi // n) / seg, (profile[vi % n][1] - uvz[0]) / (uvz[1] - uvz[0]))
    ob = mesh('lathe', v, f, m, not crisp, at, uv)
    if not uvz:
        w = ob.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5
    return ob


def smooth(points, n=10):
    """More points along the same flowing line, so a round shape stays round from close by."""
    out = []
    for i in range(len(points) - 1):
        a, b, c, d = points[max(i - 1, 0)], points[i], points[i + 1], points[min(i + 2, len(points) - 1)]
        for k in range(n):
            t = k / n
            out.append(tuple(.5 * (2 * q + (r - o) * t + (2 * o - 5 * q + 4 * r - u) * t * t + (3 * q - o - 3 * r + u) * t ** 3) for o, q, r, u in zip(a, b, c, d)))
    return [(max(x, 0), *rest) for x, *rest in out + [points[-1]]]


def curve(points, r, m=None, at=(0, 0, 0), closed=False):
    """A tube through points: a cable, a stem, a rail."""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u, cu.use_fill_caps = '3D', r, 6, 24, True
    s = cu.splines.new('NURBS'); s.points.add(len(points) - 1)
    for p, q in zip(s.points, points): p.co = (*q, 1)
    s.use_endpoint_u, s.order_u, s.use_cyclic_u = True, min(4, len(points)), closed
    ob = bpy.data.objects.new('c', cu); ob.location = at; sc.collection.objects.link(ob)
    if m: cu.materials.append(m)
    return ob


def ball(r, at, m=None, scale=(1, 1, 1), seg=96):
    p = [(r * math.sin(math.pi * i / (seg // 2)), -r * math.cos(math.pi * i / (seg // 2))) for i in range(seg // 2 + 1)]
    ob = lathe(p, at, m, seg); ob.scale = scale
    return ob


def group(parts, at=(0, 0, 0), turn=(0, 0, 0)):
    """Hangs parts on one point, to move and turn them together (degrees around x, y, z)."""
    e = bpy.data.objects.new('group', None); e.location, e.rotation_euler = at, tuple(map(math.radians, turn))
    sc.collection.objects.link(e)
    for p in parts: p.parent = e
    return e


def area(at, to, size, power, color='#ffffff', seen=False):
    l = bpy.data.lights.new('a', 'AREA'); l.shape = 'RECTANGLE'
    l.size, l.size_y = size if isinstance(size, tuple) else (size, size)
    l.energy, l.color = power, rgb(color)
    ob = bpy.data.objects.new('a', l); ob.location = at
    ob.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    ob.visible_camera = seen
    sc.collection.objects.link(ob)
    return ob


def bulb(at, power, color='#ffc27a', r=.03):
    l = bpy.data.lights.new('p', 'POINT'); l.energy, l.color, l.shadow_soft_size = power, rgb(color), r
    ob = bpy.data.objects.new('p', l); ob.location = at; ob.visible_camera = False; sc.collection.objects.link(ob)
    return ob


def sun(direction, power, color='#ffffff', soft=.6):
    l = bpy.data.lights.new('s', 'SUN'); l.energy, l.color, l.angle = power, rgb(color), math.radians(soft)
    ob = bpy.data.objects.new('s', l); ob.rotation_euler = Vector(direction).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(ob)
    return ob


def camera(at, to, lens=50, fstop=0, focus=None, ortho=0, shift=(0, 0)):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.shift_x, c.shift_y = shift; c.clip_end = 200
    if ortho: c.type, c.ortho_scale = 'ORTHO', ortho
    ob = bpy.data.objects.new('cam', c); ob.location = at
    ob.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    if fstop: c.dof.use_dof, c.dof.aperture_fstop, c.dof.focus_distance = True, fstop, (Vector(focus or to) - Vector(at)).length
    sc.collection.objects.link(ob); sc.camera = ob
    return ob


def shoot(path, quality=84, linear=None, grade=None):
    """Renders to webp. linear=<peak> writes raw light (cube root, 1.0 = peak, so cube it again) for a page that mixes lights itself.
    grade=(r, g, b) is a gamma per colour afterwards: above 1 is more of it, below 1 is less."""
    from PIL import Image
    import numpy as np
    t = time.time(); r = sc.render
    tmp = path + ('.exr' if linear else '.png')
    if linear: r.image_settings.file_format, r.image_settings.color_depth = 'OPEN_EXR', '16'
    else: r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA' if r.film_transparent else 'RGB'
    r.filepath = os.path.abspath(tmp)
    bpy.ops.render.render(write_still=True)
    if linear:
        i = bpy.data.images.load(r.filepath); i.colorspace_settings.name = 'Non-Color'
        w, h = i.size; a = np.empty(w * h * 4, dtype=np.float32); i.pixels.foreach_get(a)
        a = np.clip(a.reshape(h, w, 4)[::-1, :, :3] / linear, 0, 1) ** (1 / 3)      # cube root: most of the steps go to the dark end
        a += (np.random.default_rng(1).random(a.shape) - .5) / 255      # hides the steps in dark walls
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8'))
    else: im = Image.open(r.filepath)
    if grade: im = Image.merge(im.mode, [c.point([round(255 * (v / 255) ** (1 / g)) for v in range(256)]) for c, g in zip(im.split(), (*grade, 1))])
    im.save(path, quality=quality, method=6); os.remove(r.filepath)
    print(f'{os.path.basename(path)}  {im.size[0]}x{im.size[1]}  {os.path.getsize(path) // 1024} kB  {time.time() - t:.0f}s', flush=True)
