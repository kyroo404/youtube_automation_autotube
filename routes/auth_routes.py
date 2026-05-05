from flask import Blueprint, render_template, request, session, redirect, url_for, flash
from models import db, User

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/login")
def login():
    return render_template("login.html")


@auth_bp.route("/login/demo", methods=["POST"])
def demo_login():
    """Demo login — simulates Google OAuth for development."""
    name = request.form.get("name", "Sambhav")
    email = request.form.get("email", "sambhav@autotube.ai")

    # Check if user exists, create if not
    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(
            name=name,
            email=email,
            avatar=f"https://ui-avatars.com/api/?name={name}&background=7c3aed&color=fff&size=128",
            youtube_channel="@" + name.lower().replace(" ", ""),
        )
        db.session.add(user)
        db.session.commit()

    session["user_id"] = user.id
    session["user_name"] = user.name
    session["user_email"] = user.email
    session["user_avatar"] = user.avatar
    session["logged_in"] = True

    return redirect(url_for("dashboard.dashboard"))


@auth_bp.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("index"))
