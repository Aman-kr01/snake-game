from flask import Flask, request, jsonify, session, render_template, send_from_directory
from flask_cors import CORS
import sqlite3
import os
import hashlib
import secrets
from datetime import datetime

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Set secret key for session management
app.secret_key = secrets.token_hex(16)

# Database setup
DATABASE = 'snake_game.db'

def get_db():
    """Get database connection"""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Initialize database tables"""
    if not os.path.exists(DATABASE):
        conn = get_db()
        # Create users table
        conn.execute('''
            CREATE TABLE users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        # Create scores table
        conn.execute('''
            CREATE TABLE scores (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                score INTEGER NOT NULL,
                played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        conn.commit()
        conn.close()
        print("Database initialized successfully!")

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

@app.route('/')
def index():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/static/<path:filename>')
def serve_static(filename):
    """Serve static files"""
    return send_from_directory('static', filename)

@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user"""
    try:
        data = request.get_json()
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')

        if not username or not email or not password:
            return jsonify({'success': False, 'message': 'All fields are required'}), 400

        # Check if username or email already exists
        conn = get_db()
        existing_user = conn.execute(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            (username, email)
        ).fetchone()

        if existing_user:
            conn.close()
            return jsonify({'success': False, 'message': 'Username or email already exists'}), 409

        # Hash password and insert user
        password_hash = hash_password(password)
        conn.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            (username, email, password_hash)
        )
        conn.commit()
        conn.close()

        return jsonify({'success': True, 'message': 'Registration successful!'}), 201

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    """Login user"""
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')

        if not username or not password:
            return jsonify({'success': False, 'message': 'Username and password are required'}), 400

        # Get user from database
        conn = get_db()
        user = conn.execute(
            'SELECT * FROM users WHERE username = ?',
            (username,)
        ).fetchone()

        if not user:
            conn.close()
            return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

        # Verify password
        if user['password_hash'] != hash_password(password):
            conn.close()
            return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

        # Set session
        session['user_id'] = user['id']
        session['username'] = user['username']

        # Get user's last score
        last_score = conn.execute(
            'SELECT score FROM scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 1',
            (user['id'],)
        ).fetchone()

        conn.close()

        return jsonify({
            'success': True,
            'message': 'Login successful!',
            'user': {
                'id': user['id'],
                'username': user['username'],
                'last_score': last_score['score'] if last_score else 0
            }
        }), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    """Logout user"""
    session.pop('user_id', None)
    session.pop('username', None)
    return jsonify({'success': True, 'message': 'Logout successful!'}), 200

@app.route('/api/save_score', methods=['POST'])
def save_score():
    """Save user's game score"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'User not logged in'}), 401

        data = request.get_json()
        score = data.get('score')

        if score is None:
            return jsonify({'success': False, 'message': 'Score is required'}), 400

        user_id = session['user_id']

        conn = get_db()
        conn.execute(
            'INSERT INTO scores (user_id, score) VALUES (?, ?)',
            (user_id, score)
        )
        conn.commit()
        conn.close()

        return jsonify({'success': True, 'message': 'Score saved successfully!'}), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get_last_score', methods=['GET'])
def get_last_score():
    """Get user's last score"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'User not logged in'}), 401

        user_id = session['user_id']

        conn = get_db()
        last_score = conn.execute(
            'SELECT score FROM scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 1',
            (user_id,)
        ).fetchone()
        conn.close()

        return jsonify({
            'success': True,
            'last_score': last_score['score'] if last_score else 0
        }), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/get_user_info', methods=['GET'])
def get_user_info():
    """Get current user info"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'User not logged in'}), 401

        user_id = session['user_id']
        username = session['username']

        conn = get_db()
        last_score = conn.execute(
            'SELECT score FROM scores WHERE user_id = ? ORDER BY played_at DESC LIMIT 1',
            (user_id,)
        ).fetchone()
        conn.close()

        return jsonify({
            'success': True,
            'user': {
                'id': user_id,
                'username': username,
                'last_score': last_score['score'] if last_score else 0
            }
        }), 200

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000)
