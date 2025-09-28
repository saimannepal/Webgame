// Global variables
let currentUser = null;
let gameScore = 0;
let gameTimer = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    checkUserSession();
    setupEventListeners();
    loadLeaderboard();

    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateUserInterface();
    }
});

// Setup event listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('href').substring(1);
            if (section === 'login') {
                showModal('login-modal');
            } else if (section === 'register') {
                showModal('register-modal');
            } else {
                showSection(section);
            }
        });
    });

    // Forms
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('forgot-password-form').addEventListener('submit', handleForgotPassword);

    // Hamburger menu
    document.getElementById('hamburger').addEventListener('click', toggleMobileMenu);

    // Modal outside click to close
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// User session management
function checkUserSession() {
    // Simulate checking server session
    const sessionData = localStorage.getItem('userSession');
    if (sessionData) {
        currentUser = JSON.parse(sessionData);
        updateUserInterface();
    }
}

function updateUserInterface() {
    if (currentUser) {
        document.getElementById('auth-section').style.display = 'none';
        document.getElementById('user-info').style.display = 'flex';
        document.getElementById('username').textContent = currentUser.username;
        document.getElementById('user-points').textContent = currentUser.points || 0;
        document.getElementById('redeem-points').textContent = currentUser.points || 0;
    } else {
        document.getElementById('auth-section').style.display = 'flex';
        document.getElementById('user-info').style.display = 'none';
    }
}

// Navigation functions
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('main > section').forEach(section => {
        section.style.display = 'none';
    });

    // Show selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.style.display = 'block';

        // Load section-specific content
        if (sectionId === 'leaderboard') {
            loadLeaderboard();
        } else if (sectionId === 'redeem') {
            if (!currentUser) {
                showModal('login-modal');
                return;
            }
            updateRedeemSection();
        }
    }
}

function showModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function toggleMobileMenu() {
    const navMenu = document.getElementById('nav-menu');
    navMenu.classList.toggle('active');
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        // Simulate API call
        const response = await simulateLogin(email, password);

        if (response.success) {
            currentUser = response.user;
            localStorage.setItem('userSession', JSON.stringify(currentUser));
            updateUserInterface();
            closeModal('login-modal');
            showNotification('Login successful!', 'success');
        } else {
            showNotification(response.message, 'error');
        }
    } catch (error) {
        showNotification('Login failed. Please try again.', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;

    if (password !== confirmPassword) {
        showNotification('Passwords do not match!', 'error');
        return;
    }

    try {
        // Simulate API call
        const response = await simulateRegister(username, email, password);

        if (response.success) {
            showNotification('Registration successful! Please login.', 'success');
            closeModal('register-modal');
            showModal('login-modal');
        } else {
            showNotification(response.message, 'error');
        }
    } catch (error) {
        showNotification('Registration failed. Please try again.', 'error');
    }
}

async function handleForgotPassword(e) {
    e.preventDefault();

    const email = document.getElementById('forgot-email').value;

    try {
        // Simulate API call
        await simulateForgotPassword(email);
        showNotification('Password reset link sent to your email!', 'success');
        closeModal('forgot-password-modal');
    } catch (error) {
        showNotification('Failed to send reset link. Please try again.', 'error');
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('userSession');
    updateUserInterface();
    showSection('home');
    showNotification('Logged out successfully!', 'success');
}

function showForgotPassword() {
    closeModal('login-modal');
    showModal('forgot-password-modal');
}

// Game functions
function startGame(gameType) {
    if (!currentUser) {
        showModal('login-modal');
        return;
    }

    gameScore = 0;
    document.getElementById('game-score').textContent = gameScore;
    document.getElementById('current-game-title').textContent = getGameTitle(gameType);

    showSection('game-area');

    switch (gameType) {
        case 'click':
            startClickGame();
            break;
        case 'memory':
            startMemoryGame();
            break;
        case 'reaction':
            startReactionGame();
            break;
    }
}

function getGameTitle(gameType) {
    const titles = {
        'click': 'Click Master',
        'memory': 'Memory Match',
        'reaction': 'Reaction Test'
    };
    return titles[gameType] || 'Game';
}

// Click Master Game
function startClickGame() {
    const gameContainer = document.getElementById('game-container');
    gameContainer.innerHTML = `
        <div class="click-game">
            <h3>Click the button as fast as you can!</h3>
            <p>Time remaining: <span id="click-timer">30</span> seconds</p>
            <button class="click-target" onclick="handleClick()">
                CLICK ME!
            </button>
            <p>Clicks: <span id="click-count">0</span></p>
        </div>
    `;

    let timeLeft = 30;
    let clickCount = 0;

    gameTimer = setInterval(() => {
        timeLeft--;
        document.getElementById('click-timer').textContent = timeLeft;

        if (timeLeft <= 0) {
            endClickGame(clickCount);
        }
    }, 1000);

    window.handleClick = function() {
        clickCount++;
        document.getElementById('click-count').textContent = clickCount;
        gameScore += 10;
        document.getElementById('game-score').textContent = gameScore;

        // Add click animation
        const button = document.querySelector('.click-target');
        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = 'scale(1)';
        }, 100);
    };
}

