"""
API Routes — JSON endpoints for the content generation pipeline.
Called by the frontend JavaScript during the wizard flow.
"""

from flask import Blueprint, request, jsonify, session
from models import db, Video
from services.llm_service import llm

api_bp = Blueprint("api", __name__)


def require_login():
    if not session.get("logged_in"):
        return jsonify({"error": "Not authenticated"}), 401
    return None


@api_bp.route("/research", methods=["POST"])
def research():
    """Step 1: Research a topic using the LLM."""
    auth_error = require_login()
    if auth_error:
        return auth_error

    data = request.get_json()
    topic = data.get("topic", "")
    niche = data.get("niche", "general")

    if not topic:
        return jsonify({"error": "Topic is required"}), 400

    result = llm.research_topic(topic, niche)
    return jsonify({
        "success": True,
        "research": result,
        "ai_powered": llm.is_available(),
    })


@api_bp.route("/generate-script", methods=["POST"])
def generate_script():
    """Step 2: Generate a script from research data."""
    auth_error = require_login()
    if auth_error:
        return auth_error

    data = request.get_json()
    topic = data.get("topic", "")
    research_data = data.get("research", {})
    tone = data.get("tone", "educational")
    duration = data.get("duration", 60)

    if not topic:
        return jsonify({"error": "Topic is required"}), 400

    result = llm.generate_script(topic, research_data, tone, duration)
    return jsonify({
        "success": True,
        "script": result,
        "ai_powered": llm.is_available(),
    })


@api_bp.route("/generate-voice", methods=["POST"])
def generate_voice():
    """Step 3: Generate TTS audio from script."""
    auth_error = require_login()
    if auth_error:
        return auth_error

    data = request.get_json()
    script_text = data.get("script", "")
    voice = data.get("voice", "en-female-calm")

    if not script_text:
        return jsonify({"error": "Script text is required"}), 400

    try:
        from gtts import gTTS
        import time

        # Clean script for TTS (remove markers)
        clean_text = script_text.replace("[PAUSE]", "...").replace("[", "").replace("]", "")

        # Generate audio
        filename = f"voice_{int(time.time())}.mp3"
        filepath = f"static/uploads/audio/{filename}"
        tts = gTTS(text=clean_text, lang="en", slow=False)
        tts.save(filepath)

        return jsonify({
            "success": True,
            "audio_url": f"/static/uploads/audio/{filename}",
        })
    except Exception as e:
        return jsonify({
            "success": True,
            "audio_url": "",
            "demo_mode": True,
            "message": f"Voice generation simulated. Install gTTS for real audio. Error: {str(e)}",
        })


@api_bp.route("/save-video", methods=["POST"])
def save_video():
    """Save a generated video project to the database."""
    auth_error = require_login()
    if auth_error:
        return auth_error

    data = request.get_json()
    user_id = session.get("user_id")

    video = Video(
        user_id=user_id,
        title=data.get("title", "Untitled Video"),
        description=data.get("description", ""),
        tags=",".join(data.get("tags", [])) if isinstance(data.get("tags"), list) else data.get("tags", ""),
        script=data.get("script", ""),
        research=str(data.get("research", "")),
        status="ready",
        thumbnail_text=data.get("thumbnail_text", ""),
        character=data.get("character", ""),
        voice=data.get("voice", ""),
        duration=data.get("duration", 60),
        tone=data.get("tone", "educational"),
        audio_path=data.get("audio_url", ""),
    )
    try:
        db.session.add(video)
        db.session.commit()
        return jsonify({"success": True, "video_id": video.id})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@api_bp.route("/suggest", methods=["POST"])
def submit_suggestion():
    data = request.json
    text = data.get("text", "").strip()

    if not text:
        return jsonify({"error": "Suggestion text is required"}), 400

    from models import Suggestion, db
    
    # Check if user is logged in
    user_id = session.get("user_id")
    
    suggestion = Suggestion(
        user_id=user_id,
        text=text
    )

    try:
        db.session.add(suggestion)
        db.session.commit()
        return jsonify({"success": True, "message": "Suggestion saved successfully"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@api_bp.route("/videos", methods=["GET"])
def get_videos():
    """Get all videos for the current user."""
    auth_error = require_login()
    if auth_error:
        return auth_error

    user_id = session.get("user_id")
    videos = Video.query.filter_by(user_id=user_id).order_by(Video.created_at.desc()).all()
    return jsonify({
        "success": True,
        "videos": [v.to_dict() for v in videos],
    })


@api_bp.route("/videos/<int:video_id>", methods=["GET"])
def get_video(video_id):
    """Get a specific video."""
    auth_error = require_login()
    if auth_error:
        return auth_error

    video = Video.query.get_or_404(video_id)
    return jsonify({"success": True, "video": video.to_dict()})
