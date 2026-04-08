import random
from backend.game.modes.base import GameMode


class ABCDMode(GameMode):
    @property
    def id(self) -> str:
        return "abcd"

    @property
    def name(self) -> str:
        return "ABCD"

    @property
    def description(self) -> str:
        return "Posluchaj fragmentu i wybierz poprawna odpowiedz z 4 opcji"

    @property
    def mode_type(self) -> str:
        return "abcd"

    def generate_question(self, correct_song: dict, all_songs: list) -> dict:
        others = [s for s in all_songs if s["id"] != correct_song["id"]]
        wrong = random.sample(others, min(3, len(others)))
        options = [
            {"id": correct_song["id"], "title": correct_song["title"], "artist": correct_song["artist"]}
        ]
        for s in wrong:
            options.append({"id": s["id"], "title": s["title"], "artist": s["artist"]})
        random.shuffle(options)

        return {
            "youtubeId": correct_song["youtubeId"],
            "startAt": correct_song["startAt"],
            "duration": correct_song["duration"],
            "options": options,
        }

    def validate_answer(self, user_answer, correct_song: dict) -> dict:
        is_correct = user_answer == correct_song["id"]
        return {
            "correct": is_correct,
            "correctAnswer": {
                "title": correct_song["title"],
                "artist": correct_song["artist"],
            },
        }
