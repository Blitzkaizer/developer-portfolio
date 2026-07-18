import os
import json
import asyncio
import edge_tts
import re
import requests
from typing import List, Dict
from moviepy import AudioFileClip

class NewsNarrator:
    def __init__(self, config_path: str = None):
        if config_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            self.config_path = os.path.join(base_dir, "config.json")
        else:
            self.config_path = config_path

        self.provider = "edge-tts"
        self.voice = "en-US-BrianNeural"
        self.rate = "+0%"
        self.pitch = "+0Hz"
        self.elevenlabs_api_key = ""
        self.elevenlabs_voice_id = "21m00Tcm4TlvDq8ikWAM"
        self.load_config()
        
        # Output directory for voice and subtitles
        self.base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.temp_dir = os.path.join(self.base_dir, "assets", "temp")
        os.makedirs(self.temp_dir, exist_ok=True)

    def load_config(self):
        if os.path.exists(self.config_path):
            with open(self.config_path, "r", encoding="utf-8") as f:
                config = json.load(f)
                narration_config = config.get("narration", {})
                self.provider = narration_config.get("provider", "edge-tts")
                self.voice = narration_config.get("voice", "en-US-BrianNeural")
                self.rate = narration_config.get("rate", "+0%")
                self.pitch = narration_config.get("pitch", "+0Hz")
                self.elevenlabs_api_key = narration_config.get("elevenlabs_api_key", "")
                self.elevenlabs_voice_id = narration_config.get("elevenlabs_voice_id", "21m00Tcm4TlvDq8ikWAM")

    def clean_text_for_speech(self, text: str) -> str:
        """Cleans text of non-pronounceable symbols, brackets, or excessive punctuation."""
        # Replace common abbreviations or symbols that sound weird in TTS
        text = re.sub(r'https?://\S+', '', text)  # remove urls
        text = text.replace('"', "'")
        text = text.replace("...", ". ")
        text = text.replace(" - ", ". ")
        text = text.replace(" | ", ". ")
        # Clean extra spaces
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def get_first_sentences(self, text: str, num_sentences: int = 2) -> str:
        """Helper to get the first N sentences of a block of text."""
        sentences = re.split(r'(?<=[.!?])\s+', text)
        result = " ".join(sentences[:num_sentences])
        return result

    def format_script(self, story: Dict) -> str:
        """
        Formats news item into a spoken script.
        For Intro and Outro, reads the summary. For news stories, reads the headline.
        """
        category = story.get("category", "")
        if category.lower() in ["intro", "outro"]:
            script = self.clean_text_for_speech(story["summary"])
        else:
            script = self.clean_text_for_speech(story["headline"])
        
        # Clean up any trailing punctuation or issues
        script = self.clean_text_for_speech(script)
        if not script.endswith('.'):
            script += '.'
            
        return script

    def generate_linear_srt(self, text: str, duration: float) -> str:
        """Estimates subtitle timings linearly based on word counts and character lengths."""
        words = text.split()
        chunks = []
        chunk_size = 7  # 7-8 words per subtitle block for nice reading flow
        
        for i in range(0, len(words), chunk_size):
            chunks.append(" ".join(words[i:i+chunk_size]))
            
        lengths = [len(c) for c in chunks]
        total_len = sum(lengths)
        if total_len == 0:
            return ""
            
        srt_lines = []
        current_time = 0.0
        
        for idx, chunk in enumerate(chunks, 1):
            chunk_duration = (lengths[idx-1] / total_len) * duration
            start_time = current_time
            end_time = current_time + chunk_duration
            current_time = end_time
            
            def seconds_to_srt_time(sec):
                h = int(sec // 3600)
                m = int((sec % 3600) // 60)
                s = int(sec % 60)
                ms = int((sec % 1) * 1000)
                return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
                
            srt_lines.extend([
                str(idx),
                f"{seconds_to_srt_time(start_time)} --> {seconds_to_srt_time(end_time)}",
                chunk,
                ""
            ])
            
        return "\n".join(srt_lines)

    async def synthesize_story(self, story_id: str, script: str) -> Dict[str, str]:
        """Synthesizes text to speech and generates matching SRT subtitles."""
        audio_path = os.path.join(self.temp_dir, f"{story_id}.mp3")
        srt_path = os.path.join(self.temp_dir, f"{story_id}.srt")
        
        print(f"Generating audio for {story_id} ({len(script)} chars)...")
        
        # ElevenLabs Flow
        if self.provider == "elevenlabs" and self.elevenlabs_api_key:
            print(f"Using ElevenLabs voice {self.elevenlabs_voice_id}...")
            url = f"https://api.elevenlabs.io/v1/text-to-speech/{self.elevenlabs_voice_id}"
            headers = {
                "Accept": "audio/mpeg",
                "Content-Type": "application/json",
                "xi-api-key": self.elevenlabs_api_key
            }
            data = {
                "text": script,
                "model_id": "eleven_monolingual_v1",
                "voice_settings": {
                    "stability": 0.5,
                    "similarity_boost": 0.75
                }
            }
            try:
                response = requests.post(url, json=data, headers=headers, timeout=30)
                response.raise_for_status()
                with open(audio_path, "wb") as fp:
                    fp.write(response.content)
                
                # Check actual audio duration
                audio = AudioFileClip(audio_path)
                duration = audio.duration
                audio.close()
                
                # Generate srt file
                srt_content = self.generate_linear_srt(script, duration)
                with open(srt_path, "w", encoding="utf-8") as fp:
                    fp.write(srt_content)
                    
                return {
                    "audio": audio_path,
                    "srt": srt_path
                }
            except Exception as e:
                print(f"ElevenLabs failed: {e}. Falling back to edge-tts.")

        # Fallback / Default: edge-tts Flow
        communicate = edge_tts.Communicate(
            text=script, 
            voice=self.voice,
            rate=self.rate,
            pitch=self.pitch
        )
        
        submaker = edge_tts.SubMaker()
        
        with open(audio_path, "wb") as fp:
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    fp.write(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    submaker.feed(chunk)
        
        # Write SRT subtitles
        with open(srt_path, "w", encoding="utf-8") as fp:
            fp.write(submaker.get_srt())
            
        return {
            "audio": audio_path,
            "srt": srt_path
        }

    async def process_stories(self, category_stories: Dict[str, List[Dict]], target_date = None) -> List[Dict]:
        """
        Iterates over all categories and stories, formats scripts, 
        and runs the TTS synthesizer.
        Also dynamically injects welcoming Intro and closing Outro stories.
        """
        if target_date is None:
            from datetime import datetime
            target_date = datetime.now()
        date_str = target_date.strftime("%B %d, %Y")
        
        categories_present = [cat for cat, stories in category_stories.items() if stories]
        
        # Assemble injected stories
        injected_input = {}
        if categories_present:
            if len(categories_present) > 1:
                categories_str = ", ".join(categories_present[:-1]) + ", and " + categories_present[-1]
            else:
                categories_str = categories_present[0]
                
            intro_story = {
                "headline": f"Daily Briefing: {date_str}",
                "summary": f"Welcome to your daily news briefing for {date_str}. Here are today's top stories in {categories_str}.",
                "source": "Daily News Team",
                "category": "Intro"
            }
            injected_input["Intro"] = [intro_story]
            
            # Copy other categories
            for cat, stories in category_stories.items():
                injected_input[cat] = stories
                
            # Add outro
            outro_story = {
                "headline": "Thank You For Watching",
                "summary": "That is all for today's news recap. Subscribe to stay updated on the latest stories, and we will see you tomorrow.",
                "source": "Daily News Team",
                "category": "Outro"
            }
            injected_input["Outro"] = [outro_story]
            category_stories = injected_input

        all_narrated_stories = []
        
        # Counter for unique story IDs
        idx = 1
        
        for category, stories in category_stories.items():
            for story in stories:
                story_id = f"story_{idx:03d}"
                script = self.format_script(story)
                
                try:
                    paths = await self.synthesize_story(story_id, script)
                    
                    narrated_story = story.copy()
                    narrated_story["id"] = story_id
                    narrated_story["script"] = script
                    narrated_story["audio_path"] = paths["audio"]
                    narrated_story["srt_path"] = paths["srt"]
                    
                    all_narrated_stories.append(narrated_story)
                    idx += 1
                except Exception as e:
                    print(f"Failed to narrate {story_id}: {e}")
                    
        return all_narrated_stories

if __name__ == "__main__":
    from collector import NewsCollector
    
    async def test():
        collector = NewsCollector()
        news = collector.fetch_all()
        
        # Take just 1 story to test
        test_news = {}
        for cat, stories in news.items():
            if stories:
                test_news[cat] = [stories[0]]
                break
                
        narrator = NewsNarrator()
        narrated = await narrator.process_stories(test_news)
        print("\nNarration results:")
        if narrated:
            print(f"Generated ID: {narrated[0]['id']}")
            print(f"Script: {narrated[0]['script']}")
            print(f"Audio Path: {narrated[0]['audio_path']}")
            print(f"SRT Path: {narrated[0]['srt_path']}")
            
    asyncio.run(test())
