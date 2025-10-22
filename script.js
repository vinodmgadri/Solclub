const symbols = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '7'];
const MIN_DEPOSIT = 200;
const WIN_RATE = 0.1; // 10% win rate
let balance = parseFloat(localStorage.getItem('balance')) || 100;
let pendingDeposit = 0;

// Elements for index.html
const spinBtn = document.getElementById('spinBtn');
const depositBtn = document.getElementById('depositBtn');
const depositAmount = document.getElementById('depositAmount');
const balanceElem = document.getElementById('balance');
const messageElem = document.getElementById('message');
const reels = document.querySelectorAll('.reel');
const emojiPopup = document.getElementById('emojiPopup');

// Elements for payment.html
const depositToProcess = document.getElementById('depositToProcess');
const confirmPayment = document.getElementById('confirmPayment');
const cancelPayment = document.getElementById('cancelPayment');
const qrCodeImg = document.getElementById('qrCode');

// Initialize balance display
if (balanceElem) {
    updateBalance();
}

// Load deposit amount and fetch QR code on payment page
if (depositToProcess) {
    pendingDeposit = parseFloat(localStorage.getItem('pendingDeposit')) || 0;
    depositToProcess.textContent = pendingDeposit;
    // For local testing, use static QR code; for real backend, fetch dynamic QR
    if (qrCodeImg) {
        qrCodeImg.src = 'qr-payment.png'; // Fallback static QR
        // Uncomment below for real backend (adjust URL)
        /*
        fetch('http://localhost:3000/create-qr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: pendingDeposit })
        })
        .then(response => response.json())
        .then(data => {
            qrCodeImg.src = data.qrCodeUrl;
        })
        .catch(() => {
            qrCodeImg.src = 'qr-payment.png'; // Fallback
        });
        */
    }
}

// Event listeners
if (spinBtn) spinBtn.addEventListener('click', spin);
if (depositBtn) depositBtn.addEventListener('click', initiateDeposit);
if (confirmPayment) confirmPayment.addEventListener('click', processPayment);
if (cancelPayment) cancelPayment.addEventListener('click', cancelDeposit);

function initiateDeposit() {
    const amount = parseFloat(depositAmount.value);
    if (isNaN(amount) || amount < MIN_DEPOSIT) {
        messageElem.textContent = `Please enter a valid deposit amount of at least ${MIN_DEPOSIT}!`;
        return;
    }
    pendingDeposit = amount;
    localStorage.setItem('pendingDeposit', pendingDeposit);
    messageElem.textContent = 'Redirecting to secure QR payment page...';
    setTimeout(() => {
        window.location.href = 'payment.html';
    }, 1000);
}

function processPayment() {
    // Simulate QR payment confirmation (in real app, verify via API)
    setTimeout(() => {
        balance += pendingDeposit;
        localStorage.setItem('balance', balance);
        localStorage.removeItem('pendingDeposit');
        alert(`Payment successful! Deposited ${pendingDeposit}.`);
        window.location.href = 'index.html';
    }, 2000);
}

function cancelDeposit() {
    localStorage.removeItem('pendingDeposit');
    alert('Deposit cancelled.');
    window.location.href = 'index.html';
}

function spin() {
    if (balance < 10) {
        messageElem.textContent = `Insufficient balance! Minimum deposit is ${MIN_DEPOSIT}.`;
        return;
    }
    balance -= 10;
    updateBalance();

    messageElem.textContent = '';
    reels.forEach(reel => {
        reel.classList.add('spinning');
    });

    // Determine if this spin is a win (10% chance)
    const isWin = Math.random() < WIN_RATE;
    let selectedSymbols = [];

    if (isWin) {
        // Force a win: all reels show the same symbol
        const winningSymbol = symbols[Math.floor(Math.random() * symbols.length)];
        selectedSymbols = [winningSymbol, winningSymbol, winningSymbol];
    } else {
        // Force a loss: ensure at least two reels differ
        selectedSymbols[0] = symbols[Math.floor(Math.random() * symbols.length)];
        do {
            selectedSymbols[1] = symbols[Math.floor(Math.random() * symbols.length)];
        } while (selectedSymbols[1] === selectedSymbols[0]);
        do {
            selectedSymbols[2] = symbols[Math.floor(Math.random() * symbols.length)];
        } while (selectedSymbols[2] === selectedSymbols[0] || selectedSymbols[2] === selectedSymbols[1]);
    }

    setTimeout(() => {
        reels.forEach((reel, index) => {
            reel.textContent = selectedSymbols[index];
            reel.classList.remove('spinning');
        });
        checkWin();
    }, 2000);
}

function checkWin() {
    const sym1 = reels[0].textContent;
    const sym2 = reels[1].textContent;
    const sym3 = reels[2].textContent;

    if (sym1 === sym2 && sym2 === sym3) {
        let winAmount = 0;
        if (sym1 === '7') {
            winAmount = 10 * 50;
            messageElem.textContent = 'Jackpot! You win ' + winAmount + '!';
        } else {
            winAmount = 10 * 10;
            messageElem.textContent = 'You win ' + winAmount + '!';
        }
        balance += winAmount;
        updateBalance();
        showEmojiPopup('😊🎉'); // Happy emoji for win
    } else {
        messageElem.textContent = 'No win. Try again!';
        showEmojiPopup('😢'); // Sad emoji for loss
    }
}

function showEmojiPopup(emoji) {
    emojiPopup.textContent = emoji;
    emojiPopup.style.display = 'block';
    setTimeout(() => {
        emojiPopup.style.display = 'none';
    }, 2000); // Hide after 2 seconds
}

function updateBalance() {
    localStorage.setItem('balance', balance);
    balanceElem.textContent = 'Balance: ' + balance;
}