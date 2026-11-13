import math
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import imageio_ffmpeg

def create_party_sitting_video():
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    output_mp4 = os.path.abspath("public/party_sitting.mp4")
    
    width, height = 1280, 720
    fps = 24
    total_frames = 120 # 5 second seamless loop

    # Start ffmpeg process to stream raw frames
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

    # Precompute skyline buildings
    np.random.seed(42)
    buildings = []
    num_buildings = 18
    for i in range(num_buildings):
        bw = np.random.randint(50, 110)
        bh = np.random.randint(180, 360)
        bx = int(i * (width / (num_buildings - 2)) - 30)
        buildings.append((bx, bw, bh))

    # Precompute floating dust motes
    motes = []
    for _ in range(35):
        motes.append({
            'x': np.random.uniform(100, width - 100),
            'base_y': np.random.uniform(200, height - 100),
            'size': np.random.uniform(2, 5),
            'speed': np.random.uniform(0.5, 1.8),
            'color': (np.random.choice([0, 255]), np.random.choice([200, 100]), 255)
        })

    print(f"Rendering {total_frames} frames to {output_mp4}...")

    for frame_idx in range(total_frames):
        theta = (2 * math.pi * frame_idx) / total_frames
        sin_t = math.sin(theta)
        cos_t = math.cos(theta)
        sin_2t = math.sin(2 * theta)

        img = Image.new("RGBA", (width, height), (9, 6, 18, 255))
        draw = ImageDraw.Draw(img)

        # 1. Panoramic window view of Cyberpunk skyline
        win_x1, win_y1, win_x2, win_y2 = 280, 40, 1000, 350
        # Window backdrop sky gradient
        for y in range(win_y1, win_y2):
            ratio = (y - win_y1) / (win_y2 - win_y1)
            r = int(15 + 25 * ratio)
            g = int(8 + 15 * ratio)
            b = int(35 + 40 * ratio)
            draw.line([(win_x1, y), (win_x2, y)], fill=(r, g, b, 255))

        # Distant buildings
        for bx, bw, bh in buildings:
            by = win_y2 - bh
            draw.rectangle([bx, by, bx + bw, win_y2], fill=(16, 11, 32, 255))
            # Window lights
            for wx in range(bx + 6, bx + bw - 6, 14):
                for wy in range(by + 8, win_y2 - 8, 20):
                    if (wx * 7 + wy * 13) % 5 > 1:
                        glow_val = int(180 + 75 * math.sin(theta + wx))
                        draw.rectangle([wx, wy, wx + 6, wy + 8], fill=(glow_val, int(glow_val * 0.8), 255, 200))

        # Window Frame
        draw.rectangle([win_x1, win_y1, win_x2, win_y2], outline=(45, 30, 75, 255), width=8)
        draw.line([(640, win_y1), (640, win_y2)], fill=(45, 30, 75, 255), width=6)

        # 2. Room Walls & Floor
        # Ambient floor gradient with neon purple reflection
        floor_y = 480
        for y in range(floor_y, height):
            ratio = (y - floor_y) / (height - floor_y)
            r = int(18 + 15 * ratio)
            g = int(12 + 10 * ratio)
            b = int(32 + 25 * ratio)
            draw.line([(0, y), (width, y)], fill=(r, g, b, 255))

        # Neon baseboard glow line
        glow_cyan = int(210 + 45 * sin_t)
        draw.line([(0, floor_y), (width, floor_y)], fill=(0, glow_cyan, 255, 180), width=3)

        # Neon Wall Signs (Truthverse logo & Truth or Dare neon sign)
        # Left wall Truthverse sign
        neon_alpha = int(220 + 35 * sin_2t)
        draw.rounded_rectangle([60, 100, 240, 220], radius=16, fill=(16, 10, 30, 240), outline=(255, 0, 128, neon_alpha), width=3)
        draw.text((80, 130), "TRUTH", fill=(255, 50, 150, neon_alpha))
        draw.text((120, 155), "OR", fill=(200, 200, 255, neon_alpha))
        draw.text((85, 180), "DARE", fill=(0, 240, 255, neon_alpha))

        # Right wall neon gaming poster
        draw.rounded_rectangle([1040, 90, 1220, 250], radius=16, fill=(18, 12, 35, 240), outline=(0, 245, 212, neon_alpha), width=3)
        draw.text((1065, 120), "PARTY", fill=(0, 245, 212, neon_alpha))
        draw.text((1060, 160), "NIGHT", fill=(255, 100, 200, neon_alpha))
        draw.text((1070, 200), "HOT SEAT", fill=(255, 215, 0, neon_alpha))

        # 3. Velvet Sectional Couch (People sitting on it)
        # Couch backrest
        couch_back_pts = [(240, 380), (1040, 380), (1060, 480), (220, 480)]
        draw.polygon(couch_back_pts, fill=(35, 20, 65, 255))
        # Couch cushions & underglow
        draw.rounded_rectangle([210, 460, 1070, 550], radius=24, fill=(45, 26, 85, 255), outline=(138, 43, 226, 200), width=3)
        # Couch underglow line
        draw.line([(220, 554), (1060, 554)], fill=(255, 0, 128, 160), width=4)

        # 4. Animated People Sitting & Playing
        # --- PERSON 1 (Left on Couch, gesturing with card) ---
        p1_bob = 4 * sin_t
        p1_arm = 12 * sin_2t
        # Torso & Cyan Hoodie
        draw.rounded_rectangle([320, 390 + p1_bob, 420, 510 + p1_bob], radius=20, fill=(0, 180, 216, 255))
        # Head & Backward Cap
        draw.ellipse([345, 325 + p1_bob, 395, 375 + p1_bob], fill=(245, 195, 160, 255))
        draw.chord([340, 315 + p1_bob, 400, 350 + p1_bob], 180, 360, fill=(20, 20, 30, 255)) # cap
        # Left arm holding glowing card
        card_x = 425 + p1_arm * 0.4
        card_y = 370 + p1_bob - p1_arm * 0.3
        draw.line([(400, 420 + p1_bob), (card_x, card_y + 15)], fill=(0, 180, 216, 255), width=12)
        # The glowing card in hand
        draw.rounded_rectangle([card_x, card_y, card_x + 30, card_y + 44], radius=4, fill=(255, 0, 128, 255), outline=(255, 255, 255, 220), width=2)
        draw.text((card_x + 4, card_y + 12), "?", fill=(255, 255, 255, 255))
        # Legs sitting on couch
        draw.rounded_rectangle([330, 510 + p1_bob, 410, 580], radius=14, fill=(25, 25, 40, 255))

        # --- PERSON 2 (Center on Couch, laughing with hands up) ---
        p2_bob = 5 * math.sin(theta + 1.2)
        p2_laugh_head = 4 * math.sin(2 * theta + 1.0)
        # Torso (Pink & Violet party top)
        draw.rounded_rectangle([490, 385 + p2_bob, 590, 505 + p2_bob], radius=20, fill=(220, 50, 140, 255))
        # Head (laughing, tilted slightly back)
        draw.ellipse([515, 320 + p2_bob + p2_laugh_head, 565, 370 + p2_bob + p2_laugh_head], fill=(250, 205, 175, 255))
        # Purple hair
        draw.chord([508, 305 + p2_bob + p2_laugh_head, 572, 350 + p2_bob + p2_laugh_head], 160, 380, fill=(138, 43, 226, 255))
        # Neon headphones
        draw.arc([510, 315 + p2_bob + p2_laugh_head, 570, 360 + p2_bob + p2_laugh_head], 180, 360, fill=(0, 245, 212, 255), width=4)
        # Laughing open smile
        smile_y = 348 + p2_bob + p2_laugh_head
        draw.arc([530, smile_y, 550, smile_y + 12], 0, 180, fill=(20, 10, 30, 255), width=3)
        # Both hands raised in excitement / laughing
        hand_l_y = 350 + p2_bob - 10 * sin_t
        hand_r_y = 355 + p2_bob - 8 * cos_t
        draw.line([(490, 415 + p2_bob), (460, hand_l_y)], fill=(220, 50, 140, 255), width=10)
        draw.ellipse([450, hand_l_y - 8, 465, hand_l_y + 8], fill=(250, 205, 175, 255))
        draw.line([(590, 415 + p2_bob), (620, hand_r_y)], fill=(220, 50, 140, 255), width=10)
        draw.ellipse([615, hand_r_y - 8, 630, hand_r_y + 8], fill=(250, 205, 175, 255))
        # Legs curled on couch
        draw.rounded_rectangle([500, 505 + p2_bob, 580, 575], radius=14, fill=(40, 40, 60, 255))

        # --- PERSON 3 (Right on Couch, cheering with drink cup) ---
        p3_bob = 3 * math.sin(theta + 2.5)
        p3_cheer = 8 * math.sin(theta + 2.0)
        # Torso (Navy / Indigo casual jacket)
        draw.rounded_rectangle([670, 395 + p3_bob, 770, 515 + p3_bob], radius=20, fill=(40, 70, 140, 255))
        # Head
        draw.ellipse([695, 330 + p3_bob, 745, 380 + p3_bob], fill=(240, 190, 150, 255))
        draw.chord([690, 320 + p3_bob, 750, 355 + p3_bob], 180, 360, fill=(60, 35, 25, 255)) # Brown hair
        # Cheering arm holding party cup
        cup_x = 785
        cup_y = 360 + p3_bob - p3_cheer
        draw.line([(755, 420 + p3_bob), (cup_x - 5, cup_y + 10)], fill=(40, 70, 140, 255), width=11)
        # Glowing party drink cup (red/neon tumbler)
        draw.polygon([(cup_x - 10, cup_y - 12), (cup_x + 10, cup_y - 12), (cup_x + 7, cup_y + 14), (cup_x - 7, cup_y + 14)], fill=(255, 70, 70, 255))
        # Legs
        draw.rounded_rectangle([680, 515 + p3_bob, 760, 585], radius=14, fill=(20, 20, 35, 255))

        # --- PERSON 4 (Front Floor Beanbag, cross-legged, tapping controller/phone) ---
        p4_bob = 2 * sin_2t
        # Beanbag chair
        draw.ellipse([820, 520, 990, 630], fill=(80, 25, 110, 255), outline=(0, 245, 212, 120), width=2)
        # Torso (Electric green/lime sweater)
        draw.rounded_rectangle([860, 460 + p4_bob, 950, 560 + p4_bob], radius=18, fill=(30, 160, 110, 255))
        # Head looking down slightly at controller/phone
        draw.ellipse([880, 400 + p4_bob, 930, 450 + p4_bob], fill=(245, 195, 160, 255))
        draw.chord([875, 395 + p4_bob, 935, 430 + p4_bob], 160, 370, fill=(20, 20, 25, 255))
        # Smartphone controller with screen glow reflecting on face
        phone_x, phone_y = 905, 485 + p4_bob
        draw.rounded_rectangle([phone_x - 14, phone_y - 8, phone_x + 14, phone_y + 8], radius=3, fill=(10, 10, 15, 255), outline=(0, 245, 212, 255), width=2)
        draw.rectangle([phone_x - 10, phone_y - 5, phone_x + 10, phone_y + 5], fill=(0, 255, 200, 255))
        # Controller glow onto face/hands
        draw.line([(865, 490 + p4_bob), (phone_x - 10, phone_y)], fill=(30, 160, 110, 255), width=8)
        draw.line([(945, 490 + p4_bob), (phone_x + 10, phone_y)], fill=(30, 160, 110, 255), width=8)

        # 5. Glowing Glass Coffee Table in Foreground
        table_x1, table_y1, table_x2, table_y2 = 360, 540, 880, 650
        # Glass table top with neon rim
        draw.rounded_rectangle([table_x1, table_y1, table_x2, table_y2], radius=18, fill=(18, 12, 38, 210), outline=(0, 245, 212, 220), width=3)
        # Table legs
        draw.line([(table_x1 + 30, table_y2), (table_x1 + 15, height - 20)], fill=(40, 30, 65, 255), width=5)
        draw.line([(table_x2 - 30, table_y2), (table_x2 - 15, height - 20)], fill=(40, 30, 65, 255), width=5)

        # Table items: Truth & Dare card deck, dice, snacks
        # Center spinning wheel toy on table
        wheel_cx, wheel_cy = 620, 585
        wheel_rot = theta * 3 # spins continuously
        draw.ellipse([wheel_cx - 28, wheel_cy - 18, wheel_cx + 28, wheel_cy + 18], fill=(30, 15, 55, 255), outline=(255, 215, 0, 220), width=2)
        wx_tip = wheel_cx + 20 * math.cos(wheel_rot)
        wy_tip = wheel_cy + 12 * math.sin(wheel_rot)
        draw.line([(wheel_cx, wheel_cy), (wx_tip, wy_tip)], fill=(255, 0, 128, 255), width=3)

        # Holographic floating cards hovering above the table
        card_float_y = 500 + 10 * sin_t
        draw.rounded_rectangle([600, card_float_y, 640, card_float_y + 55], radius=6, fill=(255, 0, 128, 180), outline=(255, 255, 255, 240), width=2)
        draw.text((608, card_float_y + 18), "T/D", fill=(255, 255, 255, 255))

        # Glowing dice on table
        draw.rectangle([480, 570, 498, 588], fill=(240, 240, 255, 255), outline=(0, 0, 0, 255), width=1)
        draw.ellipse([487, 577, 491, 581], fill=(255, 0, 0, 255))
        draw.rectangle([510, 575, 528, 593], fill=(240, 240, 255, 255), outline=(0, 0, 0, 255), width=1)
        draw.ellipse([515, 580, 519, 584], fill=(0, 0, 0, 255))
        draw.ellipse([520, 585, 524, 589], fill=(0, 0, 0, 255))

        # Party bowls / cups on table
        draw.ellipse([730, 570, 775, 595], fill=(255, 180, 0, 240), outline=(200, 120, 0, 255), width=2)
        draw.ellipse([738, 573, 768, 590], fill=(255, 220, 80, 255)) # Nachos/chips

        # 6. Floating atmospheric embers / dust motes
        for m in motes:
            curr_y = (m['base_y'] - (frame_idx * m['speed'] * 2)) % (height - 100) + 50
            curr_x = m['x'] + 12 * math.sin(theta + m['x'] * 0.05)
            draw.ellipse([curr_x, curr_y, curr_x + m['size'], curr_y + m['size']], fill=(*m['color'], 140))

        # Write frame bytes to ffmpeg stdin
        proc.stdin.write(img.tobytes())

    proc.stdin.close()
    proc.wait()
    print("Video encoding complete!")
    print(f"Generated {output_mp4} - File size: {os.path.getsize(output_mp4)} bytes")

if __name__ == "__main__":
    create_party_sitting_video()
