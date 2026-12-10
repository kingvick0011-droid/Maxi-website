const ENTRY_FEE = 500;
const PRIZE_AMOUNT = 5000;
const SECRET_PASSWORDS = ["SECRET", "BRIGHT", "SPARKS", "CIPHER", "PLANET"];

// Storage keys
const USERS_KEY = "cb_users_db";
const SESSION_KEY = "cb_active_user";
const THEME_KEY = "cb_dark_mode";

let walletMode = "deposit"; // 'deposit' or 'withdraw'

// Helpers
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getActiveUsername() {
    return localStorage.getItem(SESSION_KEY);
}

function setActiveUsername(username) {
    if (username) localStorage.setItem(SESSION_KEY, username);
    else localStorage.removeItem(SESSION_KEY);
}

function formatNaira(amount) {
    return "₦" + Number(amount).toLocaleString();
}

function countExactMatches(guess, secret) {
    let matches = 0;
    const len = Math.min(guess.length, secret.length);
    for (let i = 0; i < len; i++) {
        if (guess[i] === secret[i]) matches++;
    }
    return matches;
}

// Theme Handling (Dark Mode Default)
const themeBtn = document.getElementById("themeBtn");
let isDark = localStorage.getItem(THEME_KEY) !== "false";

function applyTheme() {
    document.body.classList.toggle("dark", isDark);
    themeBtn.textContent = isDark ? "☀️ Light" : "🌙 Dark";
    localStorage.setItem(THEME_KEY, isDark);
}

themeBtn.addEventListener("click", () => {
    isDark = !isDark;
    applyTheme();
});
applyTheme();

// Auth Tabs Switching
const showLoginTab = document.getElementById("showLoginTab");
const showSignupTab = document.getElementById("showSignupTab");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

showLoginTab.addEventListener("click", () => {
    showLoginTab.classList.add("active");
    showSignupTab.classList.remove("active");
    loginForm.hidden = false;
    signupForm.hidden = true;
    document.getElementById("loginError").textContent = "";
});

showSignupTab.addEventListener("click", () => {
    showSignupTab.classList.add("active");
    showLoginTab.classList.remove("active");
    signupForm.hidden = false;
    loginForm.hidden = true;
    document.getElementById("signupError").textContent = "";
});

// Signup Logic
signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("signupUsername").value.trim().toLowerCase();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const errorEl = document.getElementById("signupError");

    const users = getUsers();
    if (users[username]) {
        errorEl.textContent = "Username already exists. Please choose another.";
        return;
    }

    users[username] = {
        username,
        email,
        password,
        balance: 1000,
        roundIndex: 0,
        unlocked: false,
        attempts: 0,
        guesses: [],
        transactions: [
            { title: "Welcome Bonus", amount: "+₦1,000", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]
    };

    saveUsers(users);
    setActiveUsername(username);
    signupForm.reset();
    renderApp();
});

// Login Logic
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("loginUsername").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const errorEl = document.getElementById("loginError");

    const users = getUsers();
    const user = users[username];

    if (!user || user.password !== password) {
        errorEl.textContent = "Invalid username or password.";
        return;
    }

    setActiveUsername(username);
    loginForm.reset();
    renderApp();
});

// Logout Logic
document.getElementById("logoutBtn").addEventListener("click", () => {
    setActiveUsername(null);
    renderApp();
});

// Wallet Panel (Deposit & Withdraw)
const walletActionCard = document.getElementById("walletActionCard");
const walletPanelTitle = document.getElementById("walletPanelTitle");
const depositPresets = document.getElementById("depositPresets");
const walletAmountInput = document.getElementById("walletAmountInput");
const walletPanelNote = document.getElementById("walletPanelNote");

document.getElementById("openDepositBtn").addEventListener("click", () => {
    walletMode = "deposit";
    walletPanelTitle.textContent = "Deposit Practice Funds";
    depositPresets.hidden = false;
    walletPanelNote.textContent = "Simulated browser wallet funding for testing rounds.";
    walletAmountInput.value = "";
    walletActionCard.hidden = false;
});

document.getElementById("openWithdrawBtn").addEventListener("click", () => {
    walletMode = "withdraw";
    walletPanelTitle.textContent = "Withdraw Funds";
    depositPresets.hidden = true;
    walletPanelNote.textContent = "Minimum practice withdrawal is ₦1,000.";
    walletAmountInput.value = "";
    walletActionCard.hidden = false;
});

document.getElementById("closeWalletPanel").addEventListener("click", () => {
    walletActionCard.hidden = true;
});

document.querySelectorAll(".chip").forEach(btn => {
    btn.addEventListener("click", () => {
        walletAmountInput.value = btn.dataset.amt;
    });
});

document.getElementById("confirmWalletActionBtn").addEventListener("click", () => {
    const amount = Number(walletAmountInput.value);
    const username = getActiveUsername();
    if (!username || !amount || amount < 100) {
        alert("Enter a valid amount (minimum ₦100).");
        return;
    }

    const users = getUsers();
    const user = users[username];
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (walletMode === "deposit") {
        user.balance += amount;
        user.transactions.unshift({ title: "Wallet Deposit", amount: `+${formatNaira(amount)}`, time: nowTime });
    } else {
        if (amount < 1000 || amount > user.balance) {
            alert("Withdrawal must be at least ₦1,000 and within your balance.");
            return;
        }
        user.balance -= amount;
        user.transactions.unshift({ title: "Withdrawal", amount: `-${formatNaira(amount)}`, time: nowTime });
    }

    saveUsers(users);
    walletActionCard.hidden = true;
    renderApp();
});

