"""
Build script for the 3D Kada character (C6 Dual-Module Pixel Companion)
Compatible with Blender 5.3.1+.

Outputs under assets/kada-3d/:
  - kada-3d.blend          (Full scene with collections, studio lighting, cameras)
  - kada-3d.glb            (Clean character-only glTF 2.0 binary with embedded textures)
  - preview-front.png      (Front orthographic-like check view)
  - preview-hero-3q.png    (Front 3/4 hero studio render)
  - preview-side-back.png  (Side-back 3/4 structural inspection render)

Run with:
  /Applications/Blender.app/Contents/MacOS/Blender --background --python assets/kada-3d/build_kada_3d.py
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector, Euler

# =============================================================================
# Configuration & SVG Coordinate Mapping
# =============================================================================
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
BLEND_PATH = os.path.join(SCRIPT_DIR, "kada-3d.blend")
GLB_PATH = os.path.join(SCRIPT_DIR, "kada-3d.glb")
PREVIEW_FRONT = os.path.join(SCRIPT_DIR, "preview-front.png")
PREVIEW_HERO = os.path.join(SCRIPT_DIR, "preview-hero-3q.png")
PREVIEW_BACK = os.path.join(SCRIPT_DIR, "preview-side-back.png")

# Scale: 1 SVG unit -> 0.018 meters (total height 96 SVG units = 1.728 m)
SCALE = 0.018
SVG_CENTER_X = 79.0     # Center of X extent [18..140]
SVG_FLOOR_Y = 126.0     # Bottom of feet maps strictly to Z = 0.0


def sx(svg_x: float) -> float:
    """Convert SVG X coordinate to Blender X (right = +X)."""
    return (svg_x - SVG_CENTER_X) * SCALE


def sz(svg_y: float) -> float:
    """Convert SVG Y coordinate (down) to Blender Z (up, floor at Z=0)."""
    return (SVG_FLOOR_Y - svg_y) * SCALE


def sy(depth_svg: float) -> float:
    """Convert depth in SVG units to Blender Y (front = -Y, back = +Y)."""
    return depth_svg * SCALE


def hex_to_srgb_tuple(hex_str: str):
    """Convert #RRGGBB hex string to (r, g, b) in [0, 1] sRGB."""
    h = hex_str.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def srgb_to_linear(c: float) -> float:
    """Standard sRGB to linear RGB conversion."""
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear_rgba(hex_str: str, alpha: float = 1.0):
    """Convert #RRGGBB hex string to Blender linear RGBA tuple."""
    r, g, b = hex_to_srgb_tuple(hex_str)
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), alpha)


