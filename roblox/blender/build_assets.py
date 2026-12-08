"""Blender asset builder for Roblox-style animations.

Run:  python3 blender/build_assets.py web/assets
Builds every asset with bevelled, rounded edges and exports one .glb per group:
  character.glb    blocky R6-style body with joint nodes (Hip_L/R, Shoulder_L/R, Neck, HatSocket) for three.js to animate
  accessories.glb  Acc_Beanie, Acc_Cap, Acc_Hair, Acc_HairLong, Acc_Scarf (positioned relative to HatSocket / Neck)
  house.glb        suburban house: siding walls, modelled shingle courses, trim, door, windows, porch, gutter, downspout, chimney
  props.glb        ladder, staple gun, staple, clip, bulb, mug, bucket, flashlight, swim ring, duck, trees, bush, mailbox, fence
  attic.glb        attic interior: plank walls, rafters, floor joists, insulation
Materials carry names (Skin, Shirt, Pants, Siding, Trim, Roof...) so three.js can recolour them per character or per house.
Blender is Z-up and models face -Y; the glTF export turns that into three.js Y-up, facing +Z.
"""
import sys, math, os
import bpy

OUT = sys.argv[-1] if len(sys.argv) > 1 else "assets"
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
MATS = {}

def mat(name, rgb, rough=0.6, metal=0.0, emit=None):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = 3.0
    MATS[name] = m
    return m

def hexrgb(h):
    h = h.lstrip("#")
    # sRGB hex -> linear, so colours match what three.js shows
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

def finish(o, bevel, segs, m, parent, coll):
    if bevel > 0:
        mod = o.modifiers.new("Bevel", "BEVEL"); mod.width = bevel; mod.segments = segs; mod.limit_method = "NONE"; mod.harden_normals = True
    for p in o.data.polygons:
        p.use_smooth = bevel > 0
    if m:
        o.data.materials.append(m)
    if parent:
        bpy.context.view_layer.update(); mw = o.matrix_world.copy(); o.parent = parent; o.matrix_world = mw
    for c in o.users_collection:
        c.objects.unlink(o)
    coll.objects.link(o)
    return o

def cube(name, size, loc, m=None, bevel=0.06, segs=3, parent=None, coll=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, min(bevel, min(size) * 0.45), segs, m, parent, coll)