// Enter Round
document.getElementById("enterRoundBtn").addEventListener("click", () => {
    const username = getActiveUsername();
    const users = getUsers();
    const user = users[username];

    if (user.balance < ENTRY_FEE) {
        alert("Insufficient balance. Click + Deposit to add funds first.");
        return;
    }

    user.balance -= ENTRY_FEE;
    user.unlocked = true;
    user.attempts = 0;
    user.guesses = [];
    user.transactions.unshift({
        title: `Round #${user.roundIndex + 1} Entry`,
        amount: `-${formatNaira(ENTRY_FEE)}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

    saveUsers(users);
    document.getElementById("feedbackBanner").textContent = "Vault unlocked! Guess the 6-letter password.";
    renderApp();
    document.getElementById("guessInput").focus();
});

// Submit Guess
function handleGuess() {
    const username = getActiveUsername();
    const users = getUsers();
    const user = users[username];
    if (!user || !user.unlocked) return;

    const guessInput = document.getElementById("guessInput");
    const rawGuess = guessInput.value.trim().toUpperCase();
    if (!rawGuess) return;

    const currentSecret = SECRET_PASSWORDS[user.roundIndex % SECRET_PASSWORDS.length];
    user.attempts += 1;

    if (rawGuess === currentSecret) {
        user.balance += PRIZE_AMOUNT;
        user.unlocked = false;
        user.guesses.unshift({ word: rawGuess, result: `CRACKED (+${formatNaira(PRIZE_AMOUNT)})` });
        user.transactions.unshift({
            title: `Round #${user.roundIndex + 1} Jackpot`,
            amount: `+${formatNaira(PRIZE_AMOUNT)}`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        user.roundIndex += 1;
        guessInput.value = "";
        saveUsers(users);
        alert(`🎉 JACKPOT! "${currentSecret}" is correct! ${formatNaira(PRIZE_AMOUNT)} has been credited to your wallet.`);
        renderApp();
        return;
    }

    const exact = countExactMatches(rawGuess, currentSecret);
    user.guesses.unshift({ word: rawGuess, result: `${exact}/6 exact spot(s)` });
    document.getElementById("feedbackBanner").textContent =
        `"${rawGuess}" is incorrect — ${exact} letter(s) in the exact right position. Keep trying!`;

    guessInput.value = "";
    guessInput.focus();
    saveUsers(users);
    renderApp();
}

document.getElementById("guessBtn").addEventListener("click", handleGuess);
document.getElementById("guessInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleGuess();
});

// Activity Tabs (Guess Log vs Wallet History)
const tabGuesses = document.getElementById("tabGuesses");
const tabTransactions = document.getElementById("tabTransactions");
const guessHistoryList = document.getElementById("guessHistoryList");
const txHistoryList = document.getElementById("txHistoryList");

tabGuesses.addEventListener("click", () => {
    tabGuesses.classList.add("active");
    tabTransactions.classList.remove("active");
    guessHistoryList.hidden = false;
    txHistoryList.hidden = true;
});

tabTransactions.addEventListener("click", () => {
    tabTransactions.classList.add("active");
    tabGuesses.classList.remove("active");
    txHistoryList.hidden = false;
    guessHistoryList.hidden = true;
});

// Master Render Function
function renderApp() {
    const activeUser = getActiveUsername();
    const users = getUsers();
    const user = activeUser ? users[activeUser] : null;

    const authView = document.getElementById("authView");
    const dashboardView = document.getElementById("dashboardView");
    const userNavControls = document.getElementById("userNavControls");

    if (!user) {
        authView.hidden = false;
        dashboardView.hidden = true;
        userNavControls.hidden = true;
        return;
    }

    // Logged-in State
    authView.hidden = true;
    dashboardView.hidden = false;
    userNavControls.hidden = false;

    document.getElementById("navUsername").textContent = `@${user.username}`;
    document.getElementById("balanceDisplay").textContent = formatNaira(user.balance);
    document.getElementById("accountEmailDisplay").textContent = user.email;

    const currentSecret = SECRET_PASSWORDS[user.roundIndex % SECRET_PASSWORDS.length];
    document.getElementById("roundTitle").textContent = `Round #${user.roundIndex + 1} — ${currentSecret.length}-Letter Password`;
    document.getElementById("attemptsCount").textContent = user.attempts;

    const statusPill = document.getElementById("statusPill");
    const lockedBox = document.getElementById("lockedBox");
    const guessBox = document.getElementById("guessBox");

    if (user.unlocked) {
        statusPill.textContent = "UNLOCKED";
        statusPill.className = "status-badge unlocked";
        lockedBox.hidden = true;
        guessBox.hidden = false;
    } else {
        statusPill.textContent = "LOCKED";
        statusPill.className = "status-badge locked";
        lockedBox.hidden = false;
        guessBox.hidden = true;
    }

    // Render Guess History
    if (user.guesses.length === 0) {
        guessHistoryList.innerHTML = `<li class="empty">No guesses submitted in this round yet.</li>`;
    } else {
        guessHistoryList.innerHTML = user.guesses
            .map(g => `<li><strong>${g.word}</strong><span>${g.result}</span></li>`)
            .join("");
    }

    // Render Wallet History
    if (user.transactions.length === 0) {
        txHistoryList.innerHTML = `<li class="empty">No wallet transactions yet.</li>`;
    } else {
        txHistoryList.innerHTML = user.transactions
            .map(t => `<li><div><strong>${t.title}</strong><br><small class="muted">${t.time}</small></div><strong>${t.amount}</strong></li>`)
            .join("");
    }
}

renderApp();