# =============================================================================
# Scene Reset & Collection Helpers
# =============================================================================
def reset_scene():
    """Start from a completely clean Blender scene."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = 'METRIC'
    scene.unit_settings.scale_length = 1.0
    return scene


def make_collection(name: str, parent=None, hide: bool = False):
    """Create and link a collection."""
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    if hide:
        col.hide_viewport = True
        col.hide_render = True
        # Also hide in active view layer so it stays cleanly toggled off in Outliner
        vl_col = find_layer_collection(bpy.context.view_layer.layer_collection, col)
        if vl_col is not None:
            vl_col.hide_viewport = True
    return col


def find_layer_collection(layer_col, target_col):
    if layer_col.collection == target_col:
        return layer_col
    for child in layer_col.children:
        found = find_layer_collection(child, target_col)
        if found is not None:
            return found
    return None


def link_obj(obj, collection):
    """Link object exclusively to the specified collection."""
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    collection.objects.link(obj)


# =============================================================================
# 2D Polygon Filleting & Clean 3D Extrusion Helpers
# =============================================================================
def fillet_polygon_2d(points_xz, radius: float, segments: int = 6):
    """
    Fillet every corner of a closed 2D polygon in (x, z) coordinates.
    Returns a dense, smooth closed list of (x, z) tuples with no sharp corners.
    """
    n = len(points_xz)
    if radius <= 1e-6 or n < 3:
        return list(points_xz)

    out = []
    for i in range(n):
        p_prev = Vector(points_xz[(i - 1) % n])
        p_curr = Vector(points_xz[i])
        p_next = Vector(points_xz[(i + 1) % n])

        v1 = p_prev - p_curr
        v2 = p_next - p_curr
        len1 = v1.length
        len2 = v2.length
        if len1 < 1e-6 or len2 < 1e-6:
            out.append((p_curr.x, p_curr.y))
            continue

        u1 = v1 / len1
        u2 = v2 / len2
        dot = max(-1.0, min(1.0, u1.dot(u2)))
        # Skip collinear vertices
        if dot < -0.9995:
            continue

        angle = math.acos(dot)
        half_angle = angle * 0.5
        tan_half = math.tan(half_angle)
        if abs(tan_half) < 1e-6:
            out.append((p_curr.x, p_curr.y))
            continue

        # Clamp tangent distance so neighboring fillets never collide
        max_dist = min(len1, len2) * 0.45
        dist = min(radius / tan_half, max_dist)
        eff_r = dist * tan_half

        t1 = p_curr + u1 * dist
        t2 = p_curr + u2 * dist

        bisector = (u1 + u2)
        if bisector.length < 1e-6:
            out.append((p_curr.x, p_curr.y))
            continue
        bisector.normalize()
        center = p_curr + bisector * (eff_r / math.sin(half_angle))

        a1 = math.atan2(t1.y - center.y, t1.x - center.x)
        a2 = math.atan2(t2.y - center.y, t2.x - center.x)
        # Shortest angular sweep
        da = a2 - a1
        while da > math.pi:
            da -= 2.0 * math.pi
        while da < -math.pi:
            da += 2.0 * math.pi

        for s in range(segments + 1):
            a = a1 + da * (s / segments)
            pt = (center.x + eff_r * math.cos(a), center.y + eff_r * math.sin(a))
            if not out or (Vector(pt) - Vector(out[-1])).length > 1e-5:
                out.append(pt)

    # Remove duplicate closing point if very close to start
    if len(out) > 2 and (Vector(out[0]) - Vector(out[-1])).length < 1e-5:
        out.pop()
    return out


def ensure_ccw_2d(pts):
    """Ensure 2D polygon points are counter-clockwise (positive signed area)."""
    area = 0.0
    n = len(pts)
    for i in range(n):
        x1, z1 = pts[i]
        x2, z2 = pts[(i + 1) % n]
        area += (x1 * z2 - x2 * z1)
    if area < 0.0:
        return list(reversed(pts))
    return pts


def create_extruded_polygon(
    name: str,
    svg_points,
    y_front_svg: float,
    y_back_svg: float,
    collection,
    corner_radius_svg: float = 2.0,
    corner_segments: int = 6,
    bevel_width_svg: float = 1.35,
    bevel_segments: int = 5,
    material=None,
    uv_z_bounds_svg=None,
    smooth: bool = True,
):
    """
    Create a watertight extruded 3D mesh from an SVG 2D polygon with filleted 2D
    corners, smooth 3D edge bevels, weighted face normals, and clean vertical
    gradient UVs (V=1 at top, V=0 at bottom).
    """
    pts_xz = [(sx(x), sz(y)) for (x, y) in svg_points]
    pts_xz = ensure_ccw_2d(pts_xz)
    filleted = fillet_polygon_2d(pts_xz, corner_radius_svg * SCALE, segments=corner_segments)

    yf = sy(y_front_svg)
    yb = sy(y_back_svg)

    bm = bmesh.new()
    front_verts = [bm.verts.new((x, yf, z)) for (x, z) in filleted]
    back_verts = [bm.verts.new((x, yb, z)) for (x, z) in filleted]

    n = len(filleted)
    # Front face normal points to -Y: for CCW in (X, Z), (X, -Y, Z) needs reversed order
    # Check: v0=(0,yf,0), v1=(1,yf,0), v2=(1,yf,1):
    # (v1-v0)x(v2-v0) = (1,0,0)x(1,0,1) = (0,-1,0) -> ALREADY points -Y!
    bm.faces.new(front_verts)
    bm.faces.new(list(reversed(back_verts)))

    # Side wall quads pointing outward
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((front_verts[j], front_verts[i], back_verts[i], back_verts[j]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Assign vertical gradient UVs based on Z coordinate (V=0 bottom, V=1 top)
    if uv_z_bounds_svg is not None:
        z_top = sz(uv_z_bounds_svg[0])
        z_bot = sz(uv_z_bounds_svg[1])
    else:
        zs = [v.co.z for v in bm.verts]
        z_bot, z_top = min(zs), max(zs)
    z_span = max(z_top - z_bot, 1e-6)

    uv_layer = bm.loops.layers.uv.new("UVMap")
    for face in bm.faces:
        for loop in face.loops:
            v_coord = max(0.0, min(1.0, (loop.vert.co.z - z_bot) / z_span))
            u_coord = 0.5
            loop[uv_layer].uv = (u_coord, v_coord)

    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    link_obj(obj, collection)

    if material is not None:
        obj.data.materials.append(material)

    # Add smooth 3D edge bevel on front/back rim edges
    if bevel_width_svg > 0.0:
        bev = obj.modifiers.new(name="Bevel", type='BEVEL')
        bev.width = bevel_width_svg * SCALE
        bev.segments = bevel_segments
        bev.profile = 0.5
        bev.limit_method = 'ANGLE'
        bev.angle_limit = math.radians(40.0)
        bev.use_clamp_overlap = True
        bev.miter_outer = 'MITER_ARC'

    # Apply smooth shading + Weighted Normal so flat caps stay mirror-flat
    if smooth:
        for poly in obj.data.polygons:
            poly.use_smooth = True
        wn = obj.modifiers.new(name="WeightedNormal", type='WEIGHTED_NORMAL')
        wn.weight = 100
        wn.keep_sharp = False

    return obj


def rect_svg_points(x: float, y: float, w: float, h: float):
    """Return 4 corner points of an SVG rectangle."""
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]


def create_rounded_box(
    name: str,
    svg_x: float,
    svg_y: float,
    svg_w: float,
    svg_h: float,
    y_front_svg: float,
    y_back_svg: float,
    collection,
    rx_svg: float = 2.0,
    bevel_width_svg: float = 1.0,
    bevel_segments: int = 4,
    material=None,
    corner_segments: int = 6,
):
    """Create a rounded-corner box from SVG rect coordinates."""
    pts = rect_svg_points(svg_x, svg_y, svg_w, svg_h)
    return create_extruded_polygon(
        name=name,
        svg_points=pts,
        y_front_svg=y_front_svg,
        y_back_svg=y_back_svg,
        collection=collection,
        corner_radius_svg=rx_svg,
        corner_segments=corner_segments,
        bevel_width_svg=bevel_width_svg,
        bevel_segments=bevel_segments,
        material=material,
        uv_z_bounds_svg=(svg_y, svg_y + svg_h),
        smooth=True,
    )


# =============================================================================
# Materials & Packed Gradient Textures (glTF + Cycles + EEVEE Compatible)
# =============================================================================
def create_vertical_gradient_image(name: str, top_hex: str, bottom_hex: str, width: int = 8, height: int = 256):
    """
    Generate a packed smooth sRGB vertical gradient image.
    V = 0 (row 0) is bottom_hex, V = 1 (row height-1) is top_hex.
    Packed directly into .blend and automatically embedded in .glb exports!
    """
    img = bpy.data.images.new(name=name, width=width, height=height, alpha=False, float_buffer=False)
    img.colorspace_settings.name = 'sRGB'

    top_rgb = hex_to_srgb_tuple(top_hex)
    bot_rgb = hex_to_srgb_tuple(bottom_hex)

    pixels = [0.0] * (width * height * 4)
    for row in range(height):
        t = row / float(height - 1)
        # Smooth interpolation in sRGB space to match SVG linearGradient exactly
        r = bot_rgb[0] + (top_rgb[0] - bot_rgb[0]) * t
        g = bot_rgb[1] + (top_rgb[1] - bot_rgb[1]) * t
        b = bot_rgb[2] + (top_rgb[2] - bot_rgb[2]) * t
        row_offset = row * width * 4
        for col in range(width):
            idx = row_offset + col * 4
            pixels[idx] = r
            pixels[idx + 1] = g
            pixels[idx + 2] = b
            pixels[idx + 3] = 1.0

    img.pixels.foreach_set(pixels)
    img.pack()
    return img


def make_gradient_resin_material(
    name: str,
    top_hex: str,
    bottom_hex: str,
    roughness: float = 0.34,
    coat_weight: float = 0.14,
    coat_roughness: float = 0.22,
):
    """Satin designer-toy resin material with UV-mapped vertical gradient texture."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")

    img = create_vertical_gradient_image(name + "_Grad", top_hex, bottom_hex)
    tex_node = nt.nodes.new("ShaderNodeTexImage")
    tex_node.image = img
    tex_node.extension = 'EXTEND'
    tex_node.location = (-360, 260)

    nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = 0.36
    bsdf.inputs["Coat Weight"].default_value = coat_weight
    bsdf.inputs["Coat Roughness"].default_value = coat_roughness
    return mat