function endClickGame(clickCount) {
    clearInterval(gameTimer);
    const gameContainer = document.getElementById('game-container');
    gameContainer.innerHTML = `
        <div class="game-results">
            <h3>Game Over!</h3>
            <p>You clicked ${clickCount} times!</p>
            <p>Points earned: ${gameScore}</p>
            <button class="cta-button" onclick="showSection('games')">Play Again</button>
        </div>
    `;

    updateUserPoints(gameScore);
}

// Memory Match Game
function startMemoryGame() {
    const symbols = ['🎮', '🎯', '🏆', '⭐', '💎', '🔥', '⚡', '🎪'];
    const cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

    const gameContainer = document.getElementById('game-container');
    gameContainer.innerHTML = `
        <div class="memory-game">
            <h3>Match all the pairs!</h3>
            <p>Matches: <span id="match-count">0</span> / 8</p>
            <div class="memory-grid" id="memory-grid">
                ${cards.map((symbol, index) => `
                    <div class="memory-card" data-symbol="${symbol}" data-index="${index}" onclick="flipCard(this)">
                        ?
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    let flippedCards = [];
    let matches = 0;

    window.flipCard = function(card) {
        if (card.classList.contains('flipped') || card.classList.contains('matched') || flippedCards.length >= 2) {
            return;
        }

        card.classList.add('flipped');
        card.textContent = card.dataset.symbol;
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            setTimeout(() => {
                if (flippedCards[0].dataset.symbol === flippedCards[1].dataset.symbol) {
                    flippedCards.forEach(c => c.classList.add('matched'));
                    matches++;
                    gameScore += 50;
                    document.getElementById('game-score').textContent = gameScore;
                    document.getElementById('match-count').textContent = matches;

                    if (matches === 8) {
                        endMemoryGame();
                    }
                } else {
                    flippedCards.forEach(c => {
                        c.classList.remove('flipped');
                        c.textContent = '?';
                    });
                }
                flippedCards = [];
            }, 1000);
        }
    };
}

function endMemoryGame() {
    const gameContainer = document.getElementById('game-container');
    gameContainer.innerHTML = `
        <div class="game-results">
            <h3>Congratulations!</h3>
            <p>You matched all pairs!</p>
            <p>Points earned: ${gameScore}</p>
            <button class="cta-button" onclick="showSection('games')">Play Again</button>
        </div>
    `;

    updateUserPoints(gameScore);
}

// Reaction Test Game
function startReactionGame() {
    const gameContainer = document.getElementById('game-container');
    gameContainer.innerHTML = `
        <div class="reaction-game">
            <h3>Click when the area turns green!</h3>
            <div class="reaction-area" id="reaction-area" onclick="handleReaction()">
                Wait for green...
            </div>
            <p id="reaction-result"></p>
        </div>
    `;

    let startTime;
    let gameActive = false;

    const reactionArea = document.getElementById('reaction-area');

    setTimeout(() => {
        reactionArea.classList.add('ready');
        reactionArea.textContent = 'Get ready...';

        setTimeout(() => {
            reactionArea.classList.remove('ready');
            reactionArea.classList.add('go');
            reactionArea.textContent = 'CLICK NOW!';
            startTime = Date.now();
            gameActive = true;
        }, Math.random() * 3000 + 1000);
    }, 1000);

    window.handleReaction = function() {
        if (!gameActive) {
            if (reactionArea.classList.contains('ready')) {
                document.getElementById('reaction-result').textContent = 'Too early! Wait for green.';
                startReactionGame(); // Restart
            }
            return;
        }

        const reactionTime = Date.now() - startTime;
        gameActive = false;

        let points = 0;
        if (reactionTime < 300) {
            points = 100;
        } else if (reactionTime < 500) {
            points = 75;
        } else if (reactionTime < 800) {
            points = 50;
        } else {
            points = 25;
        }

        gameScore = points;
        document.getElementById('game-score').textContent = gameScore;

        const gameContainer = document.getElementById('game-container');
        gameContainer.innerHTML = `
            <div class="game-results">
                <h3>Great reflexes!</h3>
                <p>Reaction time: ${reactionTime}ms</p>
                <p>Points earned: ${points}</p>
                <button class="cta-button" onclick="showSection('games')">Play Again</button>
            </div>
        `;

        updateUserPoints(points);
    };
}

