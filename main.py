from flask import Flask, render_template, request, redirect, url_for, flash
from flask_bcrypt import Bcrypt
from flask_login import LoginManager, login_user, login_required, logout_user, UserMixin
from models import db, User, Season
import os
from dotenv import load_dotenv


load_dotenv()

app = Flask(__name__)
app.secret_key = "secret"

app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv("DATABASE_URL") 
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)
bcrypt = Bcrypt(app)

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = "login"


# ========================
# Flask-Login wrapper
# ========================
class UserLogin(UserMixin):
    def __init__(self, user):
        self.id = user.id
        self.email = user.email

@login_manager.user_loader
def load_user(user_id):
    user = User.query.get(int(user_id))
    if user:
        return UserLogin(user)
    return None


# ========================
# CREATE TABLE (ครั้งแรก)
# ========================
with app.app_context():
    db.create_all()


# ========================
# ROUTES
# ========================

@app.route('/')
def index():
    return render_template('index.html')


# REGISTER
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')

        if not email or not password:
            flash("Fill all fields", "error")
            return redirect(url_for('register'))

        existing = User.query.filter_by(email=email).first()
        if existing:
            flash("Email already exists", "error")
            return redirect(url_for('register'))

        hashed = bcrypt.generate_password_hash(password).decode('utf-8')

        user = User(email=email, password=hashed)
        db.session.add(user)
        db.session.commit()

        flash("Registered!", "success")
        return redirect(url_for('login'))

    return render_template('registers/registers.html')


# LOGIN
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')

        user = User.query.filter_by(email=email).first()

        if user and bcrypt.check_password_hash(user.password, password):
            login_user(UserLogin(user))
            return redirect(url_for('show_seasons'))

        flash("Invalid login", "error")
        return redirect(url_for('login'))

    return render_template('login/login.html')


# LOGOUT
@app.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))


# SEASONS
@app.route('/seasons')
@login_required
def show_seasons():
    seasons = Season.query.all()
    return render_template('season/seasons.html', seasons=seasons)


# ADD
@app.route('/add', methods=['GET', 'POST'])
@login_required
def add():
    if request.method == 'POST':
        try:
            season = Season(
                name=request.form.get('name'),
                from_date=request.form.get('from_date'),
                to_date=request.form.get('to_date'),
                episodes=int(request.form.get('episodes', 0))
            )
            db.session.add(season)
            db.session.commit()
            flash("Added!", "success")
        except:
            flash("Error adding season", "error")

        return redirect(url_for('show_seasons'))

    return render_template('add/add.html')


# EDIT
@app.route('/edit/<int:season_id>', methods=['GET', 'POST'])
@login_required
def edit(season_id):
    season = Season.query.get_or_404(season_id)
    if request.method == 'POST':
        try:
            season.name = request.form.get('name')
            season.from_date = request.form.get('from_date')
            season.to_date = request.form.get('to_date')
            season.episodes = int(request.form.get('episodes', 0))
            db.session.commit()
            flash("Updated!", "success")
            return redirect(url_for('show_seasons'))
        except:
            flash("Error updating season", "error")
    return render_template('edit/edit.html', season=season)


# DELETE
@app.route('/delete/<int:season_id>', methods=['POST'])
@login_required
def delete(season_id):
    season = Season.query.get_or_404(season_id)
    try:
        db.session.delete(season)
        db.session.commit()
        flash("Deleted!", "success")
    except:
        flash("Error deleting season", "error")
    return redirect(url_for('show_seasons'))