from dataclasses import dataclass, field
import uuid


@dataclass
class Song:
    id: str
    title: str
    artist: str
    youtube_id: str
    start_at: int = 0
    duration: int = 15

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "artist": self.artist,
            "youtubeId": self.youtube_id,
            "startAt": self.start_at,
            "duration": self.duration,
        }

    @classmethod
    def from_dict(cls, data):
        return cls(
            id=data.get("id", str(uuid.uuid4())[:8]),
            title=data["title"],
            artist=data["artist"],
            youtube_id=data.get("youtubeId", ""),
            start_at=data.get("startAt", 0),
            duration=data.get("duration", 15),
        )


@dataclass
class Category:
    id: str
    name: str
    icon: str
    songs: list = field(default_factory=list)
    guess_field: str = "title"  # "title" (default) or "artist" (e.g. game name)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "icon": self.icon,
            "guessField": self.guess_field,
            "songs": [s.to_dict() if isinstance(s, Song) else s for s in self.songs],
        }

    @classmethod
    def from_dict(cls, data):
        return cls(
            id=data["id"],
            name=data["name"],
            icon=data.get("icon", "\U0001f3b5"),
            guess_field=data.get("guessField", "title"),
            songs=[Song.from_dict(s) for s in data.get("songs", [])],
        )
