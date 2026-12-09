"""Blender models for the "In this town v2" reels (Dec 9 2026). Same helpers and look as build_assets.py
(bevelled, rounded, named materials), new pieces:
  M_Ranch       wide single-story ranch house with attached garage; roof in child group "RoofGroup"
  M_Craftsman   two-story craftsman, front gable, deep porch with tapered columns; roof in "RoofGroup"
  M_Barn        red gambrel barn
  M_Room        interior shell: floor, two walls, window, baseboards; ceiling split into "Ceiling_0..5" panels (collapse)
  M_Couch M_TV M_TVStand M_Desk M_Laptop M_Bed M_Nightstand M_DiningTable M_Chair M_Turkey M_XmasTree
  M_Trampoline M_CameraTripod M_Drop M_Veil M_Bouquet M_Report M_Bucket2 M_Lamp M_Rug M_Frame M_Wreath
Run:  python3 blender/build_town2.py web/assets   -> web/assets/town2.glb
Screens use materials "Screen" / "LaptopScreen" so three.js can put a canvas texture on them.
"""
import sys, os, math
import bpy, bmesh
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, "build_assets.py")).read()
exec(src[: src.index("# ------------------------------------------------------------------ character")])   # helpers + shared materials

T = collection("town2")
SH = lambda n, h, r=0.7, **k: mat(n, hexrgb(h), r, **k)
WOODD = SH("WoodDark", "6b4a2b", 0.8); WOODL = SH("WoodLight", "c99a5f", 0.7); FAB = SH("Fabric", "7a8a9a", 0.95)
FAB2 = SH("Fabric2", "c44a3a", 0.95); SHEET = SH("Sheet", "f4f1ea", 0.9); DUVET = SH("Duvet", "3f6aa8", 0.95)
BLACK = SH("Black", "18181b", 0.35); SCREEN = mat("Screen", (0.02, 0.02, 0.03), 0.2, emit=(0.2, 0.2, 0.25))
LSCREEN = mat("LaptopScreen", (0.02, 0.02, 0.03), 0.2, emit=(0.2, 0.2, 0.25))
SILVER = mat("Silver", hexrgb("c9ccd2"), 0.3, 0.8); WALLP = SH("Wall", "d8cbb3", 0.95); FLOORW = SH("Floor", "8a6240", 0.8)
CEIL = SH("Ceiling", "efe9df", 0.95); TURKEY = SH("Turkey", "b8722e", 0.5); PLATE = SH("Plate", "f7f7f2", 0.3)
PINE = SH("Pine", "2f5a3a", 0.9); STAR = mat("Star", hexrgb("ffd84a"), 0.3, emit=hexrgb("ffb020"))
ORN = [mat(f"Orn{i}", hexrgb(c), 0.2, 0.4) for i, c in enumerate(["d63a3a", "3a7bd6", "e8c23a"])]
MATB = SH("TrampMat", "1d1d22", 0.8); PAD = SH("TrampPad", "2f7fd6", 0.6); NET = SH("Net", "222222", 0.7)
BARNR = SH("BarnRed", "9c2f24", 0.9); STONE = SH("Stone", "8a8278", 0.95); WATER = mat("Water", hexrgb("5ab0ff"), 0.05, emit=hexrgb("123a66"))
VEIL = SH("Veil", "fbfbfb", 0.6); PAPER = SH("Paper", "ffffff", 0.9); FLOWER = SH("Flower", "f2a7c0", 0.7)
GARAGE = SH("GarageDoor", "e9e6de", 0.6); RUG = SH("Rug", "8a3a3a", 1.0); LAMPSH = mat("LampShade", hexrgb("f3e3c0"), 0.9, emit=hexrgb("f0c070"))

def root(name): return empty(name, (0, 0, 0), coll=T)