def cyl(name, r, depth, loc, m=None, verts=32, bevel=0.03, parent=None, coll=None, rot=(0, 0, 0), r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    return finish(o, bevel, 2, m, parent, coll)

def sphere(name, r, loc, m=None, parent=None, coll=None, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o2 = finish(o, 0, 0, m, parent, coll)
    for p in o2.data.polygons: p.use_smooth = True
    return o2

def torus(name, R, r, loc, m=None, parent=None, coll=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=16, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name
    o2 = finish(o, 0, 0, m, parent, coll)
    for p in o2.data.polygons: p.use_smooth = True
    return o2

def empty(name, loc, parent=None, coll=None):
    o = bpy.data.objects.new(name, None); o.location = loc
    coll.objects.link(o)
    bpy.context.view_layer.update()
    if parent:
        mw = o.matrix_world.copy(); o.parent = parent; o.matrix_world = mw
    return o

def collection(name):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c

def export(coll, fname):
    bpy.ops.object.select_all(action="DESELECT")
    for o in coll.all_objects:
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, fname), use_selection=True, export_apply=True, export_yup=True, export_materials="EXPORT")
    print("exported", fname, len(coll.all_objects), "objects")

# ------------------------------------------------------------------ materials
SKIN = mat("Skin", hexrgb("f3dcbc"), 0.55)
SHIRT = mat("Shirt", hexrgb("5aa6d6"), 0.65)
PANTS = mat("Pants", hexrgb("3a4a6a"), 0.7)
FACE = mat("Face", (1, 1, 1), 0.6)
HAT = mat("Hat", hexrgb("d94a4a"), 0.8)
HATTRIM = mat("HatTrim", (0.95, 0.95, 0.95), 0.9)
HAIR = mat("Hair", hexrgb("5a3a22"), 0.7)
SCARF = mat("Scarf", hexrgb("f0d24a"), 0.85)
SIDING = mat("Siding", hexrgb("f1ece2"), 0.8)
TRIM = mat("Trim", (0.92, 0.92, 0.92), 0.5)
ROOF = mat("Roof", hexrgb("3b3d45"), 0.85)
ROOF2 = mat("RoofEdge", hexrgb("2e3036"), 0.85)
ROOFB = mat("Roof2", hexrgb("44464f"), 0.85)
DOOR = mat("Door", hexrgb("8a4a2e"), 0.55)
GLASS = mat("Glass", hexrgb("bfe0f5"), 0.1, emit=hexrgb("2a3a4a"))
BRICK = mat("Brick", hexrgb("9a5a44"), 0.9)
CONCRETE = mat("Concrete", hexrgb("d9d2c6"), 0.9)
WOOD = mat("Wood", hexrgb("d9a441"), 0.7)
METAL = mat("Metal", hexrgb("d6d8dc"), 0.25, 0.9)
RED = mat("ToolRed", hexrgb("d84a3a"), 0.45)
DARK = mat("Dark", hexrgb("2a2a2a"), 0.5)
PLASTIC = mat("ClipPlastic", hexrgb("e9e9e4"), 0.55)
WIRE = mat("Wire", hexrgb("1d3a1d"), 0.5)
BULB = mat("Bulb", (1, 0.85, 0.3), 0.2, emit=(1, 0.85, 0.3))
LEAF = mat("Leaf", hexrgb("3f6e4a"), 0.8)
TRUNK = mat("Trunk", hexrgb("7a5638"), 0.9)
ORANGE = mat("RingOrange", hexrgb("ff8a2a"), 0.5)
YELLOW = mat("DuckYellow", hexrgb("ffd84a"), 0.5)
PLANK = mat("Plank", hexrgb("b98a5a"), 0.85)
RAFTER = mat("Rafter", hexrgb("8a5a32"), 0.85)
INSUL = mat("Insulation", hexrgb("f4b0c8"), 1.0)
GREY = mat("Grey", hexrgb("a0a6ae"), 0.4, 0.3)
MAILBOX = mat("Mailbox", hexrgb("2f4f7f"), 0.5)

# ------------------------------------------------------------------ character (R6 proportions, ~5.3 units tall)
C = collection("character")
root = empty("Character", (0, 0, 0), coll=C)
cube("Torso", (2.0, 1.0, 2.0), (0, 0, 3.0), SHIRT, 0.14, 4, root, C)
for side, x in (("L", -1), ("R", 1)):
    hip = empty(f"Hip_{side}", (0.5 * x, 0, 2.0), root, C)
    cube(f"Leg_{side}", (0.98, 0.98, 2.0), (0.5 * x, 0, 1.0), PANTS, 0.12, 4, hip, C)
    sh = empty(f"Shoulder_{side}", (1.5 * x, 0, 3.8), root, C)
    cube(f"Arm_{side}", (0.96, 0.96, 1.7), (1.5 * x, 0, 3.15), SHIRT, 0.12, 4, sh, C)
    cube(f"Hand_{side}", (0.92, 0.92, 0.36), (1.5 * x, 0, 2.14), SKIN, 0.12, 4, sh, C)
neck = empty("Neck", (0, 0, 4.0), root, C)
cube("Head", (1.3, 1.3, 1.3), (0, 0, 4.68), SKIN, 0.26, 5, neck, C)
bpy.ops.mesh.primitive_plane_add(size=1.06, location=(0, -0.662, 4.66), rotation=(math.pi / 2, 0, 0))
fd = bpy.context.active_object; fd.name = "FaceDecal"; finish(fd, 0, 0, FACE, neck, C)
empty("HatSocket", (0, 0, 5.33), neck, C)
export(C, "character.glb")

# ------------------------------------------------------------------ accessories (origin = HatSocket for hats/hair, Neck for scarf)
A = collection("accessories")
b = empty("Acc_Beanie", (0, 0, 0), coll=A)
cube("Beanie_Top", (1.42, 1.42, 0.62), (0, 0, 0.12), HAT, 0.26, 5, b, A)
cube("Beanie_Cuff", (1.5, 1.5, 0.3), (0, 0, -0.25), HATTRIM, 0.13, 4, b, A)
sphere("Beanie_Pom", 0.28, (0, 0, 0.62), HATTRIM, b, A)
c = empty("Acc_Cap", (0, 0, 0), coll=A)
cube("Cap_Crown", (1.42, 1.42, 0.5), (0, 0, 0.0), HAT, 0.22, 5, c, A)
cube("Cap_Brim", (1.0, 0.65, 0.1), (0, -0.95, -0.18), HAT, 0.04, 3, c, A)
h = empty("Acc_Hair", (0, 0, 0), coll=A)
cube("Hair_Top", (1.4, 1.4, 0.38), (0, 0.02, -0.02), HAIR, 0.16, 4, h, A)
cube("Hair_Back", (1.4, 0.3, 0.9), (0, 0.58, -0.45), HAIR, 0.12, 4, h, A)
hl = empty("Acc_HairLong", (0, 0, 0), coll=A)
cube("HairL_Top", (1.42, 1.42, 0.4), (0, 0.02, -0.02), HAIR, 0.16, 4, hl, A)
for x in (-0.68, 0.68):
    cube("HairL_Side", (0.32, 1.1, 1.5), (x, 0.12, -0.8), HAIR, 0.14, 4, hl, A)
s = empty("Acc_Scarf", (0, 0, 0), coll=A)
cube("Scarf_Ring", (1.75, 1.25, 0.42), (0, 0, -0.1), SCARF, 0.18, 4, s, A)
cube("Scarf_Tail", (0.42, 0.22, 1.1), (0.45, -0.62, -0.75), SCARF, 0.08, 3, s, A)
export(A, "accessories.glb")

# ------------------------------------------------------------------ house (front faces -Y; ~10 wide)
H = collection("house")
hr = empty("House", (0, 0, 0), coll=H)
W, D, WH = 9.0, 7.5, 4.6                                   # width, depth, wall height
cube("Walls", (W, D, WH), (0, 0, WH / 2), SIDING, 0.03, 2, hr, H)
for x in (-W / 2, W / 2):                                   # corner boards
    for y in (-D / 2, D / 2):
        cube("CornerBoard", (0.24, 0.24, WH), (x, y, WH / 2), TRIM, 0.04, 2, hr, H)
cube("BandBoard", (W + 0.2, D + 0.2, 0.28), (0, 0, WH), TRIM, 0.05, 2, hr, H)
cube("Foundation", (W + 0.1, D + 0.1, 0.35), (0, 0, 0.17), CONCRETE, 0.04, 2, hr, H)
# gable roof: ridge along X, slopes down to front (-Y) and back (+Y)
PITCH = math.radians(36); OV = 0.6                           # overhang
run = D / 2 + OV; rise = run * math.tan(PITCH); slope = run / math.cos(PITCH)
RIDGE = WH + rise
for sgn in (-1, 1):
    cy = sgn * run / 2; cz = WH + rise / 2
    cube("RoofDeck", (W + 2 * OV, slope, 0.18), (0, cy, cz + 0.02), ROOF2, 0.03, 2, hr, H, rot=(sgn * -PITCH, 0, 0))
    rows = int(slope / 0.34)
    # shingle courses: walk from ridge to eave, each a raised course with tab grooves
    for i in range(rows):
        t = (i + 0.5) / rows
        y = sgn * run * t; z = RIDGE - rise * t + 0.13
        stag = 0.0 if i % 2 == 0 else 0.25
        cube("ShingleCourse", (W + 2 * OV - 0.04, slope / rows + 0.06, 0.1), (0, y, z), ROOF if i % 2 == 0 else ROOFB, 0.03, 2, hr, H, rot=(sgn * -PITCH, 0, 0))
        cube("CourseShadow", (W + 2 * OV - 0.04, 0.05, 0.04), (0, y + sgn * (slope / rows / 2) * math.cos(PITCH), z - (slope / rows / 2) * math.sin(PITCH) + 0.02), ROOF2, 0.0, 1, hr, H, rot=(sgn * -PITCH, 0, 0))
        for k in range(int((W + 2 * OV) / 0.9)):                     # tab cut grooves
            x = -(W + 2 * OV) / 2 + 0.45 + stag + k * 0.9
            if abs(x) < (W + 2 * OV) / 2 - 0.1:
                cube("ShingleGroove", (0.035, slope / rows * 0.55, 0.02), (x, y + sgn * (slope / rows * 0.22) * math.cos(PITCH), z + 0.055 - (slope / rows * 0.22) * math.sin(PITCH)), ROOF2, 0.0, 1, hr, H, rot=(sgn * -PITCH, 0, 0))
cube("RidgeCap", (W + 2 * OV + 0.1, 0.5, 0.22), (0, 0, RIDGE + 0.15), ROOF2, 0.08, 3, hr, H)
# gables
for x in (-W / 2, W / 2):
    bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=1, depth=0.2, location=(x, 0, WH))
    g = bpy.context.active_object; g.name = "Gable"
    import bmesh
    me = g.data; bm = bmesh.new(); bm.from_mesh(me); bm.clear(); bm.to_mesh(me); bm.free()
    verts = [(-0.1, -D / 2, 0), (-0.1, D / 2, 0), (-0.1, 0, rise * D / 2 / run), (0.1, -D / 2, 0), (0.1, D / 2, 0), (0.1, 0, rise * D / 2 / run)]
    faces = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    me.from_pydata(verts, [], faces); me.update()
    finish(g, 0, 0, SIDING, hr, H)
