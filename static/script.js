// Game state
let canvas, ctx, snake, food, direction, gameInterval, score, gameRunning, gameStarted;

// Game configuration
const CANVAS_SIZE = 400;
const GRID_SIZE = 20;
const INITIAL_SNAKE = [{x: 200, y: 200}];
const INITIAL_DIRECTION = {x: 0, y: -GRID_SIZE};

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Get DOM elements
    const loginForm = document.getElementById('login');
    const registerForm = document.getElementById('register');
    const logoutBtn = document.getElementById('logout-btn');
    const startBtn = document.getElementById('start-btn');
    const resetBtn = document.getElementById('reset-btn');
    const playAgainBtn = document.getElementById('play-again-btn');

    // Canvas setup
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');

    // Initialize game state
    resetGame();

    // Authentication event listeners
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    logoutBtn.addEventListener('click', handleLogout);

    // Game event listeners
    startBtn.addEventListener('click', startGame);
    resetBtn.addEventListener('click', resetGame);
    playAgainBtn.addEventListener('click', playAgain);

    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);

    // Check if user is already logged in
    checkAuthStatus();
});

// Authentication functions
function showRegister() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'block';
}

function showLogin() {
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
}

async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const messageDiv = document.getElementById('login-message');

    try {
        const response = await fetch('http://localhost:5000/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (data.success) {
            messageDiv.className = 'success';
            messageDiv.textContent = data.message;

            // Show game section
            document.getElementById('auth-section').style.display = 'none';
            document.getElementById('game-section').style.display = 'block';
            document.body.classList.add('game-active');

            // Update user info
            document.getElementById('username-display').textContent = data.user.username;
            document.getElementById('last-score').textContent = data.user.last_score;

            // Store user session info
            sessionStorage.setItem('user_id', data.user.id);
            sessionStorage.setItem('username', data.user.username);
        } else {
            messageDiv.className = 'error';
            messageDiv.textContent = data.message;
        }
    } catch (error) {
        messageDiv.className = 'error';
        messageDiv.textContent = 'Connection error. Please make sure the server is running.';
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const messageDiv = document.getElementById('register-message');

    if (password !== confirmPassword) {
        messageDiv.className = 'error';
        messageDiv.textContent = 'Passwords do not match';
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();

        if (data.success) {
            messageDiv.className = 'success';
            messageDiv.textContent = data.message;
            setTimeout(() => showLogin(), 2000);
        } else {
            messageDiv.className = 'error';
            messageDiv.textContent = data.message;
        }
    } catch (error) {
        messageDiv.className = 'error';
        messageDiv.textContent = 'Connection error. Please make sure the server is running.';
    }
}

async function handleLogout() {
    try {
        await fetch('http://localhost:5000/api/logout', {
            method: 'POST',
        });
    } catch (error) {
        console.error('Logout error:', error);
    }

    // Clear session storage
    sessionStorage.removeItem('user_id');
    sessionStorage.removeItem('username');

    // Hide game section and show auth section
    document.getElementById('game-section').style.display = 'none';
    document.getElementById('auth-section').style.display = 'block';
    document.body.classList.remove('game-active');
    showLogin();

    // Reset game
    resetGame();
}

async function checkAuthStatus() {
    try {
        const response = await fetch('http://localhost:5000/api/get_user_info');
        const data = await response.json();

        if (data.success) {
            // User is logged in
            document.getElementById('auth-section').style.display = 'none';
            document.getElementById('game-section').style.display = 'block';
            document.body.classList.add('game-active');

            document.getElementById('username-display').textContent = data.user.username;
            document.getElementById('last-score').textContent = data.user.last_score;

            sessionStorage.setItem('user_id', data.user.id);
            sessionStorage.setItem('username', data.user.username);
        } else {
            // User not logged in, ensure game is not active
            document.body.classList.remove('game-active');
        }
    } catch (error) {
        // User not logged in or server not running
        console.log('User not logged in');
    }
}

// Game functions
function resetGame() {
    snake = [...INITIAL_SNAKE];
    direction = {...INITIAL_DIRECTION};
    food = generateFood();
    score = 0;
    gameRunning = false;
    gameStarted = false;

    document.getElementById('current-score').textContent = score;
    document.getElementById('start-btn').style.display = 'inline-block';
    document.getElementById('reset-btn').style.display = 'none';
    document.getElementById('game-over').style.display = 'none';

    draw();
}

function startGame() {
    if (!gameStarted) {
        gameStarted = true;
        gameRunning = true;
        gameInterval = setInterval(gameLoop, 150);

        document.getElementById('start-btn').style.display = 'none';
        document.getElementById('reset-btn').style.display = 'inline-block';

        // Focus the canvas to capture keyboard events
        canvas.focus();
    }
}

function playAgain() {
    document.getElementById('game-over').style.display = 'none';
    resetGame();
    startGame();
}

function gameLoop() {
    if (!gameRunning) return;

    moveSnake();
    checkCollision();
    draw();
}

function moveSnake() {
    const head = {...snake[0]};
    head.x += direction.x;
    head.y += direction.y;

    snake.unshift(head);

    // Check if food eaten
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        document.getElementById('current-score').textContent = score;
        food = generateFood();
    } else {
        snake.pop();
    }
}

function checkCollision() {
    const head = snake[0];

    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_SIZE || head.y < 0 || head.y >= CANVAS_SIZE) {
        gameOver();
        return;
    }

    // Self collision
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }
}

async function gameOver() {
    gameRunning = false;
    clearInterval(gameInterval);

    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over').style.display = 'block';

    // Save score to server
    if (sessionStorage.getItem('user_id')) {
        try {
            await fetch('http://localhost:5000/api/save_score', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ score }),
            });
        } catch (error) {
            console.error('Error saving score:', error);
        }
    }
}

function generateFood() {
    let food;
    do {
        food = {
            x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)) * GRID_SIZE,
            y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)) * GRID_SIZE,
        };
    } while (snake.some(segment => segment.x === food.x && segment.y === food.y));

    return food;
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw snake
    ctx.fillStyle = '#28a745';
    for (let segment of snake) {
        ctx.fillRect(segment.x, segment.y, GRID_SIZE - 2, GRID_SIZE - 2);
    }

    // Draw food
    ctx.fillStyle = '#dc3545';
    ctx.fillRect(food.x, food.y, GRID_SIZE - 2, GRID_SIZE - 2);
}

function handleKeyPress(e) {
    if (!gameRunning) return;

    const { key } = e;

    switch (key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            if (direction.y === 0) {
                direction = {x: 0, y: -GRID_SIZE};
            }
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            if (direction.y === 0) {
                direction = {x: 0, y: GRID_SIZE};
            }
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            if (direction.x === 0) {
                direction = {x: -GRID_SIZE, y: 0};
            }
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            if (direction.x === 0) {
                direction = {x: GRID_SIZE, y: 0};
            }
            break;
    }
}
