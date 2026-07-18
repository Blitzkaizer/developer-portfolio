import os
import sys
import json
import argparse
import asyncio
from datetime import datetime
from typing import List, Dict, Tuple

# Import local modules
from src.collector import NewsCollector
from src.narrator import NewsNarrator
from src.editor import VideoEditor
from src.uploader import YouTubeUploader

from moviepy import AudioFileClip

# Force UTF-8 output encoding for Windows command line compatibility
import sys
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

def format_timestamp(seconds: float) -> str:
    """Formats float seconds into a YouTube-friendly MM:SS timestamp."""
    m = int(seconds // 60)
    s = int(seconds % 60)
    return f"{m:02d}:{s:02d}"

def generate_video_metadata(narrated_stories: List[Dict], target_date: datetime) -> Tuple[str, str, List[str]]:
    """
    Generates title, description, and tags for YouTube.
    Calculates exact chapter timestamps for each news category dynamically.
    """
    date_str = target_date.strftime("%B %d, %Y")
    title = f"Daily News Recap: {date_str} (General, Sports, Cinema, Science)"
    
    # Sort stories by category to align with video compiler ordering
    grouped_stories = {}
    for story in narrated_stories:
        cat = story["category"]
        if cat not in grouped_stories:
            grouped_stories[cat] = []
        grouped_stories[cat].append(story)
        
    description_lines = [
        f"Your automated daily news update for {date_str}.",
        "Stay informed with the top 10 stories in General, Sports, Cinema, and Science.",
        "",
        "TIMESTAMPS / CHAPTERS:",
    ]
    
    current_time = 0.0
    fade_duration = 0.5
    clip_count = 0
    
    for category, stories in grouped_stories.items():
        timestamp = format_timestamp(current_time)
        
        if category.lower() == "intro":
            description_lines.append(f"{timestamp} - Introduction")
        elif category.lower() == "outro":
            description_lines.append(f"{timestamp} - Conclusion")
        else:
            description_lines.append(f"{timestamp} - {category} News")
            
        # Transition slide (3.0s) only exists for standard categories
        if category.lower() not in ["intro", "outro"]:
            current_time += 3.0
            if clip_count > 0:
                current_time -= fade_duration
            clip_count += 1
            
        for story in stories:
            try:
                audio = AudioFileClip(story["audio_path"])
                current_time += audio.duration
                audio.close()
            except Exception:
                current_time += 15.0
            
            if clip_count > 0:
                current_time -= fade_duration
            clip_count += 1
                
    description_lines.extend([
        "",
        "Stories featured in today's video:",
    ])
    
    # List all news article headlines & citations
    for idx, story in enumerate(narrated_stories, 1):
        description_lines.append(f"{idx}. [{story['category']}] {story['headline']} (Source: {story['source']})")
        
    description_lines.extend([
        "",
        "---",
        "This video is automatically generated daily by an AI agent.",
        "Thank you for watching! Subscribe for your daily briefing.",
        "#news #dailynews #sports #cinema #science #automation"
    ])
    
    description = "\n".join(description_lines)
    tags = ["news", "daily news", "world news", "sports news", "entertainment", "science news", "automated", "ai agent"]
    
    return title, description, tags

async def main():
    parser = argparse.ArgumentParser(description="Automated Daily News Video Pipeline")
    parser.add_argument("--dry-run", action="store_true", help="Run the pipeline, generate video, but skip YouTube upload")
    parser.add_argument("--limit", type=int, default=0, help="Limit the number of stories per category (0 for config default)")
    parser.add_argument("--category", type=str, default=None, help="Filter to only run a specific category")
    parser.add_argument("--date", type=str, default=None, help="Custom date for the video (YYYY-MM-DD format)")
    parser.add_argument("--log-to-file", action="store_true", help="Redirect output to daily_run.log")
    args = parser.parse_args()

    project_root = os.path.dirname(os.path.abspath(__file__))
    config_path = os.path.join(project_root, "config.json")
    output_video_path = os.path.join(project_root, "assets", "output.mp4")

    # Redirect logging to file if requested (for running via pythonw.exe headlessly)
    if args.log_to_file:
        log_file = os.path.join(project_root, "daily_run.log")
        try:
            # Line-buffered UTF-8 log file
            log_file_obj = open(log_file, "w", encoding="utf-8", buffering=1)
            sys.stdout = log_file_obj
            sys.stderr = log_file_obj
        except Exception as e:
            print(f"Error redirecting logs: {e}", file=sys.__stderr__)

    # Check if disabled
    if os.path.exists(os.path.join(project_root, "disabled.txt")):
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Pipeline is disabled via disabled.txt. Exiting.")
        sys.exit(0)

    # Resolve target date
    if args.date:
        try:
            target_date = datetime.strptime(args.date, "%Y-%m-%d")
        except ValueError:
            print(f"Error: Invalid date format '{args.date}'. Must be YYYY-MM-DD.")
            sys.exit(1)
    else:
        target_date = datetime.now()

    date_str = target_date.strftime("%B %d, %Y")
    expected_title = f"Daily News Recap: {date_str} (General, Sports, Cinema, Science)"

    print(f"[{datetime.now().strftime('%H:%M:%S')}] Starting Automated News Pipeline for {date_str}...")

    # Early check to prevent duplicate uploads
    if not args.dry_run:
        try:
            uploader = YouTubeUploader(config_path)
            print(f"Checking if video with title '{expected_title}' already exists on YouTube...")
            if uploader.check_video_exists(expected_title):
                print(f"\n[SKIP] Video for {date_str} is already uploaded to YouTube. Exiting to prevent duplicates.")
                sys.exit(0)
            print("No duplicate video found. Proceeding with news collection.")
        except Exception as e:
            print(f"Early duplicate check failed/skipped: {e}. Proceeding anyway...")
    
    # 1. Gather News
    collector = NewsCollector(config_path)
    if args.limit > 0:
        collector.max_stories = args.limit
        
    all_news = collector.fetch_all()
    
    # Filter by specific category if requested
    if args.category:
        if args.category in all_news:
            all_news = {args.category: all_news[args.category]}
            print(f"Filtering run to category: {args.category}")
        else:
            print(f"Error: Category '{args.category}' not found in configuration.")
            sys.exit(1)
            
    # Check if we got any news
    total_stories = sum(len(stories) for stories in all_news.values())
    if total_stories == 0:
        print("No stories fetched from RSS feeds. Pipeline halted.")
        sys.exit(1)
        
    print(f"Total stories fetched for processing: {total_stories}")

    # 2. Narrate Stories (TTS Generation)
    print("\n" + "-"*50)
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Step 2: Synthesizing Narration...")
    narrator = NewsNarrator(config_path)
    narrated_stories = await narrator.process_stories(all_news, target_date=target_date)
    
    if not narrated_stories:
        print("TTS Narration failed for all stories. Pipeline halted.")
        sys.exit(1)
    print(f"Narration complete. Synthesized {len(narrated_stories)} stories successfully.")

    # 3. Compile Video
    print("\n" + "-"*50)
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Step 3: Compiling Video...")
    editor = VideoEditor(config_path)
    try:
        editor.build_video(narrated_stories, output_video_path)
    except Exception as e:
        print(f"Video Compilation failed: {e}")
        sys.exit(1)
        
    # 4. Generate Metadata & Upload
    print("\n" + "-"*50)
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Step 4: Generating Metadata & Uploading...")
    
    title, description, tags = generate_video_metadata(narrated_stories, target_date=target_date)
    
    print(f"\nGenerated Video Title: {title}")
    print("\nGenerated Video Chapters:")
    for line in description.split("\n"):
        if "TIMESTAMPS" in line or (len(line) > 5 and line[2] == ":" and "-" in line):
            print(f"  {line}")

    if args.dry_run:
        print("\n[DRY RUN MODE] Video generated successfully at assets/output.mp4.")
        print("Skipping YouTube upload.")
    else:
        try:
            uploader = YouTubeUploader(config_path)
            video_id = uploader.upload_video(output_video_path, title, description, tags)
            print(f"\nDaily News Pipeline successfully executed. Video uploaded: https://youtu.be/{video_id}")
        except Exception as e:
            print(f"\nYouTube Upload failed: {e}")
            print(f"The video was saved locally at: {output_video_path}")
            sys.exit(1)

    # 5. Clean up temporary files
    print("\n" + "-"*50)
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Step 5: Cleaning up temporary assets...")
    temp_dir = os.path.join(project_root, "assets", "temp")
    cleaned_count = 0
    if os.path.exists(temp_dir):
        for file in os.listdir(temp_dir):
            file_path = os.path.join(temp_dir, file)
            # Keep the test files but delete daily run cache (.mp3, .srt, .png)
            if file.startswith("story_") or file.startswith("transition_") or file.endswith(".m4a"):
                try:
                    os.remove(file_path)
                    cleaned_count += 1
                except Exception as e:
                    print(f"Could not remove temporary file {file}: {e}")
    print(f"Cleaned up {cleaned_count} temporary asset files.")
    print(f"[{datetime.now().strftime('%H:%M:%S')}] Pipeline execution complete!\n")

if __name__ == "__main__":
    # In python 3.8+, asyncio.run is standard
    try:
        # Wrap Tuple import
        from typing import Tuple
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nPipeline interrupted by user.")
        sys.exit(0)