def make_solid_material(
    name: str,
    hex_color: str,
    metallic: float = 0.0,
    roughness: float = 0.4,
    specular: float = 0.5,
    coat_weight: float = 0.0,
    coat_roughness: float = 0.15,
    emission_hex: str = None,
    emission_strength: float = 0.0,
):
    """Clean Principled BSDF material compatible with Cycles, EEVEE, and glTF."""
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")

    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(hex_color)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = specular
    bsdf.inputs["Coat Weight"].default_value = coat_weight
    bsdf.inputs["Coat Roughness"].default_value = coat_roughness

    if emission_hex is not None and emission_strength > 0.0:
        bsdf.inputs["Emission Color"].default_value = hex_to_linear_rgba(emission_hex)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


# =============================================================================
# Build Kada Character Geometry
# =============================================================================
def build_kada_character():
    """Build all Kada modules, connectors, feet, eyes, and optional state collections."""
    # Materials (calibrated under AgX for rich, brand-accurate sRGB hues)
    mat_purple_main = make_gradient_resin_material(
        "Mat_Purple_Main", "#7d49cc", "#4b1f94",
        roughness=0.35, coat_weight=0.07, coat_roughness=0.26
    )
    mat_purple_back = make_gradient_resin_material(
        "Mat_Purple_Backing", "#4c208c", "#331166",
        roughness=0.40, coat_weight=0.05, coat_roughness=0.30
    )
    mat_lilac_main = make_gradient_resin_material(
        "Mat_Lilac_Main", "#e2cef8", "#b493da",
        roughness=0.35, coat_weight=0.07, coat_roughness=0.26
    )
    mat_lilac_back = make_gradient_resin_material(
        "Mat_Lilac_Backing", "#a385c7", "#8062a8",
        roughness=0.40, coat_weight=0.05, coat_roughness=0.30
    )
    mat_charcoal_body = make_solid_material(
        "Mat_Charcoal_Body", "#23252e",
        metallic=0.04, roughness=0.46, specular=0.40,
        coat_weight=0.05, coat_roughness=0.30
    )
    mat_screen_glass = make_solid_material(
        "Mat_Screen_Glass", "#1b1d26",
        metallic=0.02, roughness=0.14, specular=0.52,
        coat_weight=0.45, coat_roughness=0.08
    )
    mat_charcoal_feet = make_solid_material(
        "Mat_Charcoal_Feet", "#22242d",
        metallic=0.02, roughness=0.42, specular=0.38,
        coat_weight=0.06, coat_roughness=0.28
    )
    mat_silver_metal = make_solid_material(
        "Mat_Silver_Anodized", "#c8cbd6",
        metallic=0.78, roughness=0.26, specular=0.52,
        coat_weight=0.10, coat_roughness=0.18
    )
    mat_eyes_mint = make_solid_material(
        "Mat_Eyes_Mint", "#9ef7be",
        metallic=0.0, roughness=0.20, specular=0.4,
        emission_hex="#86f5b0", emission_strength=2.15
    )
    mat_back_hatch = make_solid_material(
        "Mat_Back_Hatch", "#1c1e26",
        metallic=0.08, roughness=0.50, specular=0.40
    )
    mat_card_white = make_solid_material(
        "Mat_Deliver_Card_White", "#ffffff",
        metallic=0.0, roughness=0.28, specular=0.45,
        coat_weight=0.12, coat_roughness=0.20
    )
    mat_card_border = make_solid_material(
        "Mat_Deliver_Card_Border", "#cfc2e8",
        metallic=0.0, roughness=0.36
    )
    mat_card_check = make_solid_material(
        "Mat_Deliver_Checkmark", "#34b888",
        metallic=0.0, roughness=0.25,
        emission_hex="#34b888", emission_strength=0.4
    )

    # Collections
    col_idle = make_collection("Kada_Idle", hide=False)
    col_working = make_collection("Kada_Working_Eyes", hide=True)
    col_deliver = make_collection("Kada_Deliver_Card", hide=True)

    # Root empty inside Kada_Idle to keep hierarchy tidy
    root = bpy.data.objects.new("Kada_Root", None)
    root.empty_display_type = 'PLAIN_AXES'
    root.empty_display_size = 0.25
    link_obj(root, col_idle)

    def parent_to_root(obj):
        obj.parent = root
        return obj

    # -------------------------------------------------------------------------
    # 1. Left Deep Purple Stepped Pixel Module + Stepped Dark Purple Backing
    # SVG: M34 30 H69 V47 H88 V62 H54 V91 H70 V107 H34 V91 H18 V48 H34 Z
    # -------------------------------------------------------------------------
    left_poly = [
        (34, 30), (69, 30), (69, 47), (88, 47), (88, 62),
        (54, 62), (54, 91), (70, 91), (70, 107), (34, 107),
        (34, 91), (18, 91), (18, 48), (34, 48),
    ]
    left_main = create_extruded_polygon(
        name="Left_Purple_Module",
        svg_points=left_poly,
        y_front_svg=-20.0,
        y_back_svg=+9.0,
        collection=col_idle,
        corner_radius_svg=2.1,
        corner_segments=6,
        bevel_width_svg=1.35,
        bevel_segments=5,
        material=mat_purple_main,
        uv_z_bounds_svg=(30.0, 107.0),
    )
    parent_to_root(left_main)

    # Stepped rear dark-purple layer (restores the signature dual-layer depth in kada-states.png)
    dx_back, dy_back = 2.2, 2.6
    left_poly_back = [(x + dx_back, y + dy_back) for (x, y) in left_poly]
    left_backing = create_extruded_polygon(
        name="Left_Purple_Backing",
        svg_points=left_poly_back,
        y_front_svg=-11.5,
        y_back_svg=+20.5,
        collection=col_idle,
        corner_radius_svg=2.1,
        corner_segments=6,
        bevel_width_svg=1.25,
        bevel_segments=4,
        material=mat_purple_back,
        uv_z_bounds_svg=(30.0 + dy_back, 107.0 + dy_back),
    )
    parent_to_root(left_backing)

    # -------------------------------------------------------------------------
    # 2. Right Lilac Stepped Pixel Module + Stepped Muted Lilac Backing
    # SVG: M103 59 H122 V76 H140 V113 H73 V97 H91 V59 Z
    # (Clean 8-vertex orthogonal silhouette without redundant collinear point)
    # -------------------------------------------------------------------------
    right_poly = [
        (91, 59), (122, 59), (122, 76), (140, 76),
        (140, 113), (73, 113), (73, 97), (91, 97),
    ]
    right_main = create_extruded_polygon(
        name="Right_Lilac_Module",
        svg_points=right_poly,
        y_front_svg=-22.5,
        y_back_svg=+7.5,
        collection=col_idle,
        corner_radius_svg=2.1,
        corner_segments=6,
        bevel_width_svg=1.35,
        bevel_segments=5,
        material=mat_lilac_main,
        uv_z_bounds_svg=(59.0, 113.0),
    )
    parent_to_root(right_main)

    right_poly_back = [(x + dx_back, y + dy_back) for (x, y) in right_poly]
    right_backing = create_extruded_polygon(
        name="Right_Lilac_Backing",
        svg_points=right_poly_back,
        y_front_svg=-13.5,
        y_back_svg=+19.0,
        collection=col_idle,
        corner_radius_svg=2.1,
        corner_segments=6,
        bevel_width_svg=1.25,
        bevel_segments=4,
        material=mat_lilac_back,
        uv_z_bounds_svg=(59.0 + dy_back, 113.0 + dy_back),
    )
    parent_to_root(right_backing)

    # -------------------------------------------------------------------------
    # 3. Core Charcoal Face Body + Glossy Screen Lens + Minimal Rear Panel
    # SVG: rect x=49 y=61 w=62 h=38 rx=5  (x=49..111, y=61..99)
    # -------------------------------------------------------------------------
    core_body = create_rounded_box(
        name="Core_Face_Body",
        svg_x=49.0, svg_y=61.0, svg_w=62.0, svg_h=38.0,
        y_front_svg=-14.5, y_back_svg=+17.5,
        collection=col_idle,
        rx_svg=4.5,
        bevel_width_svg=1.2,
        bevel_segments=4,
        material=mat_charcoal_body,
    )
    parent_to_root(core_body)

    # Glossy acrylic display lens tucked seamlessly behind purple/lilac bezels
    screen_glass = create_rounded_box(
        name="Core_Screen_Glass",
        svg_x=50.5, svg_y=61.4, svg_w=49.0, svg_h=36.8,
        y_front_svg=-15.2, y_back_svg=-14.1,
        collection=col_idle,
        rx_svg=3.2,
        bevel_width_svg=0.4,
        bevel_segments=3,
        material=mat_screen_glass,
    )
    parent_to_root(screen_glass)

    # Minimal clean industrial back plate + anodized accent on rear of core housing
    back_panel = create_rounded_box(
        name="Core_Back_Panel",
        svg_x=56.0, svg_y=67.0, svg_w=42.0, svg_h=26.0,
        y_front_svg=+16.8, y_back_svg=+18.2,
        collection=col_idle,
        rx_svg=3.0,
        bevel_width_svg=0.5,
        bevel_segments=3,
        material=mat_back_hatch,
    )
    parent_to_root(back_panel)

    back_accent = create_rounded_box(
        name="Core_Back_Accent",
        svg_x=68.0, svg_y=78.5, svg_w=18.0, svg_h=3.0,
        y_front_svg=+17.8, y_back_svg=+18.7,
        collection=col_idle,
        rx_svg=1.2,
        bevel_width_svg=0.35,
        bevel_segments=3,
        material=mat_silver_metal,
    )
    parent_to_root(back_accent)

    # -------------------------------------------------------------------------
    # 4. Mint-Green Glowing Square Eyes (Idle)
    # Positioned inside the visible face window [x=54..91, y=62..91] matching
    # kada-states.png proportions so both front & 3/4 views have zero occlusion.
    # Left eye:  x=61.5..70.5, y=72..81 (9x9)
    # Right eye: x=79.5..88.5, y=72..81 (9x9)
    # -------------------------------------------------------------------------
    eye_left_idle = create_rounded_box(
        name="Eye_Left_Idle",
        svg_x=61.5, svg_y=72.0, svg_w=9.0, svg_h=9.0,
        y_front_svg=-17.0, y_back_svg=-14.8,
        collection=col_idle,
        rx_svg=1.5,
        bevel_width_svg=0.65,
        bevel_segments=4,
        material=mat_eyes_mint,
    )
    parent_to_root(eye_left_idle)

    eye_right_idle = create_rounded_box(
        name="Eye_Right_Idle",
        svg_x=79.5, svg_y=72.0, svg_w=9.0, svg_h=9.0,
        y_front_svg=-17.0, y_back_svg=-14.8,
        collection=col_idle,
        rx_svg=1.5,
        bevel_width_svg=0.65,
        bevel_segments=4,
        material=mat_eyes_mint,
    )
    parent_to_root(eye_right_idle)

    # -------------------------------------------------------------------------
    # 5. Upper & Lower Brushed Anodized Silver Metal Connectors
    # Top:    x=77..102, y=48..63 (w=25, h=15, rx=3)
    # Bottom: x=57..85,  y=95..110 (w=28, h=15, rx=3)
    # -------------------------------------------------------------------------
    conn_top = create_rounded_box(
        name="Connector_Top",
        svg_x=77.0, svg_y=48.0, svg_w=25.0, svg_h=15.0,
        y_front_svg=-13.0, y_back_svg=+16.0,
        collection=col_idle,
        rx_svg=3.0,
        bevel_width_svg=1.1,
        bevel_segments=4,
        material=mat_silver_metal,
    )
    parent_to_root(conn_top)

    conn_bottom = create_rounded_box(
        name="Connector_Bottom",
        svg_x=57.0, svg_y=95.0, svg_w=28.0, svg_h=15.0,
        y_front_svg=-13.0, y_back_svg=+16.0,
        collection=col_idle,
        rx_svg=3.0,
        bevel_width_svg=1.1,
        bevel_segments=4,
        material=mat_silver_metal,
    )
    parent_to_root(conn_bottom)

    # -------------------------------------------------------------------------
    # 6. Two Charcoal Rounded Short Feet (Resting Strictly on Z = 0)
    # Left foot:  x=62..77,   y=112..126 (top extends up to 108 into Connector_Bottom)
    # Right foot: x=113..128, y=112..126 (top extends up to 109 into Right_Lilac_Module)
    # -------------------------------------------------------------------------
    foot_left = create_rounded_box(
        name="Foot_Left",
        svg_x=62.0, svg_y=108.0, svg_w=15.0, svg_h=18.0,
        y_front_svg=-11.5, y_back_svg=+11.5,
        collection=col_idle,
        rx_svg=2.8,
        bevel_width_svg=1.0,
        bevel_segments=4,
        material=mat_charcoal_feet,
    )
    parent_to_root(foot_left)

    foot_right = create_rounded_box(
        name="Foot_Right",
        svg_x=113.0, svg_y=109.0, svg_w=15.0, svg_h=17.0,
        y_front_svg=-11.5, y_back_svg=+11.5,
        collection=col_idle,
        rx_svg=2.8,
        bevel_width_svg=1.0,
        bevel_segments=4,
        material=mat_charcoal_feet,
    )
    parent_to_root(foot_right)

    # -------------------------------------------------------------------------
    # 7. Optional Hidden State Collections
    # 7a. Kada_Working_Eyes (Focused horizontal mint pill eyes)
    # -------------------------------------------------------------------------
    eye_left_work = create_rounded_box(
        name="Eye_Left_Working",
        svg_x=60.8, svg_y=74.6, svg_w=10.4, svg_h=3.8,
        y_front_svg=-17.0, y_back_svg=-14.8,
        collection=col_working,
        rx_svg=1.6,
        bevel_width_svg=0.55,
        bevel_segments=4,
        material=mat_eyes_mint,
    )
    parent_to_root(eye_left_work)

    eye_right_work = create_rounded_box(
        name="Eye_Right_Working",
        svg_x=78.8, svg_y=74.6, svg_w=10.4, svg_h=3.8,
        y_front_svg=-17.0, y_back_svg=-14.8,
        collection=col_working,
        rx_svg=1.6,
        bevel_width_svg=0.55,
        bevel_segments=4,
        material=mat_eyes_mint,
    )
    parent_to_root(eye_right_work)

    # 7b. Kada_Deliver_Card (White chamfered-corner card with teal checkmark)
    card_poly = [
        (124.0, 80.0), (142.5, 80.0), (147.5, 85.0),
        (147.5, 102.0), (124.0, 102.0),
    ]
    card_border_poly = [
        (123.0, 79.0), (143.0, 79.0), (148.5, 84.5),
        (148.5, 103.0), (123.0, 103.0),
    ]
    deliver_border = create_extruded_polygon(
        name="Deliver_Card_Border",
        svg_points=card_border_poly,
        y_front_svg=-25.5,
        y_back_svg=-23.3,
        collection=col_deliver,
        corner_radius_svg=2.2,
        corner_segments=5,
        bevel_width_svg=0.6,
        bevel_segments=3,
        material=mat_card_border,
    )
    parent_to_root(deliver_border)

    deliver_body = create_extruded_polygon(
        name="Deliver_Card_Body",
        svg_points=card_poly,
        y_front_svg=-26.0,
        y_back_svg=-23.8,
        collection=col_deliver,
        corner_radius_svg=1.8,
        corner_segments=5,
        bevel_width_svg=0.5,
        bevel_segments=3,
        material=mat_card_white,
    )
    parent_to_root(deliver_body)

    # Bold green checkmark polygon on front of deliver card
    check_poly = [
        (128.6, 91.2), (130.5, 89.3), (134.2, 93.0),
        (141.4, 85.6), (143.3, 87.5), (134.2, 96.8),
    ]
    deliver_check = create_extruded_polygon(
        name="Deliver_Card_Checkmark",
        svg_points=check_poly,
        y_front_svg=-26.9,
        y_back_svg=-25.7,
        collection=col_deliver,
        corner_radius_svg=0.55,
        corner_segments=4,
        bevel_width_svg=0.3,
        bevel_segments=3,
        material=mat_card_check,
    )
    parent_to_root(deliver_check)

    return col_idle, root


