import re
import uuid
from flask import Blueprint, jsonify, request
from backend.services.data_service import DataService
from backend.models import Category, Song

admin_bp = Blueprint("admin", __name__)
data_service = DataService()


def extract_youtube_id(url_or_id: str) -> str:
    """Extract YouTube video ID from URL or return as-is if already an ID."""
    patterns = [
        r"(?:youtube\.com/watch\?v=|youtu\.be/|youtube\.com/embed/)([a-zA-Z0-9_-]{11})",
    ]
    for pattern in patterns:
        match = re.search(pattern, url_or_id)
        if match:
            return match.group(1)
    return url_or_id.strip()


@admin_bp.route("/categories", methods=["POST"])
def create_category():
    data = request.json
    cat_id = data.get("id") or re.sub(r"[^a-z0-9-]", "-", data["name"].lower().strip())
    cat_id = re.sub(r"-+", "-", cat_id).strip("-")
    category = Category(id=cat_id, name=data["name"], icon=data.get("icon", "\U0001f3b5"), guess_field=data.get("guessField", "title"), songs=[])
    data_service.save_category(category)
    return jsonify(category.to_dict()), 201


@admin_bp.route("/categories/<category_id>", methods=["PUT"])
def update_category(category_id):
    category = data_service.get_category(category_id)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    data = request.json
    category.name = data.get("name", category.name)
    category.icon = data.get("icon", category.icon)
    category.guess_field = data.get("guessField", category.guess_field)
    data_service.save_category(category)
    return jsonify(category.to_dict())


@admin_bp.route("/categories/<category_id>", methods=["DELETE"])
def delete_category(category_id):
    if data_service.delete_category(category_id):
        return jsonify({"success": True})
    return jsonify({"error": "Category not found"}), 404


@admin_bp.route("/songs/<category_id>", methods=["POST"])
def add_song(category_id):
    category = data_service.get_category(category_id)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    data = request.json
    song = Song(
        id=str(uuid.uuid4())[:8],
        title=data["title"],
        artist=data["artist"],
        youtube_id=extract_youtube_id(data.get("youtubeId", "")),
        start_at=data.get("startAt", 0),
        duration=data.get("duration", 15),
    )
    category.songs.append(song)
    data_service.save_category(category)
    return jsonify(song.to_dict()), 201


@admin_bp.route("/songs/<category_id>/<song_id>", methods=["PUT"])
def update_song(category_id, song_id):
    category = data_service.get_category(category_id)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    song = next((s for s in category.songs if s.id == song_id), None)
    if not song:
        return jsonify({"error": "Song not found"}), 404
    data = request.json
    song.title = data.get("title", song.title)
    song.artist = data.get("artist", song.artist)
    if "youtubeId" in data:
        song.youtube_id = extract_youtube_id(data["youtubeId"])
    song.start_at = data.get("startAt", song.start_at)
    song.duration = data.get("duration", song.duration)
    data_service.save_category(category)
    return jsonify(song.to_dict())


@admin_bp.route("/songs/<category_id>/<song_id>", methods=["DELETE"])
def delete_song(category_id, song_id):
    category = data_service.get_category(category_id)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    category.songs = [s for s in category.songs if s.id != song_id]
    data_service.save_category(category)
    return jsonify({"success": True})


@admin_bp.route("/export/<category_id>", methods=["GET"])
def export_category(category_id):
    category = data_service.get_category(category_id)
    if not category:
        return jsonify({"error": "Category not found"}), 404
    return jsonify(category.to_dict())


@admin_bp.route("/import", methods=["POST"])
def import_category():
    data = request.json
    category = Category.from_dict(data)
    data_service.save_category(category)
    return jsonify(category.to_dict()), 201
