from backend.game.modes.base import GameMode
from backend.game.modes.abcd import ABCDMode
from backend.game.modes.type_title import TypeTitleMode
from backend.game.modes.type_both import TypeBothMode
from backend.game.modes.progressive import ProgressiveMode

_modes: dict = {}


def register_mode(mode: GameMode):
    _modes[mode.id] = mode


def get_mode(mode_id: str):
    return _modes.get(mode_id)


def get_all_modes() -> list:
    return [
        {"id": m.id, "name": m.name, "description": m.description, "type": m.mode_type}
        for m in _modes.values()
    ]


register_mode(ABCDMode())
register_mode(TypeTitleMode())
register_mode(TypeBothMode())
register_mode(ProgressiveMode())