# fascia + gutter + downspout on the front eave
eave_z = RIDGE - rise
cube("Fascia", (W + 2 * OV, 0.12, 0.32), (0, -run - 0.02, eave_z - 0.05), TRIM, 0.03, 2, hr, H)
cube("Gutter", (W + 2 * OV, 0.32, 0.26), (0, -run - 0.2, eave_z - 0.18), TRIM, 0.08, 3, hr, H)
cube("Downspout", (0.22, 0.22, eave_z - 0.3), (W / 2 + OV - 0.3, -run - 0.2, (eave_z - 0.3) / 2), TRIM, 0.06, 3, hr, H)
cube("SplashBlock", (0.5, 0.8, 0.1), (W / 2 + OV - 0.3, -run - 0.6, 0.05), CONCRETE, 0.03, 2, hr, H)
# door, windows, porch
cube("DoorFrame", (1.6, 0.2, 2.75), (0, -D / 2 - 0.05, 1.5), TRIM, 0.05, 2, hr, H)
cube("Door", (1.3, 0.2, 2.5), (0, -D / 2 - 0.1, 1.42), DOOR, 0.05, 3, hr, H)
for z in (1.0, 1.9):
    cube("DoorPanel", (0.9, 0.06, 0.7), (0, -D / 2 - 0.22, z), DOOR, 0.04, 2, hr, H)
