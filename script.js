// Demo round settings (for practice on GitHub Pages)
const ENTRY_FEE = 500;
const PRIZE_AMOUNT = 5000;
const SECRET_PASSWORDS = ["SECRET", "BRIGHT", "SPARKS", "CIPHER"];

let state = JSON.parse(localStorage.getItem("codeBreakerState")) || {
    balance: 1000,
    unlocked: false,
    attempts: 0,
    secretIndex: 0,
    history: [],
    dark: true
};

const balanceDisplay = document.getElementById("balanceDisplay");
const depositBtn = document.getElementById("depositBtn");
const withdrawBtn = document.getElementById("withdrawBtn");
const enterRoundBtn = document.getElementById("enterRoundBtn");
const statusPill = document.getElementById("statusPill");
const statusText = document.getElementById("statusText");
const codeLength = document.getElementById("codeLength");
const guessSection = document.getElementById("guessSection");
const guessInput = document.getElementById("guessInput");
const guessBtn = document.getElementById("guessBtn");
const feedbackText = document.getElementById("feedbackText");
const attemptsCount = document.getElementById("attemptsCount");
const prizeDisplay = document.getElementById("prizeDisplay");
const historyList = document.getElementById("historyList");
const themeBtn = document.getElementById("themeBtn");

function getCurrentSecret() {
    return SECRET_PASSWORDS[state.secretIndex % SECRET_PASSWORDS.length];
}

function saveState() {
    localStorage.setItem("codeBreakerState", JSON.stringify(state));
}

function formatNaira(amount) {
    return "₦" + Number(amount).toLocaleString();
}

function countMatchingPositions(guess, secret) {
    let exact = 0;
    const len = Math.min(guess.length, secret.length);
    for (let i = 0; i < len; i++) {
        if (guess[i] === secret[i]) exact++;
    }
    return exact;
}

function render() {
    document.body.classList.toggle("dark", state.dark);
    themeBtn.textContent = state.dark ? "Light Mode" : "Dark Mode";

    const secret = getCurrentSecret();
    balanceDisplay.textContent = formatNaira(state.balance);
    codeLength.textContent = `${secret.length} Letters`;
    prizeDisplay.textContent = formatNaira(PRIZE_AMOUNT);
    attemptsCount.textContent = state.attempts;

    if (state.unlocked) {
        statusPill.textContent = "Unlocked";
        statusText.textContent = "Round active! Keep guessing letters/passwords until you crack it.";
        enterRoundBtn.disabled = true;
        enterRoundBtn.textContent = "Round Active (Unlimited Guesses)";
        guessSection.hidden = false;
    } else {
        statusPill.textContent = "Locked";
        statusText.textContent = `Pay ${formatNaira(ENTRY_FEE)} once to unlock unlimited guesses for this round.`;
        enterRoundBtn.disabled = false;
        enterRoundBtn.textContent = `Pay ${formatNaira(ENTRY_FEE)} Entry & Start`;
        guessSection.hidden = true;
    }

    if (state.history.length === 0) {
        historyList.innerHTML = `<li class="empty">No guesses yet.</li>`;
    } else {
        historyList.innerHTML = state.history
            .slice(0, 8)
            .map(item => `<li><span><strong>${item.guess}</strong></span><span>${item.note}</span></li>`)
            .join("");
    }

    saveState();
}

depositBtn.addEventListener("click", () => {
    state.balance += 1000;
    render();
});

withdrawBtn.addEventListener("click", () => {
    if (state.balance < 1000) {
        alert("Minimum practice withdrawal is ₦1,000.");
        return;
    }
    const amount = Number(prompt(`Enter withdrawal amount (Available: ${formatNaira(state.balance)}):`));
    if (!amount || amount < 1000 || amount > state.balance) {
        alert("Invalid withdrawal amount.");
        return;
    }
    state.balance -= amount;
    alert(`Practice withdrawal of ${formatNaira(amount)} recorded.`);
    render();
});

enterRoundBtn.addEventListener("click", () => {
    if (state.unlocked) return;
    if (state.balance < ENTRY_FEE) {
        alert(`Insufficient balance. Deposit at least ${formatNaira(ENTRY_FEE)} first.`);
        return;
    }
    state.balance -= ENTRY_FEE;
    state.unlocked = true;
    state.attempts = 0;
    state.history = [];
    feedbackText.textContent = "";
    render();
    guessInput.focus();
});

function submitGuess() {
    if (!state.unlocked) return;
    const raw = guessInput.value.trim().toUpperCase();
    if (!raw) return;

    const secret = getCurrentSecret();
    state.attempts += 1;

    if (raw === secret) {
        state.balance += PRIZE_AMOUNT;
        state.unlocked = false;
        state.history.unshift({ guess: raw, note: `WON +${formatNaira(PRIZE_AMOUNT)}` });
        feedbackText.textContent = `Cracked! The password was ${secret}. ${formatNaira(PRIZE_AMOUNT)} added to your balance!`;
        state.secretIndex += 1;
        guessInput.value = "";
        render();
        return;
    }

    const exactMatches = countMatchingPositions(raw, secret);
    const note = `${exactMatches} exact spot(s)`;
    state.history.unshift({ guess: raw, note });
    feedbackText.textContent = `Not quite — ${exactMatches} letter(s) in the exact position. Keep trying!`;
    guessInput.value = "";
    guessInput.focus();
    render();
}

guessBtn.addEventListener("click", submitGuess);
guessInput.addEventListener("keydown", e => {
    if (e.key === "Enter") submitGuess();
});

themeBtn.addEventListener("click", () => {
    state.dark = !state.dark;
    render();
});

render();
      
