from backend.game.modes.base import GameMode
from backend.services.fuzzy_match import fuzzy_match


class TypeTitleMode(GameMode):
    @property
    def id(self) -> str:
        return "type_title"

    @property
    def name(self) -> str:
        return "Wpisz tytul"

    @property
    def description(self) -> str:
        return "Wyswietlamy artyste, Ty wpisujesz tytul utworu"

    @property
    def mode_type(self) -> str:
        return "type_title"

    def generate_question(self, correct_song: dict, all_songs: list) -> dict:
        return {
            "youtubeId": correct_song["youtubeId"],
            "startAt": correct_song["startAt"],
            "duration": correct_song["duration"],
            "artist": correct_song["artist"],
        }

    def validate_answer(self, user_answer, correct_song: dict) -> dict:
        title_match = fuzzy_match(str(user_answer), correct_song["title"])
        return {
            "correct": title_match,
            "correctAnswer": {
                "title": correct_song["title"],
                "artist": correct_song["artist"],
            },
        }
