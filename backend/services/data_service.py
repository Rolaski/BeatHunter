import json
from pathlib import Path
from backend.models import Category

DATA_DIR = Path(__file__).resolve().parent.parent.parent / "data"
CATEGORIES_DIR = DATA_DIR / "categories"
SETTINGS_FILE = DATA_DIR / "settings.json"

DEFAULT_SETTINGS = {
    "timerDuration": 15,
    "roundsPerGame": 10,
}


class DataService:
    def __init__(self):
        CATEGORIES_DIR.mkdir(parents=True, exist_ok=True)
        if not SETTINGS_FILE.exists():
            self.save_settings(DEFAULT_SETTINGS)

    def get_categories(self) -> list:
        categories = []
        for file in sorted(CATEGORIES_DIR.glob("*.json")):
            with open(file, "r", encoding="utf-8") as f:
                data = json.load(f)
                categories.append(Category.from_dict(data))
        return categories

    def get_category(self, category_id: str):
        file = CATEGORIES_DIR / f"{category_id}.json"
        if not file.exists():
            return None
        with open(file, "r", encoding="utf-8") as f:
            return Category.from_dict(json.load(f))

    def save_category(self, category: Category):
        file = CATEGORIES_DIR / f"{category.id}.json"
        with open(file, "w", encoding="utf-8") as f:
            json.dump(category.to_dict(), f, ensure_ascii=False, indent=2)

    def delete_category(self, category_id: str) -> bool:
        file = CATEGORIES_DIR / f"{category_id}.json"
        if file.exists():
            file.unlink()
            return True
        return False

    def get_all_songs(self) -> list:
        """Get all songs with youtube IDs from all categories."""
        from backend.models import Song
        all_songs = []
        for cat in self.get_categories():
            for song in cat.songs:
                if song.youtube_id:
                    all_songs.append(song)
        return all_songs

    def find_song_globally(self, song_id: str):
        """Find a song by ID across all categories."""
        for cat in self.get_categories():
            song = next((s for s in cat.songs if s.id == song_id), None)
            if song:
                return song
        return None

    def get_settings(self) -> dict:
        if SETTINGS_FILE.exists():
            with open(SETTINGS_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        return DEFAULT_SETTINGS.copy()

    def save_settings(self, settings: dict):
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        with open(SETTINGS_FILE, "w", encoding="utf-8") as f:
            json.dump(settings, f, ensure_ascii=False, indent=2)