sphere("DoorKnob", 0.09, (0.48, -D / 2 - 0.26, 1.35), METAL, hr, H)
for x in (-2.8, 2.8):
    cube("WindowFrame", (1.8, 0.2, 1.6), (x, -D / 2 - 0.05, 2.7), TRIM, 0.05, 2, hr, H)
    cube("WindowGlass", (1.5, 0.2, 1.3), (x, -D / 2 - 0.08, 2.7), GLASS, 0.02, 1, hr, H)
    cube("Mullion", (0.08, 0.1, 1.3), (x, -D / 2 - 0.16, 2.7), TRIM, 0.02, 1, hr, H)
    cube("Muntin", (1.5, 0.1, 0.08), (x, -D / 2 - 0.16, 2.7), TRIM, 0.02, 1, hr, H)
    cube("Sill", (2.0, 0.4, 0.14), (x, -D / 2 - 0.2, 1.86), TRIM, 0.04, 2, hr, H)
    for sx in (-1.15, 1.15):
        cube("Shutter", (0.45, 0.1, 1.6), (x + sx, -D / 2 - 0.08, 2.7), DOOR, 0.04, 2, hr, H)
cube("Porch", (3.2, 1.6, 0.4), (0, -D / 2 - 0.8, 0.2), CONCRETE, 0.05, 2, hr, H)
cube("Step", (2.4, 0.6, 0.2), (0, -D / 2 - 1.9, 0.1), CONCRETE, 0.04, 2, hr, H)
cube("Chimney", (0.9, 0.9, 2.6), (-2.6, 1.2, RIDGE - 0.4), BRICK, 0.05, 2, hr, H)
cube("ChimneyCap", (1.1, 1.1, 0.18), (-2.6, 1.2, RIDGE + 0.95), CONCRETE, 0.04, 2, hr, H)
empty("EaveLine", (0, -run - 0.35, eave_z - 0.32), hr, H)            # where three.js hangs the light string
empty("RoofEdgeFront", (0, -run + 0.15, eave_z + 0.17), hr, H)       # front roof edge, for staples and clips
export(H, "house.glb")
print("house ridge", RIDGE, "eave", eave_z, "run", run)

