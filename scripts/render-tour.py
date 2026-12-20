"""Render the home picture and the "Explore Residences" fly-in.

Usage: python scripts/render-tour.py <ffmpeg.exe>

The home page shows the top of a tall picture of the tower (scripts/tour-building.jpg) and pans down it on
scroll. The fly-in starts on that top view and flies to the top floor, where every window is the same shut sliding
door with the same room behind. The doors open as the camera arrives; it goes in through one, and from there plays
scripts/old-tour/1-enter.mp4, so its last frame still matches public/images/360/living.jpg.
Frames are read one after another: seeking in the old video returns the wrong frames.
"""
import math
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
VIDEOS = ROOT / 'public' / 'videos'

W, H, FPS = 2688, 1536, 48
ZOOM = 1.5             # picture width / first frame width; HeroSection.tsx uses the same number
DOOR = 104             # old video frame where the glass doors fill the screen
# The top floor in the tall picture: each window's left edge and width, the one the camera enters, and where
# the glass rail in front of them starts.
WINDOWS = ((2427, 193), (2679, 169), (2906, 172), (3136, 200))
PIER = 2620, 59        # the first stretch of brick between two windows
WIN_X, WIN_Y, WIN_W, WIN_H = 2906, 1144, 172, 98
RAIL_Y = 1204
FRAMES = 288           # the whole flight, one continuous movement
OPEN_FROM, OPEN_TO = 2.15, 3.0   # distance flown (log of the zoom) while the doors slide open
# The opening between the two fixed panels in the door frame, and the frames' colour there.
GAP_LEFT, GAP_RIGHT, GAP_TOP, GAP_BOTTOM = 891, 1747, 204, 1381

tall = cv2.imread(str(ROOT / 'scripts' / 'tour-building.jpg'))
# The rail in front of the entered window is clean; the others have planting and upscaling junk on them.
RAIL = tall[RAIL_Y:WIN_Y + WIN_H, WIN_X:WIN_X + WIN_W].astype(np.float32)
# Between the windows: brick all the way down, with the same glass rail in front.
low = WIN_Y + WIN_H + 1
brick = tall[RAIL_Y - 30:RAIL_Y, PIER[0]:PIER[0] + PIER[1]]
brick = np.vstack([brick, brick[::-1], brick])[:low - RAIL_Y]
pane = cv2.resize(RAIL, (PIER[1], brick.shape[0]))
for left_edge in (2620, 2848, 3078):
    glazed = brick * 0.6 + pane * 0.4
    glazed[:2] = np.minimum(pane[:2] * 1.3 + 20, 255)    # the rail's top edge
    tall[RAIL_Y:low, left_edge:left_edge + PIER[1]] = glazed.astype(np.uint8)
TH, TW = tall.shape[:2]


# The part of the tall picture the cloud layer covers; HeroSection.tsx uses the same numbers.
CLOUD_TOP, CLOUD_BOTTOM = 1640, 2620