// Points and rewards
function updateUserPoints(earnedPoints) {
    if (currentUser) {
        currentUser.points = (currentUser.points || 0) + earnedPoints;
        localStorage.setItem('userSession', JSON.stringify(currentUser));
        updateUserInterface();

        // Simulate saving to server
        simulateUpdatePoints(currentUser.id, currentUser.points);
    }
}

function updateRedeemSection() {
    document.getElementById('redeem-points').textContent = currentUser.points || 0;

    // Update button states
    document.querySelectorAll('.redeem-btn').forEach(btn => {
        const cost = parseInt(btn.onclick.toString().match(/\d+/)[0]);
        if ((currentUser.points || 0) < cost) {
            btn.disabled = true;
            btn.textContent = 'Insufficient Points';
        } else {
            btn.disabled = false;
            btn.textContent = 'Redeem';
        }
    });
}

async function redeemReward(rewardId, cost) {
    if (!currentUser || (currentUser.points || 0) < cost) {
        showNotification('Insufficient points!', 'error');
        return;
    }

    try {
        // Simulate API call
        const response = await simulateRedemption(currentUser.id, rewardId, cost);

        if (response.success) {
            currentUser.points -= cost;
            localStorage.setItem('userSession', JSON.stringify(currentUser));
            updateUserInterface();
            updateRedeemSection();
            showNotification('Reward redeemed successfully!', 'success');
        } else {
            showNotification(response.message, 'error');
        }
    } catch (error) {
        showNotification('Redemption failed. Please try again.', 'error');
    }
}

// Leaderboard
async function loadLeaderboard() {
    try {
        const leaderboardData = await simulateGetLeaderboard();
        const leaderboardContent = document.getElementById('leaderboard-content');

        leaderboardContent.innerHTML = leaderboardData.map((player, index) => `
            <div class="leaderboard-row">
                <span>${index + 1}</span>
                <span>${player.username}</span>
                <span>${player.points}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load leaderboard:', error);
    }
}

// Notification system
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 1rem 2rem;
        border-radius: 10px;
        z-index: 3000;
        animation: slideInRight 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Simulated API functions (replace with real API calls)
async function simulateLogin(email, password) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get stored users or create default ones
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        return {
            success: true,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                points: user.points || 0
            }
        };
    } else {
        return {
            success: false,
            message: 'Invalid email or password'
        };
    }
}

async function simulateRegister(username, email, password) {
    await new Promise(resolve => setTimeout(resolve, 1000));

    const users = JSON.parse(localStorage.getItem('users') || '[]');

    // Check if user already exists
    if (users.find(u => u.email === email)) {
        return {
            success: false,
            message: 'Email already registered'
        };
    }

    // Add new user
    const newUser = {
        id: Date.now(),
        username,
        email,
        password,
        points: 0,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    return {
        success: true,
        message: 'Registration successful'
    };
}

async function simulateForgotPassword(email) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    // In a real app, this would send an email
    console.log(`Password reset link sent to ${email}`);
}

async function simulateUpdatePoints(userId, points) {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex !== -1) {
        users[userIndex].points = points;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

async function simulateRedemption(userId, rewardId, cost) {
    await new Promise(resolve => setTimeout(resolve, 500));

    // In a real app, this would save redemption to database
    const redemption = {
        userId,
        rewardId,
        cost,
        redeemedAt: new Date().toISOString()
    };

    const redemptions = JSON.parse(localStorage.getItem('redemptions') || '[]');
    redemptions.push(redemption);
    localStorage.setItem('redemptions', JSON.stringify(redemptions));

    return { success: true };
}

async function simulateGetLeaderboard() {
    await new Promise(resolve => setTimeout(resolve, 500));

    const users = JSON.parse(localStorage.getItem('users') || '[]');

    // Add some demo data if no users exist
    if (users.length === 0) {
        const demoUsers = [
            { username: 'GameMaster', points: 2500 },
            { username: 'ClickChamp', points: 2100 },
            { username: 'MemoryKing', points: 1800 },
            { username: 'ReactQueen', points: 1600 },
            { username: 'PointHunter', points: 1400 }
        ];
        return demoUsers;
    }

    return users
        .sort((a, b) => (b.points || 0) - (a.points || 0))
        .slice(0, 10)
        .map(user => ({
            username: user.username,
            points: user.points || 0
        }));
}

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyles);
