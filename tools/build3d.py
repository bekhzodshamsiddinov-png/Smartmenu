"""Photo-projected 3D models for the Holland menu.

Two builders:
  revolve  - bodies of revolution (fries cones, kraft bowls, burger, sauce cups).
             The profile is read from the photo silhouette; the photo is projected
             onto the mesh from the camera angle it was shot at.
  relief   - items that lie on the table (loaded boats, ciabatta, hot-dogs).
             A rounded slab is grown from the photo silhouette, the photo is
             projected onto it, then it is tilted back to the shooting angle.
Units: meters, Y up, front faces +Z.
"""
import sys, io, json, math
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
import trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals

CUT, OUT = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None


def load(name):
    im = Image.open(f"{CUT}/{name}.png").convert("RGBA")
    a = np.asarray(im)[:, :, 3] > 40
    ys, xs = np.where(a)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    return im


def fill_transparent(im):
    """Push edge colours into transparent pixels so projection never samples background."""
    arr = np.asarray(im).astype(np.uint8)
    a = arr[:, :, 3] > 230
    a = ndimage.binary_erosion(a, iterations=2)
    idx = ndimage.distance_transform_edt(~a, return_distances=False, return_indices=True)
    rgb = arr[:, :, :3][idx[0], idx[1]]
    return Image.fromarray(rgb, "RGB")


def mask_of(im, open_px=0):
    a = np.asarray(im)[:, :, 3] > 60
    a = ndimage.binary_fill_holes(a)
    if open_px:
        st = np.ones((open_px, open_px), bool)
        a = ndimage.binary_opening(a, structure=st)
        lab, n = ndimage.label(a)
        if n > 1:
            sizes = ndimage.sum(a, lab, range(1, n + 1))
            a = lab == (1 + int(np.argmax(sizes)))
    return a


def tex_image(im, size=1024):
    t = fill_transparent(im)
    w, h = t.size
    s = size / max(w, h)
    return t.resize((max(8, int(w * s)), max(8, int(h * s))), Image.LANCZOS)


def material(img, rough=0.6):
    return PBRMaterial(baseColorTexture=img, baseColorFactor=[255, 255, 255, 255],
                       roughnessFactor=rough, metallicFactor=0.0, doubleSided=True)


def plain(color, rough=0.5):
    return PBRMaterial(baseColorFactor=list(color) + [255], roughnessFactor=rough,
                       metallicFactor=0.0, doubleSided=True)


def project_uv(V, phi, cx, base_row, W, H, mirror=None):
    """Orthographic camera at elevation phi looking at -Z. V in pixel units.
    mirror: bool mask of vertices whose back side should reuse the front texture."""
    sx = V[:, 0]
    z = V[:, 2].copy()
    if mirror is not None:
        z[mirror] = np.abs(z[mirror])
    sy = V[:, 1] * math.cos(phi) - z * math.sin(phi)
    u = (cx + sx) / W
    v = (base_row - sy) / H
    return np.stack([np.clip(u, 0, 1), 1 - np.clip(v, 0, 1)], axis=1)


# ---------------------------------------------------------------- revolve ----
def silhouette_profile(m, phi, top_cut=None, smooth=5):
    """Half-width per row -> (r, y) profile in pixel units, plus centre/base."""
    H, W = m.shape
    rows = np.where(m.any(axis=1))[0]
    top, bot = rows.min(), rows.max()
    left = np.array([np.argmax(m[r]) if m[r].any() else 0 for r in range(H)], float)
    right = np.array([W - 1 - np.argmax(m[r][::-1]) if m[r].any() else 0 for r in range(H)], float)
    half = np.where(m.any(axis=1), (right - left) / 2, 0)
    centre = np.where(m.any(axis=1), (right + left) / 2, np.nan)
    half = ndimage.uniform_filter1d(half, smooth)
    # radius at the bottom (look a little above the lowest row)
    rb = np.median(half[max(top, bot - 12):bot - 3]) if bot - top > 20 else half[bot]
    base_row = bot - rb * math.sin(phi)
    cx = np.nanmedian(centre[int(base_row) - 40:int(base_row)]) if base_row - 40 > top else np.nanmedian(centre)
    return half, top, bot, base_row, cx