# =============================================================================
# Studio Cyclorama Floor, Three-Point Lighting & Cameras
# =============================================================================
def create_studio_cyclorama(collection):
    """Create a smooth curved studio floor + backdrop sweeping behind the model."""
    bm = bmesh.new()
    width = 18.0
    x_left = -width * 0.5
    x_right = width * 0.5

    # Floor flat from y=-10 to y=3.5, then smooth quarter-circle curve up to z=9
    profile_yz = [(-10.0, 0.0), (3.5, 0.0)]
    radius = 4.0
    steps = 16
    for i in range(1, steps + 1):
        ang = -math.pi * 0.5 + (math.pi * 0.5) * (i / steps)
        py = 3.5 + radius * math.cos(ang)
        pz = radius + radius * math.sin(ang)
        profile_yz.append((py, pz))
    profile_yz.append((3.5 + radius, 12.0))

    left_vs = [bm.verts.new((x_left, py, pz)) for (py, pz) in profile_yz]
    right_vs = [bm.verts.new((x_right, py, pz)) for (py, pz) in profile_yz]
    for i in range(len(profile_yz) - 1):
        bm.faces.new((left_vs[i], right_vs[i], right_vs[i + 1], left_vs[i + 1]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("Studio_Floor_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    for poly in mesh.polygons:
        poly.use_smooth = True

    obj = bpy.data.objects.new("Studio_Floor", mesh)
    link_obj(obj, collection)

    mat_floor = make_solid_material(
        "Mat_Studio_Floor", "#f5f5fa",
        metallic=0.0, roughness=0.72, specular=0.25
    )
    obj.data.materials.append(mat_floor)
    return obj


def add_area_light(name, location, target, energy, size_x, size_y, color_hex, collection):
    """Create an aimed rectangular studio softbox area light."""
    ldata = bpy.data.lights.new(name=name + "_Data", type='AREA')
    ldata.shape = 'RECTANGLE'
    ldata.size = size_x
    ldata.size_y = size_y
    ldata.energy = energy
    r, g, b, _ = hex_to_linear_rgba(color_hex)
    ldata.color = (r, g, b)

    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = Vector(location)
    direction = Vector(target) - lobj.location
    lobj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    link_obj(lobj, collection)
    return lobj


def add_camera(name, location, target, lens_mm, collection, ortho=False, ortho_scale=3.0):
    """Create an aimed camera."""
    cdata = bpy.data.cameras.new(name=name + "_Data")
    if ortho:
        cdata.type = 'ORTHO'
        cdata.ortho_scale = ortho_scale
    else:
        cdata.type = 'PERSP'
        cdata.lens = lens_mm
    cdata.clip_start = 0.05
    cdata.clip_end = 100.0

    cobj = bpy.data.objects.new(name=name, object_data=cdata)
    cobj.location = Vector(location)
    direction = Vector(target) - cobj.location
    cobj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    link_obj(cobj, collection)
    return cobj


def setup_studio(scene):
    """Create studio floor, soft three-point + back lighting, world, and 3 cameras."""
    col_studio = make_collection("Studio_Setup", hide=False)

    # Studio floor at Z = 0
    # Use a flat wide studio ground plane so 360-degree camera angles (including back view)
    # never collide with a curved wall behind the character!
    bm = bmesh.new()
    s = 22.0
    v1 = bm.verts.new((-s, -s, 0.0))
    v2 = bm.verts.new((+s, -s, 0.0))
    v3 = bm.verts.new((+s, +s, 0.0))
    v4 = bm.verts.new((-s, +s, 0.0))
    bm.faces.new((v1, v2, v3, v4))
    mesh = bpy.data.meshes.new("Studio_Floor_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    floor = bpy.data.objects.new("Studio_Floor", mesh)
    link_obj(floor, col_studio)
    mat_floor = make_solid_material(
        "Mat_Studio_Floor", "#ffffff",
        metallic=0.0, roughness=0.82, specular=0.12
    )
    floor.data.materials.append(mat_floor)

    # Clean luminous studio world environment (airy off-white backdrop + crisp metal reflections)
    world = bpy.data.worlds.new("Studio_World")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    if bg is not None:
        bg.inputs["Color"].default_value = hex_to_linear_rgba("#f8f8fc")
        bg.inputs["Strength"].default_value = 1.35

    target = (0.0, 0.0, 0.86)

    # 1. Key Softbox (Front-Left-High)
    add_area_light(
        "Light_Key",
        location=(-3.6, -4.8, 4.6),
        target=target,
        energy=520.0,
        size_x=4.0, size_y=3.6,
        color_hex="#fffdf9",
        collection=col_studio,
    )
    # 2. Fill Softbox (Front-Right-Mid)
    add_area_light(
        "Light_Fill",
        location=(4.6, -3.6, 2.6),
        target=target,
        energy=260.0,
        size_x=4.4, size_y=3.4,
        color_hex="#f5f7ff",
        collection=col_studio,
    )
    # 3. Overhead Soft Diffuser (gentle top highlights & crisp soft grounded floor shadow)
    add_area_light(
        "Light_Top",
        location=(0.0, -0.5, 5.4),
        target=target,
        energy=320.0,
        size_x=4.2, size_y=4.2,
        color_hex="#ffffff",
        collection=col_studio,
    )
    # 4. Rim / Back Softbox (sculpts top/rear bevels and lights the side-back view cleanly)
    add_area_light(
        "Light_Rim_Back",
        location=(3.0, 4.6, 3.6),
        target=target,
        energy=340.0,
        size_x=4.0, size_y=3.2,
        color_hex="#f6f3ff",
        collection=col_studio,
    )
    # 5. Subtle Rear-Left Bounce (keeps rear stepped shells crisp and luminous)
    add_area_light(
        "Light_Back_Fill",
        location=(-3.8, 4.0, 2.2),
        target=target,
        energy=220.0,
        size_x=3.8, size_y=3.0,
        color_hex="#ffffff",
        collection=col_studio,
    )

    # Cameras (generous gallery framing with clean breathing room & floor shadow)
    # Front verification camera (telephoto 100mm for crisp silhouette check)
    cam_front = add_camera(
        "Camera_Front",
        location=(0.0, -9.4, 0.85),
        target=(0.0, 0.0, 0.82),
        lens_mm=100.0,
        collection=col_studio,
    )

    # Hero 3/4 main camera (front-left slightly elevated)
    az = math.radians(-27.0)
    el = math.radians(14.5)
    dist = 7.45
    hero_loc = (
        dist * math.cos(el) * math.sin(az),
        -dist * math.cos(el) * math.cos(az),
        0.82 + dist * math.sin(el),
    )
    cam_hero = add_camera(
        "Camera_Hero_3Q",
        location=hero_loc,
        target=(0.02, 0.0, 0.80),
        lens_mm=78.0,
        collection=col_studio,
    )

    # Side-Back 3/4 structural inspection camera (rear-right elevated)
    az_b = math.radians(142.0)
    el_b = math.radians(18.0)
    dist_b = 7.75
    back_loc = (
        dist_b * math.cos(el_b) * math.sin(az_b),
        -dist_b * math.cos(el_b) * math.cos(az_b),
        0.82 + dist_b * math.sin(el_b),
    )
    cam_back = add_camera(
        "Camera_Side_Back",
        location=back_loc,
        target=(0.0, 0.0, 0.80),
        lens_mm=75.0,
        collection=col_studio,
    )

    scene.camera = cam_hero
    return col_studio, cam_front, cam_hero, cam_back


# =============================================================================
# Render Configuration (Cycles with Metal GPU fallback to CPU)
# =============================================================================
def configure_render(scene, width=1280, height=960, samples=96):
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.015
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transparent_max_bounces = 4

    # Enable Apple Metal GPU if available, else CPU
    prefs = bpy.context.preferences.addons.get('cycles')
    use_gpu = False
    if prefs is not None:
        cp = prefs.preferences
        try:
            cp.refresh_devices()
            for dev in cp.devices:
                if dev.type == 'METAL':
                    cp.compute_device_type = 'METAL'
                    dev.use = True
                    use_gpu = True
        except Exception:
            use_gpu = False
    scene.cycles.device = 'GPU' if use_gpu else 'CPU'

    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.film_transparent = False

    # Clean, faithful studio color management
    scene.view_settings.view_transform = 'AgX'
    try:
        scene.view_settings.look = 'AgX - Punchy'
    except Exception:
        scene.view_settings.look = 'None'
    scene.view_settings.exposure = 0.25
    scene.view_settings.gamma = 1.0


def configure_viewport_for_gui(scene):
    """Set 3D Viewport to Material Preview looking through the active Hero camera."""
    for window in bpy.context.window_manager.windows:
        for area in window.screen.areas:
            if area.type == 'VIEW_3D':
                for space in area.spaces:
                    if space.type == 'VIEW_3D':
                        space.shading.type = 'MATERIAL'
                        space.shading.use_scene_lights = True
                        space.shading.use_scene_world = True
                        if space.region_3d is not None:
                            space.region_3d.view_perspective = 'CAMERA'


# =============================================================================
# Export .glb (Character Only) & Save .blend & Render Previews
# =============================================================================
def export_character_glb(col_idle, filepath: str):
    """Export only the visible character meshes in Kada_Idle to standard glTF (.glb)."""
    bpy.ops.object.select_all(action='DESELECT')
    for obj in col_idle.objects:
        obj.select_set(True)

    bpy.ops.export_scene.gltf(
        filepath=filepath,
        export_format='GLB',
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_materials='EXPORT',
        export_image_format='AUTO',
    )
    bpy.ops.object.select_all(action='DESELECT')


def render_view(scene, camera_obj, filepath: str):
    scene.camera = camera_obj
    scene.render.filepath = filepath
    bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(SCRIPT_DIR, exist_ok=True)
    scene = reset_scene()

    col_idle, _root = build_kada_character()
    _col_studio, cam_front, cam_hero, cam_back = setup_studio(scene)
    configure_render(scene, width=1280, height=960, samples=96)

    # Export clean character-only GLB
    export_character_glb(col_idle, GLB_PATH)

    # Render all 3 inspection views
    render_view(scene, cam_front, PREVIEW_FRONT)
    render_view(scene, cam_hero, PREVIEW_HERO)
    render_view(scene, cam_back, PREVIEW_BACK)

    # Set active camera to hero 3/4 and save .blend cleanly once (no .blend1 clutter)
    scene.camera = cam_hero
    configure_viewport_for_gui(scene)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)

    print("SUCCESS: Built Kada 3D assets:")
    print("  BLEND:", BLEND_PATH)
    print("  GLB:  ", GLB_PATH)
    print("  FRONT:", PREVIEW_FRONT)
    print("  HERO: ", PREVIEW_HERO)
    print("  BACK: ", PREVIEW_BACK)


if __name__ == "__main__":
    main()
