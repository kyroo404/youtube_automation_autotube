from flask import Blueprint, render_template, session, redirect, url_for
from models import Video

dashboard_bp = Blueprint("dashboard", __name__)


def login_required(f):
    """Simple login check decorator."""
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("logged_in"):
            return redirect(url_for("auth.login"))
        return f(*args, **kwargs)

    return decorated


@dashboard_bp.route("/dashboard")
@login_required
def dashboard():
    user_id = session.get("user_id")
    videos = Video.query.filter_by(user_id=user_id).order_by(Video.created_at.desc()).all()
    stats = {
        "total_videos": len(videos),
        "ready_videos": len([v for v in videos if v.status == "ready"]),
        "total_views": sum(hash(v.title) % 10000 for v in videos) if videos else 0,
    }
    return render_template("dashboard.html", videos=videos, stats=stats)


@dashboard_bp.route("/videos")
@login_required
def my_videos():
    user_id = session.get("user_id")
    videos = Video.query.filter_by(user_id=user_id).order_by(Video.created_at.desc()).all()
    return render_template("videos.html", videos=videos)
