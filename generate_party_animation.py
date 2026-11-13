import math
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw
import imageio_ffmpeg

def create_socrates_symposium_video():
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    output_mp4 = os.path.abspath("public/party_sitting.mp4")
    
    width, height = 1280, 720
    fps = 24
    total_frames = 120 # 5 second seamless loop

    cmd = [
        ffmpeg_exe,
        "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{width}x{height}",
        "-pix_fmt", "rgba",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-preset", "faster",
        "-crf", "22",
        output_mp4
    ]
    
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    # Load Socrates bust avatar if available to composite
    socrates_img = None
    try:
        socrates_path = "public/socrates/socrates_avatar.png"
        if os.path.exists(socrates_path):
            socrates_img = Image.open(socrates_path).convert("RGBA").resize((130, 160))
    except Exception as e:
        print("Notice on bust:", e)

    # Precompute stars in Athenian sky
    np.random.seed(101)
    stars = []
    for _ in range(80):
        stars.append((np.random.randint(40, width - 40), np.random.randint(20, 320), np.random.uniform(1, 3.5)))

    # Golden laurel embers
    embers = []
    for _ in range(30):
        embers.append({
            'x': np.random.uniform(100, width - 100),
            'base_y': np.random.uniform(200, height - 100),
            'size': np.random.uniform(2, 6),
            'speed': np.random.uniform(0.6, 2.0)
        })

    print(f"Rendering Socrates Symposium {total_frames} frames to {output_mp4}...")

    for frame_idx in range(total_frames):
        theta = (2 * math.pi * frame_idx) / total_frames
        sin_t = math.sin(theta)
        cos_t = math.cos(theta)
        sin_2t = math.sin(2 * theta)

        img = Image.new("RGBA", (width, height), (10, 8, 24, 255))
        draw = ImageDraw.Draw(img)

        # 1. Athenian Deep Night Sky
        for y in range(0, 380):
            ratio = y / 380
            r = int(12 + 18 * ratio)
            g = int(10 + 20 * ratio)
            b = int(35 + 45 * ratio)
            draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

        # Stars
        for sx, sy, s_size in stars:
            s_alpha = int(160 + 80 * math.sin(theta + sx * 0.1))
            draw.ellipse([sx, sy, sx + s_size, sy + s_size], fill=(255, 245, 200, s_alpha))

        # Glowing Greek Full Moon
        draw.ellipse([1000, 50, 1120, 170], fill=(255, 250, 220, 240), outline=(255, 215, 0, 100), width=4)

        # 2. Acropolis / Parthenon Colonnade in Background
        # Distant Parthenon Hill
        draw.ellipse([150, 220, 750, 480], fill=(22, 16, 42, 255))
        draw.rectangle([250, 180, 650, 220], fill=(30, 22, 56, 255))
        for col_x in range(270, 640, 38):
            draw.rectangle([col_x, 195, col_x + 12, 260], fill=(45, 36, 78, 255))

        # 3. Classical Grecian Agora Columns (Framing Left & Right)
        for col_base in [80, 1160]:
            # Marble column base
            draw.rounded_rectangle([col_base - 35, 120, col_base + 35, 680], radius=8, fill=(35, 30, 65, 255), outline=(218, 165, 32, 160), width=3)
            # Fluting grooves
            for gx in range(col_base - 22, col_base + 25, 14):
                draw.line([(gx, 140), (gx, 660)], fill=(50, 42, 85, 200), width=3)
            # Capital scroll
            draw.ellipse([col_base - 45, 100, col_base + 45, 145], fill=(45, 38, 78, 255), outline=(255, 215, 0, 200), width=3)

        # 4. Marble Symposium Floor with Golden Meander Line
        floor_y = 480
        for y in range(floor_y, height):
            ratio = (y - floor_y) / (height - floor_y)
            r = int(22 + 20 * ratio)
            g = int(18 + 15 * ratio)
            b = int(42 + 30 * ratio)
            draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

        # Golden Greek Key base line
        draw.line([(0, floor_y), (width, floor_y)], fill=(218, 165, 32, 220), width=4)

        # 5. Central Marble Pedestal with SOCRATES Statue / Bust
        ped_x1, ped_y1, ped_x2, ped_y2 = 580, 220, 700, 420
        draw.rectangle([ped_x1, ped_y1, ped_x2, ped_y2], fill=(42, 34, 75, 255), outline=(255, 215, 0, 220), width=3)
        draw.text((ped_x1 + 14, ped_y1 + 100), "SOCRATES", fill=(255, 215, 0, 230))
        draw.text((ped_x1 + 16, ped_y1 + 130), "KNOW THYSELF", fill=(200, 200, 255, 190))

        # Composite Socrates Bust with Golden Aura
        aura_rad = 75 + 6 * sin_t
        draw.ellipse([640 - aura_rad, 210 - aura_rad, 640 + aura_rad, 210 + aura_rad], fill=(255, 215, 0, 35), outline=(255, 215, 0, 120), width=2)
        if socrates_img:
            img.paste(socrates_img, (575, 120), socrates_img)
        else:
            # Fallback drawing of philosopher bust with beard
            draw.ellipse([610, 130, 670, 210], fill=(220, 210, 200, 255))
            draw.ellipse([605, 170, 675, 230], fill=(190, 180, 170, 255))

        # Laurel Wreath around Socrates Pedestal
        draw.arc([560, 200, 720, 310], 0, 180, fill=(255, 215, 0, 240), width=4)

        # 6. Symposium Kline Couches with Philosophers Sitting & Playing
        # Left Kline Couch
        draw.rounded_rectangle([190, 450, 560, 560], radius=22, fill=(50, 35, 95, 255), outline=(218, 165, 32, 200), width=3)
        # Right Kline Couch
        draw.rounded_rectangle([720, 450, 1090, 560], radius=22, fill=(50, 35, 95, 255), outline=(218, 165, 32, 200), width=3)

        # --- PHILOSOPHER 1 (Left Couch - Inquiring with Scroll / Card) ---
        p1_bob = 4 * sin_t
        p1_arm = 10 * sin_2t
        draw.rounded_rectangle([270, 390 + p1_bob, 370, 510 + p1_bob], radius=18, fill=(180, 140, 60, 255)) # Grecian Gold Chiton
        draw.ellipse([295, 330 + p1_bob, 345, 380 + p1_bob], fill=(245, 200, 165, 255)) # Head
        draw.chord([290, 320 + p1_bob, 350, 355 + p1_bob], 180, 360, fill=(70, 45, 30, 255)) # Hair
        # Arm gesturing with Socratic Truth card
        card_x = 370 + p1_arm * 0.4
        card_y = 370 + p1_bob - p1_arm * 0.3
        draw.line([(345, 420 + p1_bob), (card_x, card_y + 10)], fill=(180, 140, 60, 255), width=10)
        draw.rounded_rectangle([card_x, card_y, card_x + 28, card_y + 42], radius=4, fill=(218, 165, 32, 255), outline=(255, 255, 255, 240), width=2)
        draw.text((card_x + 6, card_y + 12), "TRUTH", fill=(10, 10, 20, 255))
        draw.rounded_rectangle([280, 510 + p1_bob, 360, 580], radius=12, fill=(35, 25, 55, 255))

        # --- PHILOSOPHER 2 (Left Couch - Listening & Laughing) ---
        p2_bob = 5 * math.sin(theta + 1.2)
        draw.rounded_rectangle([410, 400 + p2_bob, 500, 520 + p2_bob], radius=18, fill=(140, 45, 90, 255)) # Tyrian Purple Toga
        draw.ellipse([430, 340 + p2_bob, 480, 390 + p2_bob], fill=(250, 210, 175, 255))
        draw.chord([425, 330 + p2_bob, 485, 365 + p2_bob], 160, 380, fill=(40, 25, 20, 255))
        # Raised hand in agreement
        draw.line([(480, 425 + p2_bob), (510, 370 + p2_bob)], fill=(140, 45, 90, 255), width=9)
        draw.ellipse([505, 360 + p2_bob, 520, 375 + p2_bob], fill=(250, 210, 175, 255))

        # --- PHILOSOPHER 3 (Right Couch - Debating with Dare Scroll) ---
        p3_bob = 4 * math.sin(theta + 2.4)
        draw.rounded_rectangle([780, 395 + p3_bob, 880, 515 + p3_bob], radius=18, fill=(30, 110, 130, 255)) # Aegean Teal Robe
        draw.ellipse([805, 335 + p3_bob, 855, 385 + p3_bob], fill=(240, 195, 155, 255))
        draw.chord([800, 325 + p3_bob, 860, 360 + p3_bob], 180, 360, fill=(60, 40, 30, 255))
        # Holding Socratic Dare chalice/scroll
        chal_x, chal_y = 890, 380 + p3_bob
        draw.line([(860, 420 + p3_bob), (chal_x, chal_y + 10)], fill=(30, 110, 130, 255), width=10)
        draw.polygon([(chal_x - 8, chal_y - 10), (chal_x + 8, chal_y - 10), (chal_x + 5, chal_y + 12), (chal_x - 5, chal_y + 12)], fill=(255, 215, 0, 255))

        # --- PHILOSOPHER 4 (Right Couch - Reclining on Cushion) ---
        p4_bob = 3 * sin_2t
        draw.rounded_rectangle([920, 420 + p4_bob, 1010, 530 + p4_bob], radius=18, fill=(85, 45, 120, 255))
        draw.ellipse([940, 360 + p4_bob, 990, 410 + p4_bob], fill=(245, 205, 170, 255))
        draw.chord([935, 350 + p4_bob, 995, 385 + p4_bob], 160, 370, fill=(25, 20, 25, 255))

        # 7. Foreground Low Symposium Table with Golden Chalices & Truthverse Wheel
        tab_x1, tab_y1, tab_x2, tab_y2 = 420, 540, 860, 650
        draw.rounded_rectangle([tab_x1, tab_y1, tab_x2, tab_y2], radius=18, fill=(35, 28, 62, 230), outline=(255, 215, 0, 230), width=3)
        # Table legs
        draw.line([(tab_x1 + 30, tab_y2), (tab_x1 + 15, height - 15)], fill=(65, 50, 95, 255), width=5)
        draw.line([(tab_x2 - 30, tab_y2), (tab_x2 - 15, height - 15)], fill=(65, 50, 95, 255), width=5)

        # Center Socratic Wheel on Table
        wheel_cx, wheel_cy = 640, 585
        wheel_rot = theta * 3
        draw.ellipse([wheel_cx - 30, wheel_cy - 18, wheel_cx + 30, wheel_cy + 18], fill=(50, 38, 85, 255), outline=(255, 215, 0, 255), width=2)
        wx_tip = wheel_cx + 22 * math.cos(wheel_rot)
        wy_tip = wheel_cy + 12 * math.sin(wheel_rot)
        draw.line([(wheel_cx, wheel_cy), (wx_tip, wy_tip)], fill=(255, 0, 128, 255), width=3)

        # Floating Socratic Dialectic Card
        card_float_y = 490 + 8 * sin_t
        draw.rounded_rectangle([620, card_float_y, 660, card_float_y + 55], radius=6, fill=(218, 165, 32, 220), outline=(255, 255, 255, 240), width=2)
        draw.text((626, card_float_y + 18), "DIALECTIC", fill=(10, 10, 25, 255))

        # Golden laurel embers floating up
        for em in embers:
            curr_y = (em['base_y'] - (frame_idx * em['speed'] * 2)) % (height - 100) + 50
            curr_x = em['x'] + 10 * math.sin(theta + em['x'] * 0.05)
            draw.ellipse([curr_x, curr_y, curr_x + em['size'], curr_y + em['size']], fill=(255, 215, 0, 180))

        proc.stdin.write(img.tobytes())

    proc.stdin.close()
    proc.wait()
    print("Socrates Symposium Video encoding complete!")
    print(f"Generated {output_mp4} - File size: {os.path.getsize(output_mp4)} bytes")

if __name__ == "__main__":
    create_socrates_symposium_video()