def roof_gable(parent, W, D, WH, pitch_deg=30, ov=0.6, axis="x", roofm=ROOF, roofb=ROOFB, cx=0, cy=0):
    """gable roof with modelled shingle courses inside child empty RoofGroup; ridge along `axis`."""
    g = empty("RoofGroup", (cx, cy, 0), parent, T)
    P = math.radians(pitch_deg)
    if axis == "x": L, span = W, D
    else: L, span = D, W
    run = span / 2 + ov; rise = run * math.tan(P); slope = run / math.cos(P); RID = WH + rise
    rows = max(6, int(slope / 0.36))
    for sgn in (-1, 1):
        for i in range(rows):
            t = (i + 0.5) / rows; o = sgn * run * t; z = RID - rise * t + 0.12
            if axis == "x": loc, size, rot = (cx, cy + o, z), (L + 2 * ov, slope / rows + 0.07, 0.1), (sgn * -P, 0, 0)
            else: loc, size, rot = (cx + o, cy, z), (slope / rows + 0.07, L + 2 * ov, 0.1), (0, sgn * P, 0)
            cube("Course", size, loc, roofm if i % 2 == 0 else roofb, 0.03, 2, g, T, rot=rot)
        # deck under the courses
        if axis == "x": cube("Deck", (L + 2 * ov, slope, 0.16), (cx, cy + sgn * run / 2, WH + rise / 2), ROOF2, 0.02, 1, g, T, rot=(sgn * -P, 0, 0))
        else: cube("Deck", (slope, L + 2 * ov, 0.16), (cx + sgn * run / 2, cy, WH + rise / 2), ROOF2, 0.02, 1, g, T, rot=(0, sgn * P, 0))
    if axis == "x": cube("RidgeCap", (L + 2 * ov + 0.1, 0.5, 0.22), (cx, cy, RID + 0.14), ROOF2, 0.08, 3, g, T)
    else: cube("RidgeCap", (0.5, L + 2 * ov + 0.1, 0.22), (cx, cy, RID + 0.14), ROOF2, 0.08, 3, g, T)
    return g, run, rise, RID

def gable_tri(parent, name, x, y, w_span, rise, base_z, m, axis="x", thick=0.2):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0)); o = bpy.context.active_object; o.name = name
    me = o.data; me.clear_geometry()
    h = w_span / 2
    if axis == "x":   # triangle in YZ plane at x
        v = [(x - thick / 2, y - h, base_z), (x - thick / 2, y + h, base_z), (x - thick / 2, y, base_z + rise), (x + thick / 2, y - h, base_z), (x + thick / 2, y + h, base_z), (x + thick / 2, y, base_z + rise)]
    else:             # triangle in XZ plane at y
        v = [(x - h, y - thick / 2, base_z), (x + h, y - thick / 2, base_z), (x, y - thick / 2, base_z + rise), (x - h, y + thick / 2, base_z), (x + h, y + thick / 2, base_z), (x, y + thick / 2, base_z + rise)]
    me.from_pydata(v, [], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); me.update()
    return finish(o, 0, 0, m, parent, T)

def window(parent, x, y, z, w=1.6, h=1.5, shutters=False, face=-1):
    cube("WinFrame", (w + 0.3, 0.2, h + 0.3), (x, y + face * 0.05, z), TRIM, 0.05, 2, parent, T)
    cube("WindowGlass", (w, 0.2, h), (x, y + face * 0.09, z), GLASS, 0.02, 1, parent, T)
    cube("Mullion", (0.08, 0.1, h), (x, y + face * 0.17, z), TRIM, 0.02, 1, parent, T)
    cube("Muntin", (w, 0.1, 0.08), (x, y + face * 0.17, z), TRIM, 0.02, 1, parent, T)
    cube("Sill", (w + 0.5, 0.4, 0.14), (x, y + face * 0.2, z - h / 2 - 0.15), TRIM, 0.04, 2, parent, T)
    if shutters:
        for sx in (-1, 1): cube("Shutter", (0.42, 0.1, h + 0.3), (x + sx * (w / 2 + 0.38), y + face * 0.08, z), DOOR, 0.04, 2, parent, T)

def door(parent, x, y, face=-1):
    cube("DoorFrame", (1.6, 0.2, 2.75), (x, y + face * 0.05, 1.5), TRIM, 0.05, 2, parent, T)
    cube("Door", (1.3, 0.2, 2.5), (x, y + face * 0.1, 1.42), DOOR, 0.05, 3, parent, T)
    for z in (1.0, 1.9): cube("DoorPanel", (0.9, 0.06, 0.7), (x, y + face * 0.22, z), DOOR, 0.04, 2, parent, T)
    sphere("DoorKnob", 0.09, (x + 0.48, y + face * 0.26, 1.35), METAL, parent, T)