def revolve_mesh(profile, seg=72):
    """profile: list of (r, y) bottom->top. Caps added for zero radius ends."""
    prof = np.array(profile, float)
    n = len(prof)
    ang = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    V = []
    for r, y in prof:
        for a in ang:
            V.append((r * math.sin(a), y, r * math.cos(a)))
    F = []
    for i in range(n - 1):
        for j in range(seg):
            a, b = i * seg + j, i * seg + (j + 1) % seg
            c, d = (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg
            F += [(a, b, c), (b, d, c)]
    V = np.array(V)
    # bottom cap
    bi = len(V); V = np.vstack([V, [0, prof[0][1], 0]])
    for j in range(seg):
        F.append((bi, (j + 1) % seg, j))
    ti = len(V); V = np.vstack([V, [0, prof[-1][1], 0]])
    s0 = (n - 1) * seg
    for j in range(seg):
        F.append((ti, s0 + j, s0 + (j + 1) % seg))
    return V, np.array(F)


def build_revolve(name, phi_deg, real_width, mode, rim_frac=None, pool=None):
    """mode: 'solid'  - revolve the whole silhouette (cone with fries, burger)
             'vessel' - walls from the silhouette, flat food/sauce surface at the rim."""
    phi = math.radians(phi_deg)
    im = load(name)
    m = mask_of(im, open_px=9)
    H, W = m.shape
    half, top, bot, base_row, cx = silhouette_profile(m, phi)
    prof = []
    if mode == "solid":
        hmax = half.max(); seen_max = False; last = top
        for row in range(int(base_row), top, -2):
            if half[row] >= hmax * 0.98: seen_max = True
            if seen_max and half[row] < hmax * 0.5:   # thin skewer above the food: stop
                last = row; break
            y = (base_row - row) / math.cos(phi)
            prof.append((max(half[row], 0.5), y))
            last = row
        prof.append((0.0, (base_row - last) / math.cos(phi) + 2))
        V, F = revolve_mesh(prof)
        mirror = np.ones(len(V), bool)
    else:
        R = half.max()
        rim_row = top + R * math.sin(phi)              # centre of the rim ellipse
        y_rim = (base_row - rim_row) / math.cos(phi)
        for row in range(int(base_row), int(rim_row), -2):
            y = (base_row - row) / math.cos(phi)
            prof.append((max(half[row], 1.0), y))
        prof.append((R, y_rim))
        # inner lip and food / sauce surface just below the rim, gently domed
        lip = R * 0.96
        fill = y_rim - R * (rim_frac if rim_frac is not None else 0.06)
        prof.append((lip, y_rim))
        prof.append((lip * 0.97, fill))
        steps = 8
        for k in range(1, steps + 1):
            rr = lip * 0.97 * (1 - k / steps)
            prof.append((rr, fill + R * 0.04 * (1 - (rr / (lip * 0.97)) ** 2)))
        n_wall = sum(1 for p in prof if True)  # placeholder
        wall_rings = len([1 for row in range(int(base_row), int(rim_row), -2)]) + 1
        V, F = revolve_mesh(prof[:-1] + [(0.0, prof[-1][1])])
        mirror = np.zeros(len(V), bool)
        mirror[: wall_rings * 72] = True        # outer wall: mirror front onto back
        mirror[-2] = True                       # bottom cap centre
    tex = tex_image(im)
    UV = project_uv(V, phi, cx, base_row, W, H, mirror)
    if mode == "vessel" and pool is not None:
        # inner surfaces of a sauce cup: plain glaze sampled from the cup wall
        UV[:] = [0.14, 1 - 0.55]
    mesh = trimesh.Trimesh(V, F, process=False)
    mesh.visual = TextureVisuals(uv=UV, material=material(tex, 0.55))
    out = [mesh]
    if mode == "vessel" and pool is not None:
        # sauce pool: its own disc, textured with the pool crop of the photo (planar)
        x0, y0, x1, y1 = pool
        crop = fill_transparent(im).crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H))).resize((512, 512), Image.LANCZOS)
        rr = lip * 0.97
        yy = fill + R * 0.03
        ang = np.linspace(0, 2 * np.pi, 64, endpoint=False)
        Vp = [(0, yy + R * 0.02, 0)] + [(rr * t * math.sin(a), yy + R * 0.02 * (1 - t * t), rr * t * math.cos(a)) for t in (0.33, 0.66, 1.0) for a in ang]
        Vp = np.array(Vp)
        Fp = [(0, 1 + (j + 1) % 64, 1 + j) for j in range(64)]
        for ring in range(2):
            s0, s1 = 1 + ring * 64, 1 + (ring + 1) * 64
            for j in range(64):
                a, b, c, d = s0 + j, s0 + (j + 1) % 64, s1 + j, s1 + (j + 1) % 64
                Fp += [(a, c, b), (b, c, d)]
        UVp = np.stack([(Vp[:, 0] / rr + 1) / 2, 1 - (Vp[:, 2] / rr + 1) / 2], 1)
        UVp = np.stack([UVp[:, 0], 1 - UVp[:, 1]], 1)
        pm = trimesh.Trimesh(Vp, np.array(Fp), process=False)
        pm.visual = TextureVisuals(uv=UVp, material=material(crop, 0.25))
        out.append(pm)
    k = real_width / (2 * half.max())
    for mm in out:
        mm.apply_scale(k)
    return out


