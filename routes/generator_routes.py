from flask import Blueprint, render_template, session, redirect, url_for

generator_bp = Blueprint("generator", __name__)


def login_required(f):
    from functools import wraps

    @wraps(f)
    def decorated(*args, **kwargs):
        if not session.get("logged_in"):
            return redirect(url_for("auth.login"))
        return f(*args, **kwargs)

    return decorated


@generator_bp.route("/create")
@login_required
def create():
    return render_template("generator.html")