# ------------------------------------------------------------------ ranch: 15 wide, 8 deep, low walls, attached garage on the right
R = root("M_Ranch"); W, D, WH = 15.0, 8.0, 3.6
cube("Walls", (W, D, WH), (0, 0, WH / 2), SIDING, 0.03, 2, R, T)
cube("Foundation", (W + 0.1, D + 0.1, 0.3), (0, 0, 0.15), CONCRETE, 0.04, 2, R, T)
for x in (-W / 2, W / 2):
    for y in (-D / 2, D / 2): cube("CornerBoard", (0.24, 0.24, WH), (x, y, WH / 2), TRIM, 0.04, 2, R, T)
cube("BandBoard", (W + 0.2, D + 0.2, 0.26), (0, 0, WH), TRIM, 0.05, 2, R, T)
rg, run, rise, RID = roof_gable(R, W, D, WH, 26, 0.7, "x")
for x in (-W / 2, W / 2): gable_tri(R, "Gable", x, 0, D, rise * (D / 2) / run, WH, SIDING, "x")
eave = RID - rise
cube("Fascia", (W + 1.4, 0.12, 0.3), (0, -run - 0.02, eave - 0.05), TRIM, 0.03, 2, rg, T)
cube("Gutter", (W + 1.4, 0.32, 0.26), (0, -run - 0.2, eave - 0.18), TRIM, 0.08, 3, rg, T)
cube("Downspout", (0.22, 0.22, eave - 0.3), (-W / 2 - 0.3, -run - 0.2, (eave - 0.3) / 2), TRIM, 0.06, 3, R, T)
door(R, -2.2, -D / 2)
window(R, -5.6, -D / 2, 2.0, 2.0, 1.4, True); window(R, 0.9, -D / 2, 2.0, 1.6, 1.4, True)
cube("GarageDoor", (4.4, 0.16, 2.8), (4.9, -D / 2 - 0.06, 1.4), GARAGE, 0.04, 2, R, T)
for z in (0.55, 1.25, 1.95, 2.6): cube("GarageGroove", (4.4, 0.05, 0.05), (4.9, -D / 2 - 0.15, z), TRIM, 0.0, 1, R, T)
cube("Porch", (3.0, 1.5, 0.3), (-2.2, -D / 2 - 0.75, 0.15), CONCRETE, 0.05, 2, R, T)
cube("Drive", (4.8, 10, 0.06), (4.9, -D / 2 - 5, 0.03), CONCRETE, 0.02, 1, R, T)
cube("Chimney", (0.9, 0.9, 2.4), (-4.2, 1.4, RID - 0.6), BRICK, 0.05, 2, R, T)
empty("EaveLine", (0, -run - 0.35, eave - 0.32), R, T)
print("ranch ridge", RID, "eave", eave, "run", run)

# ------------------------------------------------------------------ craftsman: 2 story, front gable (ridge along Y), deep porch
C2 = root("M_Craftsman"); W, D, WH = 10.0, 9.0, 6.6
cube("Walls", (W, D, WH), (0, 0, WH / 2), SIDING, 0.03, 2, C2, T)
cube("Foundation", (W + 0.1, D + 0.1, 0.6), (0, 0, 0.3), STONE, 0.04, 2, C2, T)
cube("FloorBand", (W + 0.2, D + 0.2, 0.3), (0, 0, 3.4), TRIM, 0.05, 2, C2, T)
for x in (-W / 2, W / 2):
    for y in (-D / 2, D / 2): cube("CornerBoard", (0.28, 0.28, WH), (x, y, WH / 2), TRIM, 0.04, 2, C2, T)
