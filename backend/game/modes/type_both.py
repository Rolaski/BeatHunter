from backend.game.modes.base import GameMode
from backend.services.fuzzy_match import fuzzy_match


class TypeBothMode(GameMode):
    @property
    def id(self) -> str:
        return "type_both"

    @property
    def name(self) -> str:
        return "Wpisz artyste i tytul"

    @property
    def description(self) -> str:
        return "Wpisz artyste i tytul — podwojne punkty za pelna odpowiedz"

    @property
    def mode_type(self) -> str:
        return "type_both"

    def generate_question(self, correct_song: dict, all_songs: list) -> dict:
        return {
            "youtubeId": correct_song["youtubeId"],
            "startAt": correct_song["startAt"],
            "duration": correct_song["duration"],
        }

    def validate_answer(self, user_answer, correct_song: dict) -> dict:
        title_input = user_answer.get("title", "") if isinstance(user_answer, dict) else ""
        artist_input = user_answer.get("artist", "") if isinstance(user_answer, dict) else ""

        title_match = fuzzy_match(title_input, correct_song["title"])
        artist_match = fuzzy_match(artist_input, correct_song["artist"])

        return {
            "correct": title_match or artist_match,
            "titleCorrect": title_match,
            "artistCorrect": artist_match,
            "correctAnswer": {
                "title": correct_song["title"],
                "artist": correct_song["artist"],
            },
        }

    def calculate_score(self, is_correct: bool, time_left: float, max_time: float, **kwargs) -> int:
        title_correct = kwargs.get("title_correct", False)
        artist_correct = kwargs.get("artist_correct", False)
        if not title_correct and not artist_correct:
            return 0
        base = 0
        if title_correct:
            base += 1000
        if artist_correct:
            base += 1000
        time_bonus = int((time_left / max_time) * base)
        return base + time_bonus
