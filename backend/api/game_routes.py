import random
from flask import Blueprint, jsonify, request
from backend.services.data_service import DataService
from backend.game.registry import get_mode, get_all_modes

game_bp = Blueprint("game", __name__)
data_service = DataService()


@game_bp.route("/categories", methods=["GET"])
def list_categories():
    categories = data_service.get_categories()
    return jsonify([
        {"id": c.id, "name": c.name, "icon": c.icon, "songCount": len(c.songs), "guessField": c.guess_field}
        for c in categories
    ])


@game_bp.route("/categories/<category_id>", methods=["GET"])
def get_category(category_id):
    category = data_service.get_category(category_id)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    return jsonify(category.to_dict())


@game_bp.route("/modes", methods=["GET"])
def list_modes():
    return jsonify(get_all_modes())


def _get_songs_for_category(category_id):
    """Get all songs (with youtube IDs) for a category, or all categories if 'all'."""
    if category_id == "all":
        return data_service.get_all_songs()
    category = data_service.get_category(category_id)
    if not category:
        return None
    return [s for s in category.songs if s.youtube_id]


def _find_song(category_id, song_id):
    """Find a song by ID in a category, or globally if 'all'."""
    if category_id == "all":
        return data_service.find_song_globally(song_id)
    category = data_service.get_category(category_id)
    if not category:
        return None
    return next((s for s in category.songs if s.id == song_id), None)


@game_bp.route("/question", methods=["POST"])
def generate_question():
    data = request.json
    mode_id = data.get("modeId")
    category_id = data.get("categoryId")
    exclude_ids = data.get("excludeIds", [])

    mode = get_mode(mode_id)
    if not mode:
        return jsonify({"error": "Invalid mode"}), 400

    all_songs = _get_songs_for_category(category_id)
    if all_songs is None:
        return jsonify({"error": "Category not found"}), 404

    available = [s for s in all_songs if s.id not in exclude_ids and s.youtube_id]
    if not available:
        return jsonify({"error": "No more songs available", "noMore": True}), 400

    correct = random.choice(available)
    all_songs_dicts = [s.to_dict() for s in all_songs]
    correct_dict = correct.to_dict()

    # Determine guessField for the category
    guess_field = "title"
    if category_id == "all":
        # For "all", find which category this song belongs to
        for cat in data_service.get_categories():
            if any(s.id == correct.id for s in cat.songs):
                guess_field = cat.guess_field
                break
    else:
        cat = data_service.get_category(category_id)
        if cat:
            guess_field = cat.guess_field

    question = mode.generate_question(correct_dict, all_songs_dicts)
    question["songId"] = correct.id
    question["guessField"] = guess_field
    return jsonify(question)


@game_bp.route("/validate", methods=["POST"])
def validate_answer():
    data = request.json
    mode_id = data.get("modeId")
    category_id = data.get("categoryId")
    song_id = data.get("songId")
    answer = data.get("answer")
    time_left = float(data.get("timeLeft", 0))
    max_time = float(data.get("maxTime", 30))
    stage = data.get("stage")  # for progressive mode

    mode = get_mode(mode_id)
    if not mode:
        return jsonify({"error": "Invalid mode"}), 400

    song = _find_song(category_id, song_id)
    if not song:
        return jsonify({"error": "Song not found"}), 404

    song_dict = song.to_dict()
    guess_field = data.get("guessField", "title")

    # For artist-guess categories (e.g. games): swap title<->artist so existing
    # validation logic ("match title") actually matches the artist (game name).
    if guess_field == "artist":
        song_dict = dict(song_dict)
        song_dict["title"], song_dict["artist"] = song_dict["artist"], song_dict["title"]
        # Also swap answer fields for type_both
        if mode_id == "type_both" and isinstance(answer, dict):
            answer = {"title": answer.get("artist", ""), "artist": answer.get("title", "")}

    result = mode.validate_answer(answer, song_dict)

    # Swap back the correctAnswer labels for display
    if guess_field == "artist":
        ca = result.get("correctAnswer", {})
        ca["title"], ca["artist"] = ca.get("artist", ""), ca.get("title", "")

    if mode_id == "progressive":
        score = mode.calculate_score(
            result["correct"], 0, 1,
            stage=stage if stage is not None else 4,
            artist_correct=result.get("artistCorrect", False),
        )
    elif mode_id == "type_both":
        title_correct = result.get("titleCorrect", False)
        artist_correct = result.get("artistCorrect", False)
        score = mode.calculate_score(
            result["correct"], time_left, max_time,
            title_correct=title_correct, artist_correct=artist_correct,
        )
    else:
        score = mode.calculate_score(result["correct"], time_left, max_time)

    result["score"] = score
    return jsonify(result)


@game_bp.route("/settings", methods=["GET"])
def get_settings():
    return jsonify(data_service.get_settings())


@game_bp.route("/settings", methods=["PUT"])
def update_settings():
    settings = request.json
    data_service.save_settings(settings)
    return jsonify(settings)