rg2, run2, rise2, RID2 = roof_gable(C2, W, D, WH, 40, 0.8, "y")
gable_tri(C2, "Gable", 0, -D / 2, W, rise2 * (W / 2) / run2, WH, SIDING, "y")
gable_tri(C2, "Gable", 0, D / 2, W, rise2 * (W / 2) / run2, WH, SIDING, "y")
for k in range(5): cube("Bracket", (0.16, 0.6, 0.16), (-3.6 + k * 1.8, -D / 2 - 0.4, WH + 0.1), TRIM, 0.03, 2, C2, T)
window(C2, 0, -D / 2, WH + 1.6, 1.4, 1.0)                    # attic window in the gable
window(C2, -2.6, -D / 2, 5.0, 1.6, 1.6); window(C2, 2.6, -D / 2, 5.0, 1.6, 1.6)
window(C2, -2.8, -D / 2, 1.9, 2.0, 1.6); door(C2, 2.0, -D / 2)
# porch: floor, tapered columns on stone piers, low hip roof
cube("PorchFloor", (W + 0.4, 3.2, 0.5), (0, -D / 2 - 1.6, 0.25), WOODD, 0.04, 2, C2, T)
for x in (-W / 2 + 0.2, -1.6, 1.6 + 1.6, W / 2 - 0.2):
    cube("Pier", (0.8, 0.8, 1.2), (x, -D / 2 - 3.0, 1.1), STONE, 0.05, 2, C2, T)
    cyl("Column", 0.35, 1.9, (x, -D / 2 - 3.0, 2.65), TRIM, 4, 0.02, C2, T, rot=(0, 0, math.pi / 4), r2=0.24)
cube("PorchBeam", (W + 0.6, 0.5, 0.4), (0, -D / 2 - 3.0, 3.7), TRIM, 0.05, 2, C2, T)
cube("PorchRoof", (W + 1.0, 3.8, 0.2), (0, -D / 2 - 1.7, 4.15), ROOF, 0.04, 2, C2, T, rot=(-0.28, 0, 0))
cube("Step", (2.2, 0.8, 0.25), (2.0, -D / 2 - 3.6, 0.12), WOODD, 0.04, 2, C2, T)
eave2 = RID2 - rise2
cube("Gutter", (0.32, D + 1.6, 0.26), (-run2 - 0.2, 0, eave2 - 0.18), TRIM, 0.08, 3, rg2, T)
cube("Gutter", (0.32, D + 1.6, 0.26), (run2 + 0.2, 0, eave2 - 0.18), TRIM, 0.08, 3, rg2, T)
cube("Chimney", (1.0, 1.0, 3.2), (3.4, 2.0, RID2 - 1.0), BRICK, 0.05, 2, C2, T)
print("craftsman ridge", RID2, "eave", eave2, "run", run2)

# ------------------------------------------------------------------ barn (gambrel)
B = root("M_Barn")
cube("BarnWalls", (10, 12, 5.0), (0, 0, 2.5), BARNR, 0.04, 2, B, T)
for a, w, z, th in ((-1, 3.4, 6.2, 0.95), (1, 3.4, 6.2, -0.95)):
    cube("BarnRoofLow", (w, 12.6, 0.2), (a * 3.9, 0, z - 0.4), ROOF2, 0.03, 2, B, T, rot=(0, th, 0))
for a in (-1, 1): cube("BarnRoofHigh", (3.6, 12.6, 0.2), (a * 1.55, 0, 7.75), ROOF2, 0.03, 2, B, T, rot=(0, a * 0.42, 0))
bpy.ops.mesh.primitive_plane_add(size=1); gf = bpy.context.active_object; gf.name = "BarnGable"; me = gf.data; me.clear_geometry()
for yy in (-6.02, 6.02):
    pass
v = [(-5, -6.02, 5), (5, -6.02, 5), (4.4, -6.02, 6.9), (0, -6.02, 8.3), (-4.4, -6.02, 6.9)]
me.from_pydata(v, [], [(0, 1, 2, 3, 4)]); me.update(); finish(gf, 0, 0, BARNR, B, T)
cube("BarnDoor", (3.6, 0.12, 3.8), (0, -6.06, 1.9), TRIM, 0.03, 2, B, T)
for s in (-1, 1): cube("BarnX", (0.25, 0.1, 5.0), (0, -6.14, 1.9), TRIM, 0.02, 1, B, T, rot=(0, s * 0.76, 0))
cube("HayDoor", (1.6, 0.12, 1.4), (0, -6.06, 6.0), TRIM, 0.03, 2, B, T)

