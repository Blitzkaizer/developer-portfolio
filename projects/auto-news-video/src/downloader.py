import os
import requests
import re
import urllib.parse
from typing import Optional

class ImageDownloader:
    def __init__(self, temp_dir: str):
        self.temp_dir = temp_dir
        os.makedirs(self.temp_dir, exist_ok=True)
        self.session = requests.Session()
        # Custom user agent to comply with Wikipedia API guidelines
        self.session.headers.update({
            "User-Agent": "DailyNewsVideoAutomation/1.0 (navinkumar00796@gmail.com)"
        })

    def extract_search_terms(self, headline: str) -> str:
        """
        Heuristically extracts key proper nouns from the headline
        to form a viable Wikipedia search query.
        """
        # Clean headline of special quotes and symbols
        clean_headline = re.sub(r"['\"`‘’“”]", "", headline)
        words = clean_headline.split()
        proper_nouns = []
        
        for w in words:
            # Strip punctuation
            cleaned = re.sub(r'[^\w]', '', w)
            # Add capitalized words that are not common prepositions/fillers
            if cleaned and cleaned[0].isupper() and cleaned.lower() not in [
                "a", "the", "in", "on", "at", "for", "with", "by", "of", "and", "to", "from", "is", "are", "was", "were", "reported"
            ]:
                proper_nouns.append(cleaned)
                
        if len(proper_nouns) >= 2:
            return " ".join(proper_nouns[:3])
        elif proper_nouns:
            return proper_nouns[0]
            
        # Fallback: first 3 words of headline
        return " ".join(words[:3])

    def fetch_wikipedia_image_url(self, query: str) -> Optional[str]:
        """Queries Wikipedia API for a relevant page and gets its original image URL."""
        url = "https://en.wikipedia.org/w/api.php"
        params = {
            "action": "query",
            "format": "json",
            "generator": "search",
            "gsrsearch": query,
            "gsrlimit": 1,
            "prop": "pageimages",
            "piprop": "original",
            "pilicense": "any"
        }
        try:
            r = self.session.get(url, params=params, timeout=10)
            if r.status_code == 200:
                data = r.json()
                pages = data.get("query", {}).get("pages", {})
                for page_id, page_data in pages.items():
                    original = page_data.get("original", {})
                    if original:
                        return original.get("source")
        except Exception as e:
            print(f"Wikipedia API query failed for '{query}': {e}")
        return None

    def download_story_image(self, story_id: str, headline: str) -> Optional[str]:
        """
        Resolves a relevant image for the news story, downloads it,
        and returns the local file path.
        """
        query = self.extract_search_terms(headline)
        print(f"Searching image for '{headline}' -> Query terms: [{query}]")
        
        image_url = self.fetch_wikipedia_image_url(query)
        if not image_url:
            # Fallback search if combined terms failed (try first word/entity only)
            fallback_query = query.split()[0] if " " in query else query
            print(f"No image found. Trying fallback query: [{fallback_query}]")
            image_url = self.fetch_wikipedia_image_url(fallback_query)

        if not image_url:
            print(f"No matching image found on Wikipedia for story {story_id}.")
            return None

        # Determine file extension
        ext = ".jpg"
        if ".png" in image_url.lower():
            ext = ".png"
        elif ".jpeg" in image_url.lower():
            ext = ".jpeg"
            
        dest_path = os.path.join(self.temp_dir, f"{story_id}_bg{ext}")
        
        print(f"Downloading image from: {image_url}")
        try:
            r = self.session.get(image_url, timeout=15)
            r.raise_for_status()
            with open(dest_path, "wb") as f:
                f.write(r.content)
            print(f"Successfully saved image for {story_id} to {dest_path}")
            return dest_path
        except Exception as e:
            print(f"Failed to download image from {image_url}: {e}")
            return None

if __name__ == "__main__":
    # Local quick test
    downloader = ImageDownloader("../assets/temp")
    path = downloader.download_story_image("test_001", "Shai Gilgeous-Alexander leading Thunder to NBA finals")
    print(f"Saved path: {path}")
