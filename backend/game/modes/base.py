from abc import ABC, abstractmethod
from typing import Any


class GameMode(ABC):
    @property
    @abstractmethod
    def id(self) -> str:
        ...

    @property
    @abstractmethod
    def name(self) -> str:
        ...

    @property
    @abstractmethod
    def description(self) -> str:
        ...

    @property
    @abstractmethod
    def mode_type(self) -> str:
        """Frontend component type: 'abcd', 'type_title', 'type_both'"""
        ...

    @abstractmethod
    def generate_question(self, correct_song: dict, all_songs: list) -> dict:
        ...

    @abstractmethod
    def validate_answer(self, user_answer: Any, correct_song: dict) -> dict:
        ...

    def calculate_score(self, is_correct: bool, time_left: float, max_time: float) -> int:
        if not is_correct:
            return 0
        base = 1000
        time_bonus = int((time_left / max_time) * 1000)
        return base + time_bonus