# ------------------------------------------------------------------ interior shell (12 wide, 9 deep, 5.2 tall); ceiling in 6 panels
RM = root("M_Room")
cube("Floor", (12, 9, 0.2), (0, 0, -0.1), FLOORW, 0.02, 1, RM, T)
for k in range(12): cube("FloorBoard", (0.03, 9, 0.02), (-5.5 + k, 0, 0.005), WOODD, 0.0, 1, RM, T)
cube("BackWall", (12, 0.3, 5.2), (0, 4.5, 2.6), WALLP, 0.02, 1, RM, T)
cube("SideWall", (0.3, 9, 5.2), (-6, 0, 2.6), WALLP, 0.02, 1, RM, T)
cube("Baseboard", (12, 0.1, 0.3), (0, 4.3, 0.15), TRIM, 0.02, 1, RM, T)
cube("Baseboard", (0.1, 9, 0.3), (-5.8, 0, 0.15), TRIM, 0.02, 1, RM, T)
cube("Crown", (12, 0.2, 0.2), (0, 4.28, 5.05), TRIM, 0.02, 1, RM, T)
cube("RoomWinFrame", (2.6, 0.2, 2.0), (3.2, 4.32, 2.8), TRIM, 0.04, 2, RM, T)
cube("RoomWinGlass", (2.2, 0.2, 1.6), (3.2, 4.28, 2.8), GLASS, 0.02, 1, RM, T)
for x in (1.6, 4.8): cube("Curtain", (0.7, 0.12, 2.6), (x, 4.15, 2.6), FAB2, 0.06, 2, RM, T)
for i in range(6):
    cx = -4 + (i % 3) * 4; cy = -2.25 + (i // 3) * 4.5
    pnl = empty(f"Ceiling_{i}", (cx, cy, 5.2), RM, T)
    cube("CeilPanel", (4.0, 4.5, 0.25), (cx, cy, 5.2), CEIL, 0.02, 1, pnl, T)
    cube("CeilJoist", (0.25, 4.5, 0.35), (cx - 1.9, cy, 5.45), RAFTER, 0.02, 1, pnl, T)

# ------------------------------------------------------------------ furniture + props (origins on the floor)
o = root("M_Couch")
cube("CouchBase", (5.0, 2.0, 0.9), (0, 0, 0.75), FAB, 0.18, 4, o, T)
cube("CouchBack", (5.0, 0.6, 1.5), (0, 0.75, 1.5), FAB, 0.22, 4, o, T)
for x in (-2.6, 2.6): cube("CouchArm", (0.5, 2.0, 1.4), (x, 0, 1.0), FAB, 0.2, 4, o, T)
for x in (-1.2, 1.2): cube("Cushion", (2.3, 1.7, 0.35), (x, -0.1, 1.35), FAB, 0.15, 4, o, T)
for x in (-2.2, 2.2):
    for y in (-0.8, 0.8): cube("CouchLeg", (0.2, 0.2, 0.3), (x, y, 0.15), WOODD, 0.04, 2, o, T)
o = root("M_TV")
cube("TVFrame", (3.6, 0.14, 2.1), (0, 0, 1.05), BLACK, 0.04, 2, o, T)
cube("TVScreen", (3.4, 0.06, 1.9), (0, -0.06, 1.05), SCREEN, 0.0, 1, o, T)
o = root("M_TVStand")
cube("StandBody", (4.4, 1.2, 1.2), (0, 0, 0.6), WOODD, 0.06, 2, o, T)
for x in (-1.1, 1.1): cube("StandDoor", (2.0, 0.06, 0.9), (x, -0.62, 0.6), WOODL, 0.03, 2, o, T)
o = root("M_Desk")
cube("DeskTop", (3.4, 1.6, 0.14), (0, 0, 1.75), WOODL, 0.04, 2, o, T)
for x in (-1.55, 1.55):
    for y in (-0.65, 0.65): cube("DeskLeg", (0.14, 0.14, 1.7), (x, y, 0.85), WOODD, 0.03, 2, o, T)
o = root("M_Laptop")
cube("LapBase", (1.2, 0.8, 0.06), (0, 0, 0.03), SILVER, 0.02, 2, o, T)
lid = empty("LapLid", (0, 0.38, 0.06), o, T)
cube("LapLidShell", (1.2, 0.05, 0.8), (0, 0.4, 0.46), SILVER, 0.02, 2, lid, T)
cube("LapScreen", (1.1, 0.02, 0.7), (0, 0.37, 0.46), LSCREEN, 0.0, 1, lid, T)
o = root("M_Bed")
cube("BedFrame", (4.0, 5.6, 0.7), (0, 0, 0.45), WOODD, 0.08, 3, o, T)
cube("Headboard", (4.2, 0.3, 2.2), (0, 2.8, 1.2), WOODD, 0.1, 3, o, T)
cube("Mattress", (3.8, 5.2, 0.5), (0, 0, 1.0), SHEET, 0.12, 3, o, T)
cube("BedDuvet", (3.95, 3.6, 0.3), (0, -0.85, 1.32), DUVET, 0.14, 4, o, T)
for x in (-0.95, 0.95): cube("Pillow", (1.6, 0.9, 0.35), (x, 2.0, 1.38), SHEET, 0.16, 4, o, T)
o = root("M_Nightstand")
cube("NSBody", (1.1, 1.0, 1.2), (0, 0, 0.6), WOODL, 0.05, 2, o, T)
cyl("LampBase", 0.18, 0.7, (0, 0, 1.55), METAL, 16, 0.02, o, T)
cyl("LampShade", 0.45, 0.6, (0, 0, 2.1), LAMPSH, 24, 0.02, o, T, r2=0.3)
o = root("M_DiningTable")
cube("TableTop", (5.4, 2.8, 0.16), (0, 0, 1.6), WOODL, 0.05, 2, o, T)
for x in (-2.4, 2.4):
    for y in (-1.1, 1.1): cube("TableLeg", (0.18, 0.18, 1.55), (x, y, 0.78), WOODD, 0.03, 2, o, T)
cube("Runner", (4.6, 0.8, 0.02), (0, 0, 1.69), FAB2, 0.0, 1, o, T)
o = root("M_Chair")
cube("Seat", (1.1, 1.1, 0.12), (0, 0, 1.0), WOODD, 0.04, 2, o, T)
cube("ChairBack", (1.1, 0.12, 1.3), (0, 0.5, 1.7), WOODD, 0.04, 2, o, T)
for x in (-0.45, 0.45):
    for y in (-0.45, 0.45): cube("ChairLeg", (0.1, 0.1, 1.0), (x, y, 0.5), WOODD, 0.02, 2, o, T)
o = root("M_Turkey")
cyl("Platter", 0.9, 0.06, (0, 0, 0.03), PLATE, 32, 0.02, o, T)
sphere("TurkeyBody", 0.55, (0, 0, 0.42), TURKEY, o, T, scale=(1.25, 1.0, 0.75))
for s in (-1, 1):
    sphere("Drum", 0.2, (s * 0.45, -0.45, 0.4), TURKEY, o, T, scale=(1, 1.6, 1))
    sphere("DrumTip", 0.08, (s * 0.5, -0.78, 0.42), PLATE, o, T)
o = root("M_XmasTree")
cube("TreePot", (0.9, 0.9, 0.7), (0, 0, 0.35), FAB2, 0.08, 2, o, T)
for i, (r, z) in enumerate(((1.7, 1.6), (1.35, 2.6), (0.95, 3.5), (0.55, 4.2))):
    cyl("TreeTier", r, 1.3, (0, 0, z), PINE, 20, 0.03, o, T, r2=0.05)
sphere("TreeStar", 0.22, (0, 0, 4.95), STAR, o, T)
import random; random.seed(4)
for k in range(18):
    a = random.random() * 6.28; z = 1.4 + random.random() * 2.6; r = (1.7 - (z - 1.0) * 0.42) * 0.82
    sphere("Ornament", 0.12, (math.cos(a) * r, math.sin(a) * r, z), ORN[k % 3], o, T)
o = root("M_Trampoline")
torus("TrampRing", 2.6, 0.12, (0, 0, 1.4), PAD, o, T)
cyl("TrampMat", 2.4, 0.04, (0, 0, 1.38), MATB, 48, 0.0, o, T)
for k in range(6):
    a = k * math.pi / 3
    cyl("TrampLeg", 0.07, 1.4, (math.cos(a) * 2.6, math.sin(a) * 2.6, 0.7), METAL, 12, 0.0, o, T)
    cyl("NetPole", 0.05, 2.4, (math.cos(a) * 2.7, math.sin(a) * 2.7, 2.6), PAD, 12, 0.0, o, T)
o = root("M_CameraTripod")
for k in range(3):
    a = k * 2.09; cyl("TripodLeg", 0.04, 2.6, (math.cos(a) * 0.35, math.sin(a) * 0.35, 1.25), BLACK, 8, 0.0, o, T, rot=(math.sin(a) * 0.25, -math.cos(a) * 0.25, 0))
cube("CamBody", (0.7, 0.5, 0.5), (0, 0, 2.75), BLACK, 0.06, 3, o, T)
cyl("CamLens", 0.2, 0.5, (0, -0.45, 2.72), BLACK, 24, 0.03, o, T, rot=(math.pi / 2, 0, 0))
cube("CamFlash", (0.3, 0.2, 0.15), (0, 0, 3.08), SILVER, 0.03, 2, o, T)
o = root("M_Drop")
sphere("DropBody", 0.5, (0, 0, 0.5), WATER, o, T)
cyl("DropTip", 0.36, 0.6, (0, 0, 1.05), WATER, 24, 0.0, o, T, r2=0.0)
o = root("M_Veil")                                 # attaches at HatSocket
cube("VeilBand", (1.5, 1.5, 0.12), (0, 0, -0.05), PAPER, 0.05, 3, o, T)
cube("VeilBack", (1.6, 0.16, 2.6), (0, 0.78, -1.3), VEIL, 0.06, 3, o, T)
o = root("M_Bouquet")
cyl("Stems", 0.1, 0.6, (0, 0, 0.3), LEAF, 12, 0.02, o, T)
for k in range(5): sphere("Bloom", 0.16, (math.cos(k * 1.26) * 0.15, math.sin(k * 1.26) * 0.15, 0.68), FLOWER, o, T)
o = root("M_Report")
cube("Clipboard", (0.9, 0.06, 1.2), (0, 0, 0.6), WOODL, 0.03, 2, o, T)
cube("ClipPaper", (0.8, 0.02, 1.0), (0, -0.04, 0.56), PAPER, 0.0, 1, o, T)
cube("Clip", (0.4, 0.08, 0.12), (0, -0.05, 1.15), METAL, 0.02, 2, o, T)
o = root("M_Rug")
cube("RugBody", (5.0, 3.4, 0.04), (0, 0, 0.02), RUG, 0.02, 1, o, T)
o = root("M_Frame")
cube("FrameBody", (1.4, 0.08, 1.0), (0, 0, 0.5), WOODD, 0.03, 2, o, T)
cube("FrameArt", (1.2, 0.02, 0.8), (0, -0.05, 0.5), DUVET, 0.0, 1, o, T)
o = root("M_Wreath")
torus("WreathRing", 0.5, 0.16, (0, 0, 0), PINE, o, T, rot=(math.pi / 2, 0, 0))
sphere("Bow", 0.14, (0, -0.15, -0.5), ORN[0], o, T)

# ------------------------------------------------------------------ merge meshes per (model group, material) so three.js draws fast
def bake(group):
    """apply modifiers, then join every direct-child mesh of `group` that shares a material."""
    kids = [c for c in group.children if c.type == "MESH"]
    bymat = {}
    for c in kids:
        bpy.ops.object.select_all(action="DESELECT"); c.select_set(True); bpy.context.view_layer.objects.active = c
        bpy.ops.object.convert(target="MESH")
        bymat.setdefault(c.data.materials[0].name if c.data.materials else "", []).append(c)
    for m, objs in bymat.items():
        if len(objs) < 2: continue
        bpy.ops.object.select_all(action="DESELECT")
        for c in objs: c.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
        objs[0].name = f"{group.name}_{m}"
    for c in [c for c in group.children if c.type == "EMPTY"]: bake(c)
for r in [o for o in T.objects if o.parent is None]: bake(r)
export(T, "town2.glb")
