// State Management
const state = {
    players: [],
    imposterCount: 1,
    currentCategory: null,
    secretWord: null,
    roles: [], // Array of objects: { name: "Player 1", role: "imposter" | "civilian" }
    currentPlayerIndex: 0,
    isCardRevealed: false
};

// DOM Elements
const screens = {
    setup: document.getElementById('setup-screen'),
    category: document.getElementById('category-screen'),
    game: document.getElementById('game-screen')
};

const elements = {
    imposterCount: document.getElementById('imposter-count'),
    playerList: document.getElementById('player-list'),
    addPlayerBtn: document.getElementById('add-player-btn'),
    toCategoryBtn: document.getElementById('to-category-btn'),
    categoryGrid: document.getElementById('category-grid'),
    backToSetupBtn: document.getElementById('back-to-setup-btn'),
    turnIndicator: document.getElementById('turn-indicator'),
    currentPlayerName: document.getElementById('current-player-name'),
    gameCard: document.getElementById('game-card'),
    roleDisplay: document.getElementById('role-display'),
    wordDisplay: document.getElementById('word-display'),
    nextTurnBtn: document.getElementById('next-turn-btn')
};

// Initialization
function init() {
    // Add initial 3 player inputs
    addPlayerInput();
    addPlayerInput();
    addPlayerInput();

    setupEventListeners();
    renderCategories();
}

function setupEventListeners() {
    elements.addPlayerBtn.addEventListener('click', () => addPlayerInput());
    elements.toCategoryBtn.addEventListener('click', validateAndProceedToCategory);
    elements.backToSetupBtn.addEventListener('click', () => switchScreen('setup'));

    // Card Interaction
    elements.gameCard.addEventListener('click', toggleCardReveal);
    elements.nextTurnBtn.addEventListener('click', nextTurn);
}

// Player Management
function addPlayerInput() {
    const div = document.createElement('div');
    div.className = 'player-input-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = `اسم اللاعب`;
    input.style.flex = '1';

    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-btn';
    removeBtn.innerHTML = '×';
    removeBtn.onclick = () => div.remove();

    div.appendChild(input);
    div.appendChild(removeBtn);
    elements.playerList.appendChild(div);
}

function getPlayerNames() {
    const inputs = elements.playerList.querySelectorAll('input');
    return Array.from(inputs).map(input => input.value.trim()).filter(name => name !== '');
}

// Navigation & Validation
function validateAndProceedToCategory() {
    const players = getPlayerNames();
    const imposterCount = parseInt(elements.imposterCount.value);

    if (players.length < 3) {
        alert('يجب أن يكون هناك 3 لاعبين على الأقل!');
        return;
    }

    if (imposterCount >= players.length) {
        alert('عدد الإمبوسترز يجب أن يكون أقل من عدد اللاعبين!');
        return;
    }

    state.players = players;
    state.imposterCount = imposterCount;
    switchScreen('category');
}

function switchScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// Category Logic
function renderCategories() {
    elements.categoryGrid.innerHTML = '';
    const icons = {
        "حيوانات": "🦁",
        "بلدان": "🌎",
        "أكل": "🍕",
        "مهن": "👨‍⚕️",
        "رياضة": "⚽",
        "مشاهير": "⭐",
        "لاعبين": "👕"
    };

    Object.keys(GAME_DATA.categories).forEach(cat => {
        const div = document.createElement('div');
        div.className = 'category-card';
        div.innerHTML = `
            <span>${icons[cat] || '📝'}</span>
            <h3>${cat}</h3>
        `;
        div.onclick = () => startGame(cat);
        elements.categoryGrid.appendChild(div);
    });
}

// Game Logic
function startGame(category) {
    state.currentCategory = category;
    const words = GAME_DATA.categories[category];
    state.secretWord = words[Math.floor(Math.random() * words.length)];

    assignRoles();
    state.currentPlayerIndex = 0;
    state.isCardRevealed = false;

    updateGameScreen();
    switchScreen('game');
}

function assignRoles() {
    const totalPlayers = state.players.length;
    const roles = new Array(totalPlayers).fill('civilian');

    let impostersAssigned = 0;
    while (impostersAssigned < state.imposterCount) {
        const idx = Math.floor(Math.random() * totalPlayers);
        if (roles[idx] === 'civilian') {
            roles[idx] = 'imposter';
            impostersAssigned++;
        }
    }

    // Shuffle roles
    for (let i = roles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [roles[i], roles[j]] = [roles[j], roles[i]];
    }

    state.roles = state.players.map((name, index) => ({
        name: name,
        role: roles[index]
    }));
}

function updateGameScreen() {
    const player = state.roles[state.currentPlayerIndex];
    elements.currentPlayerName.textContent = player.name;
    elements.turnIndicator.textContent = `دور ${player.name}`;

    // Reset card state
    elements.gameCard.classList.remove('flipped');
    elements.nextTurnBtn.style.display = 'none';
    state.isCardRevealed = false;
}

function toggleCardReveal() {
    if (state.isCardRevealed) {
        // Hide card
        elements.gameCard.classList.remove('flipped');
        state.isCardRevealed = false;
        elements.nextTurnBtn.style.display = 'block';
    } else {
        // Show card
        const player = state.roles[state.currentPlayerIndex];

        if (player.role === 'imposter') {
            elements.roleDisplay.textContent = 'إمبوستر';
            elements.roleDisplay.style.color = 'var(--error)';
            elements.wordDisplay.textContent = 'أنت الإمبوستر!';
        } else {
            elements.roleDisplay.textContent = 'مواطن';
            elements.roleDisplay.style.color = 'var(--success)';
            elements.wordDisplay.textContent = `الكلمة: ${state.secretWord}`;
        }

        elements.gameCard.classList.add('flipped');
        state.isCardRevealed = true;
        elements.nextTurnBtn.style.display = 'none'; // Can't skip while looking
    }
}

function nextTurn() {
    state.currentPlayerIndex++;

    if (state.currentPlayerIndex >= state.players.length) {
        // End of round
        alert('كل اللاعبين شافوا أدوارهم! ابدأوا النقاش!');
        switchScreen('setup'); // Or go to a "Discussion" screen
        return;
    }

    updateGameScreen();
}

// Start
init();
