from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    avatar = db.Column(db.String(300), default="")
    youtube_channel = db.Column(db.String(200), default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    videos = db.relationship("Video", backref="user", lazy=True)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "avatar": self.avatar,
            "youtube_channel": self.youtube_channel,
            "created_at": self.created_at.isoformat(),
        }


class Video(db.Model):
    __tablename__ = "videos"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default="")
    tags = db.Column(db.String(500), default="")
    script = db.Column(db.Text, default="")
    research = db.Column(db.Text, default="")
    status = db.Column(db.String(20), default="draft")  # draft, generating, ready, uploaded
    thumbnail_text = db.Column(db.String(200), default="")
    character = db.Column(db.String(50), default="")
    voice = db.Column(db.String(50), default="")
    duration = db.Column(db.Integer, default=60)
    tone = db.Column(db.String(50), default="educational")
    video_path = db.Column(db.String(300), default="")
    audio_path = db.Column(db.String(300), default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "tags": self.tags,
            "script": self.script,
            "research": self.research,
            "status": self.status,
            "thumbnail_text": self.thumbnail_text,
            "character": self.character,
            "voice": self.voice,
            "duration": self.duration,
            "tone": self.tone,
            "created_at": self.created_at.isoformat(),
        }


class Suggestion(db.Model):
    __tablename__ = "suggestions"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)  # Optional, can be anonymous
    text = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), default="new")  # new, reviewed, implemented
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "text": self.text,
            "status": self.status,
            "created_at": self.created_at.isoformat(),
        }