# ------------------------------------------------------------------ props
P = collection("props")
def prop(name):
    return empty(name, (0, 0, 0), coll=P)
lad = prop("Prop_Ladder")
for x in (-0.45, 0.45):
    cube("Rail", (0.14, 0.18, 6.0), (x, 0, 3.0), WOOD, 0.04, 2, lad, P)
for i in range(11):
    cube("Rung", (0.9, 0.12, 0.1), (0, 0, 0.45 + i * 0.52), WOOD, 0.03, 2, lad, P)
g = prop("Prop_StapleGun")
cube("Body", (0.32, 0.9, 0.36), (0, 0, 0.2), RED, 0.08, 3, g, P)
cube("Grip", (0.24, 0.26, 0.55), (0, 0.22, -0.18), DARK, 0.06, 3, g, P)
cube("Nose", (0.3, 0.16, 0.2), (0, -0.48, 0.07), DARK, 0.04, 2, g, P)
st = prop("Prop_Staple")
cube("Crown", (0.62, 0.08, 0.07), (0, 0, 0.13), METAL, 0.02, 2, st, P)
for x in (-0.28, 0.28):
    cube("Leg", (0.07, 0.08, 0.18), (x, 0, 0.04), METAL, 0.02, 2, st, P)
cl = prop("Prop_Clip")
cube("Top", (0.5, 0.42, 0.06), (0, 0, 0.16), PLASTIC, 0.02, 2, cl, P)
cube("Lip", (0.5, 0.07, 0.38), (0, -0.24, -0.02), PLASTIC, 0.02, 2, cl, P)
cube("Hook", (0.5, 0.24, 0.06), (0, -0.12, -0.19), PLASTIC, 0.02, 2, cl, P)
cube("Socket", (0.18, 0.16, 0.2), (0, -0.3, -0.32), PLASTIC, 0.04, 2, cl, P)
bu = prop("Prop_Bulb")
cube("Base", (0.14, 0.14, 0.16), (0, 0, 0.0), WIRE, 0.03, 2, bu, P)
sphere("Glass", 0.17, (0, 0, -0.28), BULB, bu, P, scale=(1, 1, 1.45))
mu = prop("Prop_Mug")
cyl("Cup", 0.16, 0.34, (0, 0, 0.17), TRIM, 24, 0.03, mu, P)
torus("Handle", 0.1, 0.03, (0.18, 0, 0.18), TRIM, mu, P, rot=(math.pi / 2, 0, 0))
bk = prop("Prop_Bucket")
cyl("Pail", 0.3, 0.55, (0, 0, 0.27), GREY, 28, 0.03, bk, P, r2=0.36)
cyl("Water", 0.31, 0.03, (0, 0, 0.47), mat("Water", hexrgb("4aa3f0"), 0.1), 28, 0.0, bk, P)
fl = prop("Prop_Flashlight")
cyl("Barrel", 0.08, 0.5, (0, -0.1, 0), DARK, 20, 0.02, fl, P, rot=(math.pi / 2, 0, 0))
cyl("Lens", 0.12, 0.12, (0, -0.38, 0), mat("Lens", (1, 0.95, 0.8), 0.1, emit=(1, 0.95, 0.75)), 20, 0.02, fl, P, rot=(math.pi / 2, 0, 0))
rg = prop("Prop_SwimRing")
torus("Ring", 0.75, 0.28, (0, 0, 0), ORANGE, rg, P)
dk = prop("Prop_Duck")
cube("DuckBody", (0.62, 0.82, 0.46), (0, 0, 0.23), YELLOW, 0.18, 4, dk, P)
cube("DuckHead", (0.42, 0.42, 0.42), (0, -0.28, 0.62), YELLOW, 0.16, 4, dk, P)
cube("Beak", (0.2, 0.2, 0.09), (0, -0.56, 0.58), ORANGE, 0.03, 2, dk, P)
tr = prop("Prop_Pine")
cyl("Trunk", 0.22, 1.6, (0, 0, 0.8), TRUNK, 10, 0.03, tr, P)
for i, (r, z) in enumerate(((1.7, 1.8), (1.35, 2.8), (0.95, 3.7))):
    cyl("Tier", r, 1.5, (0, 0, z), LEAF, 7, 0.06, tr, P, r2=0.05)
