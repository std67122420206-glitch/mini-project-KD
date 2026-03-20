from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# ========================
# User Model
# ========================
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)

# ========================
# Season Model
# ========================
class Season(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    from_date = db.Column(db.String(50))
    to_date = db.Column(db.String(50))
    episodes = db.Column(db.Integer)