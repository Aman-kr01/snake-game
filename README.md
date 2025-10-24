# Snake Game Website

A complete Snake game built as a web application with HTML, CSS, JavaScript, and Python Flask backend with user authentication and score persistence.

## Features

- **User Authentication**: Register and login system
- **Score Persistence**: User's game scores are saved to database
- **Responsive Design**: Works on desktop and mobile devices
- **Game Controls**: Arrow keys or WASD keys
- **Reset Functionality**: Reset game after game over
- **Last Score Display**: Shows user's previous high score

## Files Structure

```
snake game/
├── app.py              # Flask backend server
├── requirements.txt     # Python dependencies
├── templates/
│   └── index.html      # Main HTML template
├── static/
│   ├── style.css       # CSS styling
│   └── script.js       # JavaScript game logic
└── README.md           # This file
```

## Setup Instructions

1. **Install Python Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Flask Server**:
   ```bash
   python app.py
   ```
   The server will start on `http://localhost:5000`

3. **Access the Website**:
   Open your web browser and go to `http://localhost:5000`

## How to Play

1. **Registration/Login**:
   - New users must register first with username, email, and password
   - Existing users can login with their credentials

2. **Game Controls**:
   - Use arrow keys or WASD keys to control the snake
   - Eat the red food squares to grow and increase score
   - Avoid hitting walls or the snake's own body

3. **Game Features**:
   - Score is displayed in real-time
   - Game over screen shows final score
   - Score is automatically saved to your account
   - Reset button allows starting a new game

## API Endpoints

- `GET /` - Main website page
- `GET /static/<filename>` - Serve static files (CSS, JS)
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `POST /api/logout` - Logout user
- `POST /api/save_score` - Save game score
- `GET /api/get_last_score` - Get user's last score
- `GET /api/get_user_info` - Get current user info

## Database

The application uses SQLite database (`snake_game.db`) which is automatically created on first run. It stores:
- User credentials (hashed passwords)
- Game scores with timestamps

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Backend**: Python Flask with Jinja2 templates
- **Database**: SQLite with proper schema
- **Security**: Password hashing, session management
- **Styling**: CSS Grid, Flexbox, CSS Animations

## Browser Compatibility

- Chrome, Firefox, Safari, Edge (modern versions)
- Mobile browsers supported

## Troubleshooting

If you encounter issues:
1. Make sure the Flask server is running on port 5000
2. Check that all files are in the correct directories
3. Ensure no firewall is blocking the connection
4. Try refreshing the browser if the game doesn't load

## Future Enhancements

- High score leaderboard
- Multiple difficulty levels
- Sound effects
- Mobile touch controls
- User profile management