bsh = prop("Prop_Bush")
for (x, y, z, r) in ((0, 0, 0.5, 0.65), (0.55, 0.1, 0.42, 0.5), (-0.5, -0.05, 0.4, 0.5)):
    cube("Lobe", (r * 2, r * 2, r * 1.6), (x, y, z), LEAF, 0.3, 4, bsh, P)
mb = prop("Prop_Mailbox")
cube("Post", (0.16, 0.16, 1.2), (0, 0, 0.6), WOOD, 0.03, 2, mb, P)
cube("Box", (0.4, 0.75, 0.42), (0, 0, 1.35), MAILBOX, 0.12, 4, mb, P)
fe = prop("Prop_Fence")
for i in range(7):
    cube("Picket", (0.22, 0.1, 1.2), (-1.5 + i * 0.5, 0, 0.6), TRIM, 0.05, 2, fe, P)
for z in (0.35, 0.9):
    cube("Rail", (3.4, 0.08, 0.12), (0, 0.08, z), TRIM, 0.03, 2, fe, P)
export(P, "props.glb")

# ------------------------------------------------------------------ attic interior (open at the front so a camera can look in)
AT = collection("attic")
ar = empty("Attic", (0, 0, 0), coll=AT)
AW, AD, AH = 10.0, 9.0, 4.4
cube("AtticFloor", (AW, AD, 0.2), (0, 0, -0.1), PLANK, 0.02, 1, ar, AT)
for i in range(9):
    cube("FloorBoard", (AW, 0.04, 0.02), (0, -AD / 2 + 0.5 + i * 1.0, 0.01), RAFTER, 0.0, 1, ar, AT)
ang = math.atan2(AH, AW / 2); ln = math.hypot(AH, AW / 2)
for sgn in (-1, 1):
    cube("AtticRoof", (0.2, AD, ln), (sgn * AW / 4, 0, AH / 2), PLANK, 0.02, 1, ar, AT, rot=(0, sgn * -(math.pi / 2 - ang), 0))
    for y in [-AD / 2 + 0.6 + k * 1.3 for k in range(7)]:
        cube("Rafter", (0.3, 0.3, ln), (sgn * (AW / 4 - 0.25), y, AH / 2 - 0.15), RAFTER, 0.04, 2, ar, AT, rot=(0, sgn * -(math.pi / 2 - ang), 0))
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, AD / 2, 0))
bw = bpy.context.active_object; bw.name = "BackWall"
me = bw.data; me.clear_geometry(); me.from_pydata([(-AW / 2, AD / 2, 0), (AW / 2, AD / 2, 0), (0, AD / 2, AH)], [], [(0, 1, 2)]); me.update()
finish(bw, 0, 0, PLANK, ar, AT)
cube("RidgeBeam", (0.35, AD, 0.35), (0, 0, AH - 0.3), RAFTER, 0.04, 2, ar, AT)
for i in range(9):
    cube("Batt", (0.95, 1.4, 0.38), (-4 + i * 1.0, 0.6 + (i % 2) * 0.4, 0.19), INSUL, 0.16, 4, ar, AT)
export(AT, "attic.glb")
print("done")