# ----------------------------------------------------------------- relief ----
def build_relief(name, phi_deg, real_width, thick=0.35, round_frac=0.18, step=5):
    phi = math.radians(phi_deg)
    im = load(name)
    m = mask_of(im, open_px=5)
    H, W = m.shape
    d = ndimage.distance_transform_edt(m)
    Rr = max(4.0, round_frac * min(H, W))
    D = thick * H                       # slab thickness in px
    shape = np.sqrt(np.clip(1 - (1 - np.clip(d / Rr, 0, 1)) ** 2, 0, 1))
    zf = D * 0.6 * shape                # front bulge
    zb = -D * 0.4 * shape               # back bulge
    # grid vertices on mask (plus a 1px ring so the edge closes)
    ys = np.arange(0, H, step); xs = np.arange(0, W, step)
    gx, gy = np.meshgrid(xs, ys)
    inside = m[gy, gx]
    # dilate the grid selection by one cell so edges reach the silhouette
    inside = ndimage.binary_dilation(inside)
    idx = -np.ones(gx.shape, int)
    pts = []
    for (r, c), ok in np.ndenumerate(inside):
        if ok:
            idx[r, c] = len(pts)
            pts.append((gx[r, c], gy[r, c]))
    pts = np.array(pts, float)
    ix = np.clip(pts[:, 0].astype(int), 0, W - 1); iy = np.clip(pts[:, 1].astype(int), 0, H - 1)
    # pull boundary vertices onto the silhouette edge
    zfp = zf[iy, ix]; zbp = zb[iy, ix]
    n = len(pts)
    # front + back share x,y
    Vf = np.stack([pts[:, 0], -pts[:, 1], zfp], 1)
    Vb = np.stack([pts[:, 0], -pts[:, 1], zbp], 1)
    F = []
    R_, C_ = idx.shape
    for r in range(R_ - 1):
        for c in range(C_ - 1):
            a, b, cc, dd = idx[r, c], idx[r, c + 1], idx[r + 1, c], idx[r + 1, c + 1]
            if min(a, b, cc, dd) < 0:
                continue
            F += [(a, cc, b), (b, cc, dd)]
    F = np.array(F)
    Fb = F[:, ::-1] + n
    V = np.vstack([Vf, Vb]); FF = np.vstack([F, Fb])
    # stitch outline: boundary vertices get z -> 0 on both sides so the lens closes
    edge = ~ndimage.binary_erosion(inside)
    for (r, c), ok in np.ndenumerate(edge & inside):
        i = idx[r, c]
        if i >= 0:
            V[i, 2] = 0; V[i + n, 2] = 0
    # UV: straight front projection of the photo (screen plane), back mirrored
    UV = np.stack([V[:, 0] / W, 1 - (-V[:, 1]) / H], 1)
    tex = tex_image(im)
    mesh = trimesh.Trimesh(V, FF, process=False)
    mesh.visual = TextureVisuals(uv=np.clip(UV, 0, 1), material=material(tex, 0.6))
    # centre, tilt back so the photo plane faces a camera at elevation phi
    mesh.apply_translation([-W / 2, H / 2, 0])
    tilt = math.pi / 2 - phi
    mesh.apply_transform(trimesh.transformations.rotation_matrix(-tilt, [1, 0, 0]))
    b = mesh.bounds
    mesh.apply_translation([0, -b[0][1], -(b[0][2] + b[1][2]) / 2])
    mesh.apply_scale(real_width / W)
    return [mesh]


def save(slug, meshes):
    sc = trimesh.Scene()
    for i, mm in enumerate(meshes):
        sc.add_geometry(mm, node_name=f"{slug}_{i}")
    data = sc.export(file_type="glb")
    open(f"{OUT}/{slug}.glb", "wb").write(data)
    print(f"{slug}: {len(data)//1024} KB")


SPEC = json.load(open(sys.argv[0].replace("build3d.py", "spec.json")))
for it in SPEC:
    if ONLY and it["slug"] not in ONLY:
        continue
    if it["kind"] == "relief":
        ms = build_relief(it["src"], it["phi"], it["w"], it.get("thick", 0.35), it.get("round", 0.18))
    else:
        ms = build_revolve(it["src"], it["phi"], it["w"], it["kind"], it.get("fill"), it.get("pool"))
    save(it["slug"], ms)
