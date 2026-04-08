from backend.game.modes.base import GameMode
from backend.services.fuzzy_match import fuzzy_match

STAGE_DURATIONS = [0.5, 1, 3, 8, 15]
STAGE_POINTS = [2000, 1500, 1000, 500, 250]


class ProgressiveMode(GameMode):
    @property
    def id(self) -> str:
        return "progressive"

    @property
    def name(self) -> str:
        return "Skad ta melodia"

    @property
    def description(self) -> str:
        return "Odsluchuj coraz dluzsze fragmenty i zgaduj jak najszybciej"

    @property
    def mode_type(self) -> str:
        return "progressive"

    def generate_question(self, correct_song: dict, all_songs: list) -> dict:
        return {
            "youtubeId": correct_song["youtubeId"],
            "startAt": correct_song["startAt"],
            "stages": STAGE_DURATIONS,
            "stagePoints": STAGE_POINTS,
        }

    def validate_answer(self, user_answer, correct_song: dict) -> dict:
        if isinstance(user_answer, dict):
            title_input = user_answer.get("title", "")
            artist_input = user_answer.get("artist", "")
        else:
            title_input = str(user_answer)
            artist_input = ""

        title_match = fuzzy_match(title_input, correct_song["title"]) if title_input else False
        artist_match = fuzzy_match(artist_input, correct_song["artist"]) if artist_input else False

        is_correct = title_match

        return {
            "correct": is_correct,
            "titleCorrect": title_match,
            "artistCorrect": artist_match,
            "correctAnswer": {
                "title": correct_song["title"],
                "artist": correct_song["artist"],
            },
        }

    def calculate_score(self, is_correct: bool, time_left: float, max_time: float, **kwargs) -> int:
        if not is_correct:
            return 0
        stage = kwargs.get("stage", 4)
        stage = max(0, min(stage, len(STAGE_POINTS) - 1))
        base = STAGE_POINTS[stage]
        if kwargs.get("artist_correct", False):
            base += 500
        return base
