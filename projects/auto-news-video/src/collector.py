import feedparser
import json
import re
import os
import html
from typing import List, Dict

class NewsCollector:
    def __init__(self, config_path: str = None):
        # Resolve config path relative to the script's root directory if not specified
        if config_path is None:
            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            self.config_path = os.path.join(base_dir, "config.json")
        else:
            self.config_path = config_path
            
        self.categories = {}
        self.max_stories = 10
        self.load_config()

    def load_config(self):
        if os.path.exists(self.config_path):
            with open(self.config_path, "r", encoding="utf-8") as f:
                config = json.load(f)
                self.categories = config.get("categories", {})
                self.max_stories = config.get("video", {}).get("max_stories_per_category", 10)
        else:
            # Fallback defaults
            self.categories = {
                "General": "https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en",
                "Sports": "https://news.google.com/news/rss/headlines/section/topic/SPORTS?hl=en-US&gl=US&ceid=US:en",
                "Cinema": "https://news.google.com/news/rss/headlines/section/topic/ENTERTAINMENT?hl=en-US&gl=US&ceid=US:en",
                "Science": "https://news.google.com/news/rss/headlines/section/topic/SCIENCE?hl=en-US&gl=US&ceid=US:en"
            }

    def clean_html(self, raw_html: str) -> str:
        if not raw_html:
            return ""
        # Remove HTML tags
        clean_text = re.sub(r'<[^>]+>', '', raw_html)
        # Decode HTML entities (e.g. &amp;, &quot;)
        clean_text = html.unescape(clean_text)
        # Normalize spaces
        clean_text = re.sub(r'\s+', ' ', clean_text).strip()
        return clean_text

    def extract_source(self, title: str) -> tuple:
        """
        Extracts news source from title if formatted like 'Headline - Source'
        or 'Headline | Source'
        """
        match = re.search(r' - ([^-]+)$', title)
        if match:
            source = match.group(1).strip()
            headline = title[:match.start()].strip()
            return headline, source
        
        match = re.search(r' \| ([^|]+)$', title)
        if match:
            source = match.group(1).strip()
            headline = title[:match.start()].strip()
            return headline, source
            
        return title, "News"

    def fetch_category_news(self, category: str, feed_url: str) -> List[Dict]:
        print(f"Fetching news for category: {category} from {feed_url}...")
        try:
            feed = feedparser.parse(feed_url)
            stories = []
            
            for entry in feed.entries[:self.max_stories]:
                raw_title = entry.get("title", "")
                headline, source = self.extract_source(raw_title)
                
                # Extract summary and clean it
                summary_raw = entry.get("summary", entry.get("description", ""))
                summary = self.clean_html(summary_raw)
                
                # If summary is empty or just duplicates the title, make it a generic string
                if not summary or summary.lower() == raw_title.lower():
                    summary = f"Latest updates on {headline} from {source}."
                
                # Limit summary length if it's too long
                if len(summary) > 250:
                    summary = summary[:247] + "..."

                stories.append({
                    "headline": headline,
                    "source": source,
                    "summary": summary,
                    "link": entry.get("link", ""),
                    "category": category
                })
                
            print(f"Successfully fetched {len(stories)} stories for {category}.")
            return stories
        except Exception as e:
            print(f"Error fetching news for {category}: {e}")
            return []

    def fetch_all(self) -> Dict[str, List[Dict]]:
        all_news = {}
        for category, url in self.categories.items():
            all_news[category] = self.fetch_category_news(category, url)
        return all_news

if __name__ == "__main__":
    # Test script locally
    collector = NewsCollector()
    results = collector.fetch_all()
    print("\nSample Output:")
    for cat, stories in results.items():
        print(f"\n--- {cat} ({len(stories)} stories) ---")
        if stories:
            print(f"Top Story: {stories[0]['headline']} [Source: {stories[0]['source']}]")
            print(f"Summary: {stories[0]['summary']}")
