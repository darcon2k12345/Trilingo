#!/usr/bin/env python3
"""Generate crisp multi-DPI Android launcher icons for Trilingo."""
import os
from PIL import Image, ImageDraw

RES_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "android",
    "app",
    "src",
    "main",
    "res",
)

DENSITIES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}


def render_icon(size: int, circular: bool) -> Image.Image:
    # Supersample 4x for crisp anti-aliased edges
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    pad = int(s * 0.06)
    bg_box = [pad, pad, s - pad, s - pad]

    # Vibrant Duolingo-inspired emerald badge
    if circular:
        draw.ellipse(bg_box, fill=(34, 197, 94, 255))
        inner_pad = int(s * 0.11)
        draw.ellipse(
            [inner_pad, inner_pad, s - inner_pad, s - inner_pad],
            fill=(74, 222, 128, 255),
        )
    else:
        radius = int(s * 0.24)
        draw.rounded_rectangle(bg_box, radius=radius, fill=(22, 163, 74, 255))
        draw.rounded_rectangle(
            [pad, pad, s - pad, s - int(s * 0.12)],
            radius=radius,
            fill=(34, 197, 94, 255),
        )

    # Friendly Trilingo mascot owl face
    cx, cy = s // 2, int(s * 0.50)

    # Ear tufts
    draw.polygon(
        [
            (int(s * 0.24), int(s * 0.34)),
            (int(s * 0.32), int(s * 0.18)),
            (int(s * 0.42), int(s * 0.30)),
        ],
        fill=(21, 128, 61, 255),
    )
    draw.polygon(
        [
            (int(s * 0.76), int(s * 0.34)),
            (int(s * 0.68), int(s * 0.18)),
            (int(s * 0.58), int(s * 0.30)),
        ],
        fill=(21, 128, 61, 255),
    )

    # White eyes
    eye_r = int(s * 0.14)
    left_eye_x = int(s * 0.36)
    right_eye_x = int(s * 0.64)
    eye_y = int(s * 0.47)
    for ex in (left_eye_x, right_eye_x):
        draw.ellipse(
            [ex - eye_r, eye_y - eye_r, ex + eye_r, eye_y + eye_r],
            fill=(255, 255, 255, 255),
        )
        pupil_r = int(s * 0.068)
        draw.ellipse(
            [ex - pupil_r, eye_y - pupil_r, ex + pupil_r, eye_y + pupil_r],
            fill=(15, 23, 42, 255),
        )
        glint_r = int(s * 0.025)
        draw.ellipse(
            [
                ex - pupil_r // 2 - glint_r,
                eye_y - pupil_r // 2 - glint_r,
                ex - pupil_r // 2 + glint_r,
                eye_y - pupil_r // 2 + glint_r,
            ],
            fill=(255, 255, 255, 255),
        )

    # Golden beak
    draw.polygon(
        [
            (cx - int(s * 0.075), int(s * 0.58)),
            (cx + int(s * 0.075), int(s * 0.58)),
            (cx, int(s * 0.71)),
        ],
        fill=(250, 204, 21, 255),
    )

    # Subtle 4-color language dots across bottom chin
    dots = [
        (239, 68, 68, 255),   # Spanish / Chinese red
        (56, 189, 248, 255),  # Sky blue
        (250, 204, 21, 255),  # Gold
        (255, 255, 255, 255), # White
    ]
    dot_r = int(s * 0.026)
    dot_y = int(s * 0.79)
    start_x = int(s * 0.36)
    step = int(s * 0.093)
    for idx, color in enumerate(dots):
        dx = start_x + idx * step
        draw.ellipse([dx - dot_r, dot_y - dot_r, dx + dot_r, dot_y + dot_r], fill=color)

    return img.resize((size, size), Image.Resampling.LANCZOS)


def main():
    for folder, size in DENSITIES.items():
        out_dir = os.path.join(RES_DIR, folder)
        os.makedirs(out_dir, exist_ok=True)
        render_icon(size, circular=False).save(os.path.join(out_dir, "ic_launcher.png"))
        render_icon(size, circular=True).save(os.path.join(out_dir, "ic_launcher_round.png"))
    print("Generated Android launcher icons in", RES_DIR)


if __name__ == "__main__":
    main()