def add_clouds(picture, centre, depth):
    """A band of evening cloud drifting round the middle of the tower."""
    height, width = picture.shape[:2]
    rng = np.random.default_rng(11)
    noise = np.zeros((height, width), np.float32)
    # Billows of several sizes, drawn small and stretched sideways.
    for cell, weight in ((420, 1.0), (190, 0.55), (85, 0.3), (36, 0.16), (16, 0.07)):
        grid = rng.random((height // cell + 3, width // int(cell * 2.6) + 3)).astype(np.float32) - 0.5
        noise += cv2.resize(grid, (width, height), interpolation=cv2.INTER_CUBIC) * weight
    x = np.linspace(-1, 1, width, dtype=np.float32)
    y = np.arange(height, dtype=np.float32)[:, None]
    wave = 70 * np.sin(x * 4.2 + 0.7) + 40 * np.sin(x * 9.0)
    band = np.exp(-((y - centre - wave) / depth) ** 2)
    cover = np.clip((band + noise * 1.15 - 0.34) * 1.5, 0, 1) * np.clip(band * 2.2, 0, 1)
    cover *= 0.62 + 0.3 * np.clip(np.abs(x) * 5, 0, 1)     # thinner across the tower's face
    cover = cv2.GaussianBlur(cover, (0, 0), 7)[..., None]
    # Lit from the sunset below, cooler on top.
    top = np.clip((y - centre + depth) / (2 * depth), 0, 1)[..., None]
    colour = np.array([196, 170, 160], np.float32) * (1 - top) + np.array([165, 180, 222], np.float32) * top
    colour = colour + noise[..., None] * 34
    # The home page draws the cloud itself, so it can drift: save it on its own.
    strip = np.dstack([np.clip(colour * np.ones_like(picture, np.float32), 0, 255), cover * 255])[CLOUD_TOP:CLOUD_BOTTOM]
    strip = cv2.resize(strip.astype(np.uint8), (width // 2, (CLOUD_BOTTOM - CLOUD_TOP) // 2), interpolation=cv2.INTER_AREA)
    cv2.imwrite(str(ROOT / 'public' / 'images' / 'tower-cloud.webp'), strip, [cv2.IMWRITE_WEBP_QUALITY, 82])
    return np.clip(picture * (1 - cover) + colour * cover, 0, 255).astype(np.uint8)




def add_sun(picture, cx, cy, radius):
    """A high golden sun in the upper-right sky, clear of the navbar and title."""
    reach = min(radius * 9, cy, cx, picture.shape[1] - cx, picture.shape[0] - cy)    # where the glow has faded out
    sky = picture[cy - reach:cy + reach, cx - reach:cx + reach].astype(np.float32)
    yy, xx = np.mgrid[-reach:reach, -reach:reach].astype(np.float32)
    far = np.hypot(xx, yy) / radius
    edge = np.clip(1 - far * radius / reach, 0, 1)[..., None]
    glow = (0.55 * np.exp(-((far - 1).clip(0) / 0.9) ** 2) + 0.3 * np.exp(-far / 2.6))[..., None] * edge
    sky = 255 - (255 - sky) * (1 - glow * np.array([0.42, 0.78, 1.0], np.float32))   # light adds to light
    disc = np.clip((1 - far) * radius / 3 + 0.5, 0, 1)[..., None]
    face = np.array([205, 240, 255], np.float32) - np.clip(far, 0, 1)[..., None] ** 3 * np.array([60, 30, 0], np.float32)
    picture[cy - reach:cy + reach, cx - reach:cx + reach] = np.clip(sky * (1 - disc) + face * disc, 0, 255).astype(np.uint8)


add_sun(tall, 4400, 420, 80)
clear = tall.copy()                          # the home picture, without the cloud
tall = add_clouds(tall, 2130, 210)           # the video has it where the page first shows it
half = cv2.resize(tall, (TW // 2, TH // 2), interpolation=cv2.INTER_AREA)
# The first frame is the top middle of the tall picture.
view_w = TW / ZOOM
view_x, view_y = (TW - view_w) / 2, 0.0
scale = W / view_w

cap = cv2.VideoCapture(str(ROOT / 'scripts' / 'old-tour' / '1-enter.mp4'))
for _ in range(DOOR + 1):
    ok, door = cap.read()
    assert ok

# The window in first-frame pixels.
px, py, pw = (WIN_X - view_x) * scale, (WIN_Y - view_y) * scale, WIN_W * scale
ph = pw * H / W
total = math.log(W / pw)     # distance to the doors

# How far the old video flies from the door frame on, frame by frame (measured: the change in scale).
def scale_step(a, b):
    orb = cv2.ORB_create(2000)
    (ka, da), (kb, db) = (orb.detectAndCompute(cv2.cvtColor(cv2.resize(f, (W // 2, H // 2)), cv2.COLOR_BGR2GRAY), None)
                          for f in (a, b))
    pairs = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
    m, _ = cv2.estimateAffinePartial2D(np.float32([ka[p.queryIdx].pt for p in pairs]),
                                       np.float32([kb[p.trainIdx].pt for p in pairs]), ransacReprojThreshold=2)
    return max(math.log(math.hypot(m[0, 0], m[0, 1])), 0)


footage = [door]
while True:
    ok, frame = cap.read()
    if not ok:
        break
    footage.append(frame)
inside = np.concatenate([[0], np.cumsum([scale_step(a, b) for a, b in zip(footage, footage[1:])])])

# One speed curve for the whole flight: gather speed, then a long soft landing. No stops, no jumps.
t = np.linspace(0, 1, FRAMES)
gone = 6 * t ** 2 - 8 * t ** 3 + 3 * t ** 4        # integral of 12 t (1 - t)^2
travel = gone * (total + inside[-1])
DIM = 0.9                             # the room while small, so it sits in the evening light


def feathered(width, height, feather):
    ramp = lambda n: np.clip((np.minimum(np.arange(n), np.arange(n)[::-1]) + 0.5) / max(feather * n, 0.5), 0, 1)
    return np.outer(ramp(height), ramp(width)).astype(np.float32)


def doors(opened):
    """The door frame with two sliding leaves across the opening: 0 is shut, 1 is the old video's frame."""
    if opened >= 1:
        return door
    gap, leaf = GAP_RIGHT - GAP_LEFT, (GAP_RIGHT - GAP_LEFT) // 2
    frame_colour = np.median(door[500:1200, GAP_LEFT - 30:GAP_LEFT - 8].reshape(-1, 3), axis=0)
    out = door.copy()
    height = GAP_BOTTOM - GAP_TOP
    rise = np.linspace(0, 1, height, dtype=np.float32)[:, None, None]
    # What a pane reflects: the evening sky high up, little near the floor.
    sky = np.array([158, 138, 128], np.float32) * (1 - rise) + np.array([120, 122, 128], np.float32) * rise
    mirror = 0.34 - 0.20 * rise
    for side in (0, 1):
        x = GAP_LEFT + side * leaf + round((1 if side else -1) * opened * leaf)
        a, b = max(x, GAP_LEFT), min(x + leaf, GAP_RIGHT)
        if b <= a:
            continue
        # The glass moves, the room behind it does not.
        behind = door[GAP_TOP:GAP_BOTTOM, a:b].astype(np.float32)
        u = np.arange(a, b, dtype=np.float32) - x
        d = (u[None, :] + np.arange(height, dtype=np.float32)[:, None] * 0.45 - leaf * 0.9) / 70
        pane = behind * (1 - mirror) * 0.93 + sky * mirror + (np.exp(-d * d) * 16)[..., None]
        # Stiles at both edges, rails at top and bottom, and the bar level with the fixed panels.
        frame = (u < 36) | (u >= leaf - 36)
        frame = np.repeat(frame[None, :], height, 0)
        frame[:34] = True
        frame[-46:] = True
        frame[370 - GAP_TOP:398 - GAP_TOP] = True
        pane[frame] = frame_colour
        edge = leaf - 34 if side == 0 else 30          # beside the meeting edge
        inner = (u >= edge) & (u < edge + 4)
        pane[:, inner] = frame_colour * 1.5            # light catching the stile
        grip = (u >= (leaf - 24 if side == 0 else 14)) & (u < (leaf - 14 if side == 0 else 24))
        pane[760 - GAP_TOP:920 - GAP_TOP, grip] = (150, 160, 172)
        out[GAP_TOP:GAP_BOTTOM, a:b] = np.clip(pane, 0, 255).astype(np.uint8)
    return out


def place(out, shot, x, y, width, height, feather, light):
    """Lay a door frame over the rectangle (x, y, width, height) of a picture."""
    small = cv2.resize(shot, (max(round(width), 2), max(round(height), 2)), interpolation=cv2.INTER_AREA)
    sh, sw = small.shape[:2]
    m = np.float32([[width / sw, 0, x], [0, height / sh, y]])
    size = (out.shape[1], out.shape[0])
    tile = cv2.warpAffine(small.astype(np.float32) * light, m, size, flags=cv2.INTER_LINEAR)
    alpha = cv2.warpAffine(feathered(sw, sh, feather), m, size, flags=cv2.INTER_LINEAR)[..., None]
    return np.clip(out * (1 - alpha) + tile * alpha, 0, 255).astype(np.uint8)


def rail(out, x, y, width, height, strength):
    """Put the glass rail in front of a window."""
    if strength <= 0 or width < 2:
        return out
    m = np.float32([[width / RAIL.shape[1], 0, x], [0, height / RAIL.shape[0], y]])
    size = (out.shape[1], out.shape[0])
    glass = cv2.warpAffine(RAIL, m, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    mask = cv2.warpAffine(np.ones(RAIL.shape[:2], np.float32), m, size, flags=cv2.INTER_LINEAR)
    mask = cv2.GaussianBlur(mask, (0, 0), 1.2)[..., None] * strength
    return np.clip(out * (1 - mask) + glass * mask, 0, 255).astype(np.uint8)


def doorways(picture, shot, to_screen, feather, light, rail_strength):
    """Lay the doors over every top-floor window. to_screen maps a rectangle of the tall picture."""
    for win_x, win_w in WINDOWS:
        x, y, width, height = to_screen(win_x, WIN_Y, win_w, WIN_H)
        if x >= picture.shape[1] or x + width <= 0 or y >= picture.shape[0] or y + height <= 0:
            continue
        picture = place(picture, shot, x, y, width, height, feather, light)
        rail_top = (RAIL_Y - WIN_Y) / WIN_H
        picture = rail(picture, x, y + height * rail_top, width, height * (1 - rail_top), rail_strength)
    return picture


def smooth(x):
    x = min(max(x, 0), 1)
    return x * x * (3 - 2 * x)


def approach(distance, speed):
    u = distance / total
    z = math.exp(distance)
    opened = smooth((distance - OPEN_FROM) / (OPEN_TO - OPEN_FROM))
    # Zoom about the one point that lands the window exactly on the screen.
    left = px / (1 - pw / W) * (1 - 1 / z)
    top = py / (1 - ph / H) * (1 - 1 / z)
    source, s = (half, scale * z * 2) if scale * z < 0.8 else (tall, scale * z)
    shrink = tall.shape[1] / source.shape[1]
    m = np.float32([[s, 0, -view_x / shrink * s - left * z], [0, s, -view_y / shrink * s - top * z]])
    behind = cv2.warpAffine(source, m, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    if speed > 0.004:
        # The wall streaks a little as it rushes past, as it would on a real lens.
        total_blur = behind.astype(np.float32)
        for k in (-0.5, -0.25, 0.25, 0.5):
            grow = math.exp(k * speed)
            g = np.float32([[grow, 0, (1 - grow) * W / 2], [0, grow, (1 - grow) * H / 2]])
            total_blur += cv2.warpAffine(behind, g, (W, H), borderMode=cv2.BORDER_REPLICATE)
        behind = (total_blur / 5).astype(np.uint8)

    def to_screen(x, y, width, height):
        return (((x - view_x) * scale - left) * z, ((y - view_y) * scale - top) * z,
                width * scale * z, height * scale * z)

    return doorways(behind, doors(opened), to_screen, 0.03 * (1 - u), DIM + (1 - DIM) * smooth(u),
                    0.45 * (1 - smooth(u * 1.6)))


# The home picture: the tower with those doors shut.
picture = doorways(clear, doors(0), lambda x, y, width, height: (x, y, width, height), 0.03, DIM, 0.45)
cv2.imwrite(str(ROOT / 'public' / 'images' / 'tower.webp'), picture, [cv2.IMWRITE_WEBP_QUALITY, 86])

encoder = subprocess.Popen(
    [sys.argv[1], '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24',
     '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
     '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
     '-c:v', 'libx264', '-preset', 'slow', '-crf', '20',
     '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
     '-movflags', '+faststart', str(VIDEOS / '11-enter.mp4')],
    stdin=subprocess.PIPE)

def flight(i):
    distance = travel[i]
    if distance < total:
        return approach(distance, travel[i] - travel[i - 1] if i else 0)
    # Indoors: the old video, at the distance we have reached, zoomed by the remainder between its frames.
    d = distance - total
    j = min(int(np.searchsorted(inside, d + 1e-9, side='right')) - 1, len(footage) - 1)
    grow = math.exp(max(d - inside[j], 0))
    if grow < 1.0005:
        return footage[j]
    g = np.float32([[grow, 0, (1 - grow) * W / 2], [0, grow, (1 - grow) * H / 2]])
    return cv2.warpAffine(footage[j], g, (W, H), flags=cv2.INTER_CUBIC)


first = flight(0)
cv2.imwrite(str(VIDEOS / '11-enter-first.jpg'), first, [cv2.IMWRITE_JPEG_QUALITY, 92])
encoder.stdin.write(first.tobytes())
for i in range(1, FRAMES - 1):
    encoder.stdin.write(flight(i).tobytes())
encoder.stdin.write(footage[-1].tobytes())   # the room view takes over from exactly this
count = FRAMES
encoder.stdin.close()
assert encoder.wait() == 0
print('frames', count)
