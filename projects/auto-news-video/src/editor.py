import os
import json
import re
import requests
from typing import List, Dict, Tuple
from PIL import Image, ImageDraw, ImageFont
from moviepy import ImageClip, AudioFileClip, concatenate_videoclips, concatenate_audioclips

# Dynamic audio overlay mixing is supported in moviepy
from moviepy.audio.AudioClip import CompositeAudioClip

try:
    from src.downloader import ImageDownloader
except ImportError:
    from downloader import ImageDownloader

class VideoEditor:
    def __init__(self, config_path: str = None):
        if config_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            self.config_path = os.path.join(base_dir, "config.json")
        else:
            self.config_path = config_path

        self.width = 1920
        self.height = 1080
        self.fps = 24
        self.bg_color = (15, 23, 42)  # Slate 900
        self.accent_color = (14, 165, 233)  # Sky 500
        self.load_config()

        # Paths
        self.base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.temp_dir = os.path.join(self.base_dir, "assets", "temp")
        self.font_dir = os.path.join(self.base_dir, "assets", "fonts")
        self.music_dir = os.path.join(self.base_dir, "assets", "music")
        
        os.makedirs(self.temp_dir, exist_ok=True)
        os.makedirs(self.font_dir, exist_ok=True)
        os.makedirs(self.music_dir, exist_ok=True)
        
        # Ensure we have clean Inter fonts
        self.regular_font_path = os.path.join(self.font_dir, "Inter-Regular.ttf")
        self.bold_font_path = os.path.join(self.font_dir, "Inter-Bold.ttf")
        self.ensure_fonts()
        
        # Initialize image downloader and ensure transition sound effect and background music
        self.downloader = ImageDownloader(self.temp_dir)
        self.ensure_sfx()
        self.ensure_bg_music()

    def load_config(self):
        if os.path.exists(self.config_path):
            with open(self.config_path, "r", encoding="utf-8") as f:
                config = json.load(f)
                video_config = config.get("video", {})
                res = video_config.get("resolution", [1920, 1080])
                self.width, self.height = res[0], res[1]
                self.fps = video_config.get("fps", 24)
                self.bg_color = tuple(video_config.get("background_color", [15, 23, 42]))
                self.accent_color = tuple(video_config.get("accent_color", [14, 165, 233]))

    def ensure_fonts(self):
        """Downloads standard clean Inter fonts or falls back to Segoe UI / Arial system fonts."""
        font_urls = {
            "Inter-Regular.ttf": "https://github.com/google/fonts/raw/main/ofl/inter/Inter-Regular.ttf",
            "Inter-Bold.ttf": "https://github.com/google/fonts/raw/main/ofl/inter/Inter-Bold.ttf"
        }
        
        # Check if local Inter files exist
        all_exist = True
        for name in font_urls:
            if not os.path.exists(os.path.join(self.font_dir, name)):
                all_exist = False
                break
                
        if all_exist:
            return

        # If not, let's look for local system fonts (Segoe UI is standard on Windows and looks premium)
        system_root = os.environ.get("SystemRoot", "C:\\Windows")
        segoe_reg = os.path.join(system_root, "Fonts", "segoeui.ttf")
        segoe_bold = os.path.join(system_root, "Fonts", "segoeuib.ttf")
        
        if os.path.exists(segoe_reg) and os.path.exists(segoe_bold):
            print("Inter font not found. Using Segoe UI system font (clean, premium look).")
            self.regular_font_path = segoe_reg
            self.bold_font_path = segoe_bold
            return
            
        # Fall back to Arial if Segoe UI is not found
        arial_reg = os.path.join(system_root, "Fonts", "arial.ttf")
        arial_bold = os.path.join(system_root, "Fonts", "arialbd.ttf")
        if os.path.exists(arial_reg) and os.path.exists(arial_bold):
            print("Inter and Segoe UI fonts not found. Using Arial system font.")
            self.regular_font_path = arial_reg
            self.bold_font_path = arial_bold
            return

        # Try to download Inter if no system fonts match
        for name, url in font_urls.items():
            dest = os.path.join(self.font_dir, name)
            print(f"Font {name} not found. Attempting download...")
            try:
                # Try downloading from rsms/inter upstream master
                upstream_url = f"https://raw.githubusercontent.com/rsms/inter/master/docs/font-files/{name}"
                r = requests.get(upstream_url, timeout=15)
                r.raise_for_status()
                with open(dest, "wb") as f:
                    f.write(r.content)
                print(f"Successfully downloaded {name} from upstream.")
            except Exception as e1:
                print(f"Failed download from upstream: {e1}. Trying Google Fonts raw URL...")
                try:
                    r = requests.get(url, timeout=15)
                    r.raise_for_status()
                    with open(dest, "wb") as f:
                        f.write(r.content)
                    print(f"Successfully downloaded {name} from Google Fonts.")
                except Exception as e2:
                    print(f"All font downloads failed. PIL will use default font.")

    def ensure_sfx(self):
        """Downloads a standard transition ping sound effect if not already present."""
        dest = os.path.join(self.music_dir, "transition.mp3")
        if not os.path.exists(dest):
            print("Transition SFX not found. Downloading...")
            url = "https://labs.phaser.io/assets/audio/SoundEffects/p-ping.mp3"
            try:
                r = requests.get(url, timeout=10)
                r.raise_for_status()
                with open(dest, "wb") as f:
                    f.write(r.content)
                print("Successfully downloaded transition SFX.")
            except Exception as e:
                print(f"Failed to download transition SFX: {e}")

    def ensure_bg_music(self):
        """Downloads a default energetic 90s-style retro synth loop if not already present."""
        dest = os.path.join(self.music_dir, "background.mp3")
        if not os.path.exists(dest):
            print("Default background music not found. Downloading retro countdown theme...")
            url = "https://labs.phaser.io/assets/audio/CatAstroPhi_shmup_normal.mp3"
            try:
                r = requests.get(url, timeout=15)
                r.raise_for_status()
                with open(dest, "wb") as f:
                    f.write(r.content)
                print("Successfully downloaded default retro background music.")
            except Exception as e:
                print(f"Failed to download background music: {e}")

    def wrap_text(self, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> List[str]:
        """Wraps text cleanly based on font metrics and maximum width."""
        words = text.split()
        lines = []
        current_line = []
        
        for word in words:
            # Try adding next word
            test_line = " ".join(current_line + [word])
            # In PIL, to get text size: font.getbbox(text) returns (left, top, right, bottom)
            bbox = font.getbbox(test_line)
            w = bbox[2] - bbox[0]
            
            if w <= max_width:
                current_line.append(word)
            else:
                if current_line:
                    lines.append(" ".join(current_line))
                    current_line = [word]
                else:
                    # Single word is wider than max_width, just add it
                    lines.append(word)
                    current_line = []
                    
        if current_line:
            lines.append(" ".join(current_line))
            
        return lines

    def create_fallback_background(self) -> Image:
        """Creates a premium abstract background (slate gradient with subtle dot grid)."""
        img = Image.new("RGBA", (self.width, self.height))
        draw = ImageDraw.Draw(img)
        
        # Slate 900 to Slate 950 vertical gradient
        for y in range(self.height):
            factor = y / self.height
            r = int(15 - 6 * factor)
            g = int(23 - 11 * factor)
            b = int(42 - 20 * factor)
            draw.line([(0, y), (self.width, y)], fill=(r, g, b, 255))
            
        # Draw a subtle grid of dots
        grid_overlay = Image.new("RGBA", (self.width, self.height), (0, 0, 0, 0))
        grid_draw = ImageDraw.Draw(grid_overlay)
        grid_spacing = 60
        for gx in range(0, self.width, grid_spacing):
            for gy in range(0, self.height, grid_spacing):
                grid_draw.rectangle([gx, gy, gx + 2, gy + 2], fill=(255, 255, 255, 20))
                
        return Image.alpha_composite(img, grid_overlay).convert("RGB")

    def create_text_image(self, category: str, headline: str, source: str, subtitle: str, output_path: str, bg_image_path: str = None, zoom_factor: float = 1.0, progress_ratio: float = 0.0, summary: str = ""):
        """
        Renders a single frame slide with news information and subtitle overlay.
        Saves the frame to a temporary file path.
        """
        # Create canvas from background image or fallback to abstract gradient grid
        if bg_image_path and os.path.exists(bg_image_path) and category.lower() not in ["intro", "outro"]:
            try:
                # Open background image
                bg = Image.open(bg_image_path).convert("RGBA")
                
                # Resize and crop to cover canvas (1920x1080) with zoom_factor
                bg_w, bg_h = bg.size
                scale = max(self.width / bg_w, self.height / bg_h) * zoom_factor
                new_w = int(bg_w * scale)
                new_h = int(bg_h * scale)
                bg = bg.resize((new_w, new_h), Image.Resampling.LANCZOS)
                
                # Center crop
                left = (new_w - self.width) // 2
                top = (new_h - self.height) // 2
                right = left + self.width
                bottom = top + self.height
                img = bg.crop((left, top, right, bottom)).convert("RGBA")
                
                # Create a premium vertical gradient overlay to ensure text readability
                gradient = Image.new("RGBA", (self.width, self.height))
                grad_draw = ImageDraw.Draw(gradient)
                for y in range(self.height):
                    if y < self.height * 0.4:
                        ratio = y / (self.height * 0.4)
                        alpha = int(180 - 50 * ratio)
                    else:
                        ratio = (y - self.height * 0.4) / (self.height * 0.6)
                        alpha = int(130 + 90 * ratio)
                    grad_draw.line([(0, y), (self.width, y)], fill=(15, 23, 42, alpha))
                img = Image.alpha_composite(img, gradient).convert("RGB")
            except Exception as e:
                print(f"Warning: Failed to load background image {bg_image_path}: {e}. Using fallback.")
                img = self.create_fallback_background()
        else:
            img = self.create_fallback_background()
            
        draw = ImageDraw.Draw(img)

        # Try to load fonts, fall back to default if unavailable
        try:
            label_font = ImageFont.truetype(self.bold_font_path, 22)
            cat_font = ImageFont.truetype(self.bold_font_path, 34)
            head_font = ImageFont.truetype(self.bold_font_path, 44)
            src_font = ImageFont.truetype(self.bold_font_path, 22)
            sub_font = ImageFont.truetype(self.bold_font_path, 36)
            body_font = ImageFont.truetype(self.regular_font_path, 28)
        except Exception:
            label_font = cat_font = head_font = src_font = sub_font = body_font = ImageFont.load_default()

        if category.lower() in ["intro", "outro"]:
            # Custom layout for Intro/Outro screens
            title_text = "DAILY NEWS BRIEFING" if category.lower() == "intro" else "THANK YOU FOR WATCHING"
            title_font = ImageFont.truetype(self.bold_font_path, 80) if hasattr(self, "bold_font_path") else ImageFont.load_default()
            title_bbox = title_font.getbbox(title_text)
            title_w = title_bbox[2] - title_bbox[0]
            tx = (self.width - title_w) // 2
            ty = 350
            # Shadow
            draw.text((tx + 4, ty + 4), title_text, fill=(9, 13, 22, 220), font=title_font)
            # Main text
            draw.text((tx, ty - title_bbox[1]), title_text, fill=(248, 250, 252), font=title_font)
            
            # Glowing separator line
            line_w = 500
            lx1 = (self.width - line_w) // 2
            lx2 = (self.width + line_w) // 2
            ly = 520
            draw.line([lx1, ly, lx2, ly], fill=self.accent_color, width=4)
            
            # Subtitle (Welcome message / subscribe details)
            if subtitle:
                sub_title_font = ImageFont.truetype(self.regular_font_path, 44) if hasattr(self, "regular_font_path") else ImageFont.load_default()
                sub_lines = self.wrap_text(subtitle, sub_title_font, int(self.width * 0.8))
                sy = 600
                for line in sub_lines:
                    line_bbox = sub_title_font.getbbox(line)
                    line_w = line_bbox[2] - line_bbox[0]
                    sx = (self.width - line_w) // 2
                    draw.text((sx + 2, sy + 2), line, fill=(0, 0, 0, 150), font=sub_title_font)
                    draw.text((sx, sy), line, fill=(255, 255, 255), font=sub_title_font)
                    sy += 60
        else:
            # 1. DRAW CENTER HIGHLIGHTS CARD
            card_x1, card_x2 = 100, 1820
            card_y1, card_y2 = 150, 810
            card_w = card_x2 - card_x1
            
            overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
            overlay_draw = ImageDraw.Draw(overlay)
            overlay_draw.rounded_rectangle(
                [card_x1, card_y1, card_x2, card_y2],
                radius=25,
                fill=(15, 23, 42, 190), # Slate 900, 75% opacity
                outline=(255, 255, 255, 30), # Frosted white border
                width=1
            )
            img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
            draw = ImageDraw.Draw(img)
            
            # Headline Label
            draw.text((card_x1 + 50, card_y1 + 40), "STORY SUMMARY", fill=self.accent_color, font=label_font)
            
            # Headline text
            head_lines = self.wrap_text(headline, head_font, card_w - 100)
            head_y = card_y1 + 75
            for line in head_lines:
                draw.text((card_x1 + 50, head_y), line, fill=(248, 250, 252), font=head_font)
                head_y += 50
                
            # Separator Line
            separator_y = head_y + 15
            draw.line([card_x1 + 50, separator_y, card_x2 - 50, separator_y], fill=(51, 65, 85), width=1)
            
            # Key Details Section
            draw.text((card_x1 + 50, separator_y + 25), "KEY DETAILS", fill=(148, 163, 184), font=label_font)
            
            if summary:
                # Split summary into sentences to display as clean bullet highlights
                sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', summary) if s.strip()]
                bullet_y = separator_y + 65
                
                for sent in sentences[:3]: # limit to top 3 bullet points to prevent overflow
                    # Draw a neat square accent bullet
                    draw.rectangle([card_x1 + 50, bullet_y + 10, card_x1 + 58, bullet_y + 18], fill=self.accent_color)
                    
                    # Wrap and draw sentence
                    wrapped_sent_lines = self.wrap_text(sent, body_font, card_w - 150)
                    line_y = bullet_y
                    for line in wrapped_sent_lines:
                        draw.text((card_x1 + 80, line_y), line, fill=(226, 232, 240), font=body_font)
                        line_y += 35
                    bullet_y = line_y + 15

            # 2. DRAW CABLE NEWS BROADCAST LOWER-THIRD BANNER
            banner_y1 = 860
            banner_y2 = 1074
            
            overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
            overlay_draw = ImageDraw.Draw(overlay)
            overlay_draw.rectangle(
                [0, banner_y1, self.width, banner_y2],
                fill=(9, 12, 22, 235) # Slate 950, 92% opacity
            )
            # Glowing accent line on top of banner
            overlay_draw.line([0, banner_y1, self.width, banner_y1], fill=self.accent_color, width=4)
            img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
            draw = ImageDraw.Draw(img)
            
            # Left Category Capsule Badge
            cat_text = category.upper()
            cat_bbox = cat_font.getbbox(cat_text)
            cat_w = cat_bbox[2] - cat_bbox[0]
            cat_h = cat_bbox[3] - cat_bbox[1]
            
            capsule_x1 = 100
            capsule_y1 = banner_y1 + 35
            capsule_x2 = capsule_x1 + cat_w + 40
            capsule_y2 = capsule_y1 + 50
            
            overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
            overlay_draw = ImageDraw.Draw(overlay)
            overlay_draw.rounded_rectangle(
                [capsule_x1, capsule_y1, capsule_x2, capsule_y2],
                radius=10,
                fill=self.accent_color
            )
            img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
            draw = ImageDraw.Draw(img)
            draw.text((capsule_x1 + 20, capsule_y1 + (50 - cat_h) // 2 - cat_bbox[1] // 2), cat_text, fill=(255, 255, 255), font=cat_font)
            
            # Vertical separator line
            sep_x = capsule_x2 + 30
            draw.line([sep_x, banner_y1 + 25, sep_x, banner_y2 - 25], fill=(51, 65, 85), width=2)
            
            # Active Subtitle Spoken Text (caption track)
            if subtitle:
                cap_x = sep_x + 30
                cap_max_w = self.width - cap_x - 300
                cap_lines = self.wrap_text(subtitle, sub_font, cap_max_w)
                
                # Center captions vertically inside lower third
                total_cap_h = len(cap_lines) * 45
                cap_y = banner_y1 + (banner_y2 - banner_y1 - total_cap_h) // 2
                
                for line in cap_lines:
                    draw.text((cap_x, cap_y), line, fill=(255, 255, 255), font=sub_font)
                    cap_y += 45
            
            # Source (aligned on the right)
            src_text = f"SOURCE: {source.upper()}"
            src_bbox = src_font.getbbox(src_text)
            src_w = src_bbox[2] - src_bbox[0]
            src_h = src_bbox[3] - src_bbox[1]
            src_x = self.width - src_w - 100
            src_y = banner_y1 + (banner_y2 - banner_y1 - src_h) // 2 - src_bbox[1] // 2
            draw.text((src_x, src_y), src_text, fill=(148, 163, 184), font=src_font)

        # 6. Sleek story progress bar (at the very bottom of the screen)
        track_h = 6
        draw.rectangle([0, self.height - track_h, self.width, self.height], fill=(30, 41, 59))
        if progress_ratio > 0.0:
            active_w = int(self.width * min(max(progress_ratio, 0.0), 1.0))
            draw.rectangle([0, self.height - track_h, active_w, self.height], fill=self.accent_color)

        # Save to disk
        img.save(output_path)

    def create_transition_image(self, category: str, output_path: str):
        """Renders a beautiful broadcast-style section transition screen."""
        # Create a premium gradient background
        img = Image.new("RGBA", (self.width, self.height))
        draw = ImageDraw.Draw(img)
        
        # Slate 900 to Slate 950 vertical gradient
        for y in range(self.height):
            factor = y / self.height
            r = int(15 - 6 * factor)
            g = int(23 - 11 * factor)
            b = int(42 - 20 * factor)
            draw.line([(0, y), (self.width, y)], fill=(r, g, b, 255))
            
        # Draw huge watermark category name in the background
        overlay = Image.new("RGBA", (self.width, self.height), (0, 0, 0, 0))
        overlay_draw = ImageDraw.Draw(overlay)
        
        try:
            watermark_font = ImageFont.truetype(self.bold_font_path, 260)
            tag_font = ImageFont.truetype(self.bold_font_path, 36)
            cat_font = ImageFont.truetype(self.bold_font_path, 120)
            sub_font = ImageFont.truetype(self.regular_font_path, 32)
        except Exception:
            watermark_font = tag_font = cat_font = sub_font = ImageFont.load_default()
            
        # Draw category watermark centered
        watermark_text = category.upper()
        w_bbox = watermark_font.getbbox(watermark_text)
        w_w = w_bbox[2] - w_bbox[0]
        w_h = w_bbox[3] - w_bbox[1]
        wx = (self.width - w_w) // 2
        wy = (self.height - w_h) // 2 - 50
        overlay_draw.text((wx, wy - w_bbox[1]), watermark_text, fill=(14, 165, 233, 15), font=watermark_font)
        
        # Composite the watermark onto the background
        img = Image.alpha_composite(img, overlay).convert("RGB")
        draw = ImageDraw.Draw(img)
        
        # 1. UP NEXT Capsule Badge
        tag_text = "COMING UP NEXT"
        tag_bbox = tag_font.getbbox(tag_text)
        tag_w = tag_bbox[2] - tag_bbox[0]
        tag_h = tag_bbox[3] - tag_bbox[1]
        
        tx = (self.width - tag_w) // 2
        ty = 360
        t_pad_x, t_pad_y = 20, 10
        
        overlay = Image.new("RGBA", (self.width, self.height), (0, 0, 0, 0))
        overlay_draw = ImageDraw.Draw(overlay)
        overlay_draw.rounded_rectangle(
            [tx - t_pad_x, ty - t_pad_y, tx + tag_w + t_pad_x, ty + tag_h + t_pad_y],
            radius=15,
            fill=(14, 165, 233, 50),
            outline=(14, 165, 233, 160),
            width=2
        )
        img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
        draw = ImageDraw.Draw(img)
        draw.text((tx, ty - tag_bbox[1]), tag_text, fill=(248, 250, 252), font=tag_font)
        
        # 2. Giant category name with drop shadow
        cat_text = category.upper()
        cat_bbox = cat_font.getbbox(cat_text)
        cat_w = cat_bbox[2] - cat_bbox[0]
        cx = (self.width - cat_w) // 2
        cy = 470
        # Shadow
        draw.text((cx + 4, cy + 4), cat_text, fill=(9, 13, 22, 220), font=cat_font)
        # Main text
        draw.text((cx, cy - cat_bbox[1]), cat_text, fill=(248, 250, 252), font=cat_font)
        
        # 3. Glowing separator line
        line_w = 400
        lx1 = (self.width - line_w) // 2
        lx2 = (self.width + line_w) // 2
        ly = 650
        draw.line([lx1, ly, lx2, ly], fill=self.accent_color, width=4)
        
        # 4. Secondary description
        desc_text = "Daily Digest & Highlights"
        desc_bbox = sub_font.getbbox(desc_text)
        desc_w = desc_bbox[2] - desc_bbox[0]
        dx = (self.width - desc_w) // 2
        draw.text((dx, ly + 40), desc_text, fill=(148, 163, 184), font=sub_font)
        
        img.save(output_path)

    def parse_srt(self, srt_path: str) -> List[Dict]:
        """Parses a standard SRT subtitle file and extracts timing and text blocks."""
        if not os.path.exists(srt_path):
            return []
            
        with open(srt_path, "r", encoding="utf-8") as f:
            content = f.read()

        # Regex pattern for SRT files
        pattern = r'(\d+)\n(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})\n((?:[^\n]+\n*)+)'
        matches = re.findall(pattern, content)
        
        def srt_time_to_seconds(t_str):
            h, m, s_ms = t_str.split(':')
            s, ms = s_ms.split(',')
            return int(h) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000.0

        subs = []
        for match in matches:
            index, start_str, end_str, text = match
            start_sec = srt_time_to_seconds(start_str)
            end_sec = srt_time_to_seconds(end_str)
            subs.append({
                "start": start_sec,
                "end": end_sec,
                "duration": end_sec - start_sec,
                "text": text.strip().replace('\n', ' ')
            })
        return subs

    def set_duration_compatible(self, clip, duration):
        """Helper to set clip duration compatible with MoviePy v1 and v2."""
        if hasattr(clip, "with_duration"):
            return clip.with_duration(duration)
        return clip.set_duration(duration)

    def set_audio_compatible(self, clip, audio):
        """Helper to set clip audio compatible with MoviePy v1 and v2."""
        if hasattr(clip, "with_audio"):
            return clip.with_audio(audio)
        return clip.set_audio(audio)

    def scale_clip_volume(self, clip, factor):
        """Helper to scale clip volume compatible with MoviePy v1 and v2."""
        if hasattr(clip, "with_volume_scaled"):
            return clip.with_volume_scaled(factor)
        if hasattr(clip, "volumex"):
            return clip.volumex(factor)
        try:
            from moviepy.audio.fx.volumex import volumex
            return clip.fx(volumex, factor)
        except Exception:
            return clip

    def add_transition_sfx(self, clip):
        """Appends the transition chime sound effect to the end of the narration audio."""
        sfx_path = os.path.join(self.music_dir, "transition.mp3")
        if os.path.exists(sfx_path):
            try:
                # Load sfx and set volume using compatible scale helper
                sfx = AudioFileClip(sfx_path)
                sfx = self.scale_clip_volume(sfx, 0.3)
                
                # Appending audio using concatenate_audioclips
                combined_audio = concatenate_audioclips([clip.audio, sfx])
                
                # Extend video clip duration to match the combined audio track
                clip = self.set_duration_compatible(clip, combined_audio.duration)
                clip = self.set_audio_compatible(clip, combined_audio)
                return clip
            except Exception as e:
                print(f"Warning: Failed to append transition SFX: {e}")
        return clip

    def build_story_clip(self, story: Dict) -> ImageClip:
        """
        Stitches subtitle frames together into a single clip matched to the story audio.
        Downloads and utilizes a relevant news photo as background.
        """
        subs = self.parse_srt(story["srt_path"])
        audio_clip = AudioFileClip(story["audio_path"])
        
        # Fetch relevant news image
        bg_image_path = self.downloader.download_story_image(story["id"], story["headline"])
        
        # If there are no subtitles, make one long static slide
        if not subs:
            frame_path = os.path.join(self.temp_dir, f"{story['id']}_full.png")
            self.create_text_image(
                category=story["category"],
                headline=story["headline"],
                source=story["source"],
                subtitle=story["headline"], # Fallback show headline as subtitle
                output_path=frame_path,
                bg_image_path=bg_image_path,
                zoom_factor=1.0,
                progress_ratio=1.0,
                summary=story.get("summary", "")
            )
            clip = ImageClip(frame_path)
            clip = self.set_duration_compatible(clip, audio_clip.duration)
            clip = self.set_audio_compatible(clip, audio_clip)
            # Add sound effect at the end
            clip = self.add_transition_sfx(clip)
            return clip

        sub_clips = []
        max_idx = max(1, len(subs) - 1)
        for idx, sub in enumerate(subs):
            frame_path = os.path.join(self.temp_dir, f"{story['id']}_sub_{idx}.png")
            
            # Stepped camera zoom (Ken Burns) per subtitle block
            zoom = 1.0 + 0.05 * (idx / max_idx)
            # Story completion progress ratio
            progress = (idx + 1) / len(subs)
            
            self.create_text_image(
                category=story["category"],
                headline=story["headline"],
                source=story["source"],
                subtitle=sub["text"],
                output_path=frame_path,
                bg_image_path=bg_image_path,
                zoom_factor=zoom,
                progress_ratio=progress,
                summary=story.get("summary", "")
            )
            
            sub_clip = ImageClip(frame_path)
            # Duration must match the timing in SRT
            sub_clip = self.set_duration_compatible(sub_clip, sub["duration"])
            sub_clips.append(sub_clip)

        # Concatenate subtitle sub-clips into a single story clip
        story_clip = concatenate_videoclips(sub_clips)
        
        # Sometimes due to precision, concatenated duration doesn't perfectly match audio. 
        # Force set the duration to exactly match the narration audio clip
        story_clip = self.set_duration_compatible(story_clip, audio_clip.duration)
        story_clip = self.set_audio_compatible(story_clip, audio_clip)
        
        # Add sound effect at the end
        story_clip = self.add_transition_sfx(story_clip)
        
        return story_clip

    def build_video(self, narrated_stories: List[Dict], output_path: str = "assets/output.mp4"):
        """
        Stitches together all story clips and category transitions.
        Mixes background music if present.
        """
        print(f"Building video from {len(narrated_stories)} stories...")
        if not narrated_stories:
            print("No stories provided. Video generation cancelled.")
            return

        # Sort stories by category so they are grouped together
        intro_stories = []
        outro_stories = []
        category_grouped = {}
        
        for story in narrated_stories:
            cat = story["category"]
            if cat.lower() == "intro":
                intro_stories.append(story)
            elif cat.lower() == "outro":
                outro_stories.append(story)
            else:
                if cat not in category_grouped:
                    category_grouped[cat] = []
                category_grouped[cat].append(story)

        final_clips = []
        
        # 1. Compile welcoming Intro story clip (no transition page before it)
        for story in intro_stories:
            print("Compiling Daily Intro clip...")
            intro_clip = self.build_story_clip(story)
            final_clips.append(intro_clip)
        
        # 2. Build category transition clips and daily news story clips
        for category, stories in category_grouped.items():
            print(f"Compiling category transition and {len(stories)} stories for: {category}")
            
            # Create a 3-second category transition clip
            trans_img_path = os.path.join(self.temp_dir, f"transition_{category.lower()}.png")
            self.create_transition_image(category, trans_img_path)
            
            trans_clip = ImageClip(trans_img_path)
            trans_clip = self.set_duration_compatible(trans_clip, 3.0)
            final_clips.append(trans_clip)
            
            for story in stories:
                story_clip = self.build_story_clip(story)
                final_clips.append(story_clip)
                
        # 3. Compile closing Outro story clip (no transition page after it)
        for story in outro_stories:
            print("Compiling Daily Outro clip...")
            outro_clip = self.build_story_clip(story)
            final_clips.append(outro_clip)

        # Apply smooth crossfade transitions (0.5s) between story clips & category transitions
        processed_clips = []
        fade_duration = 0.5
        
        for idx, clip in enumerate(final_clips):
            if idx > 0:
                if hasattr(clip, "crossfadein"):
                    try:
                        clip = clip.crossfadein(fade_duration)
                    except Exception as e:
                        print(f"Warning: could not apply crossfadein: {e}")
            processed_clips.append(clip)

        # Stitch all together with crossfade
        print("Concatenating all clips with crossfade...")
        try:
            final_video = concatenate_videoclips(processed_clips, method="compose", padding=-fade_duration)
        except Exception as e:
            print(f"Warning: concatenate_videoclips with crossfade failed: {e}. Falling back to normal concatenation.")
            final_video = concatenate_videoclips(final_clips)

        # Mix in background music if available
        bg_music_path = os.path.join(self.music_dir, "background.mp3")
        if os.path.exists(bg_music_path):
            print("Background music found! Mixing it into the audio tracks...")
            try:
                bg_music = AudioFileClip(bg_music_path)
                
                # Loop background music if it is shorter than video
                # Note: moviepy loops automatically if loop=True is supported, or we can crop it
                # In moviepy v2.x loop is a function. Let's do it cleanly:
                bg_music = self.scale_clip_volume(bg_music, 0.12) # set low background volume
                
                # Crop to fit video length or loop it
                if bg_music.duration < final_video.duration:
                    # If music is too short, loop it manually by concatenating
                    loops_needed = int(final_video.duration / bg_music.duration) + 1
                    bg_music = concatenate_audioclips([bg_music] * loops_needed)
                
                # Crop to match exact video length
                if hasattr(bg_music, "with_duration"):
                    bg_music = bg_music.with_duration(final_video.duration)
                else:
                    bg_music = bg_music.set_duration(final_video.duration)

                # Combine voice tracks and music
                combined_audio = CompositeAudioClip([final_video.audio, bg_music])
                final_video = self.set_audio_compatible(final_video, combined_audio)
                print("Background music mixed successfully.")
            except Exception as e:
                print(f"Warning: Failed to mix background music: {e}. Outputting voice-only.")

        # Render final video file
        # Using libx264 for high compatibility, and standard quality settings
        print(f"Rendering final video to: {output_path} (FPS: {self.fps}, Resolution: {self.width}x{self.height})...")
        
        final_video.write_videofile(
            output_path,
            fps=self.fps,
            codec="libx264",
            audio_codec="aac",
            temp_audiofile=os.path.join(self.temp_dir, "temp-audio.m4a"),
            remove_temp=True
        )
        print("Video rendering complete!")

if __name__ == "__main__":
    # Test script with dummy stories
    print("Testing VideoEditor instantiation and frame generation...")
    editor = VideoEditor()
    
    # Generate dummy transition slide
    editor.create_transition_image("General", os.path.join(editor.temp_dir, "test_transition.png"))
    
    # Generate dummy subtitle slide
    editor.create_text_image(
        "General",
        "Test Headline: Automation works perfectly!",
        "Gemini News",
        "This is a sample subtitle overlay showing how captions will render.",
        os.path.join(editor.temp_dir, "test_slide.png")
    )
    print("Test frames generated successfully inside assets/temp/.")
