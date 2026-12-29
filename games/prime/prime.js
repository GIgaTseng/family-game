const numberElement = document.getElementById('number');
const primeBtn = document.getElementById('prime-btn');
const notPrimeBtn = document.getElementById('not-prime-btn');
const scoreElement = document.getElementById('score');
const timerElement = document.getElementById('timer');
const wrongGuessesElement = document.getElementById('wrong-guesses');

let score = 0;
let timeLeft = 10; // 將時間改為10秒
let wrongGuesses = 0;
let currentNumber = 0;
let timerInterval;

function startGame() {
    generateNumber();
    timeLeft = 10; // 確保初始時間為10秒
    timerElement.textContent = `Time Left: ${timeLeft}`; // 更新顯示
    startTimer();
}

function generateNumber() {
    const isPrimeChance = Math.random();
    if (isPrimeChance < 1/3) {
        // 生成質數
        do {
            currentNumber = Math.floor(Math.random() * 100) + 1;
        } while (!isPrime(currentNumber));
    } else {
        // 生成非質數
        do {
            currentNumber = Math.floor(Math.random() * 100) + 1;
        } while (isPrime(currentNumber));
    }
    numberElement.textContent = currentNumber;
}

function isPrime(num) {
    if (num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) {
        if (num % i === 0) return false;
    }
    return true;
}

function checkAnswer(isPrimeGuess) {
    const correctAnswer = isPrime(currentNumber);
    if (isPrimeGuess === correctAnswer) {
        score += timeLeft;
        scoreElement.textContent = `Score: ${score}`;
        resetTimer();
        generateNumber();
    } else {
        wrongGuesses++;
        wrongGuessesElement.textContent = `Wrong Guesses: ${wrongGuesses}`;
        if (wrongGuesses >= 3) {
            endGame();
        } else {
            resetTimer();
            generateNumber();
        }
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        timerElement.textContent = `Time Left: ${timeLeft}`;
        if (timeLeft <= 0) {
            wrongGuesses++; // 記錄一次錯誤
            wrongGuessesElement.textContent = `Wrong Guesses: ${wrongGuesses}`;
            if (wrongGuesses >= 3) {
                endGame();
            } else {
                resetTimer();
                generateNumber(); // 生成新的數字
            }
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerInterval);
    timeLeft = 10; // 重置時間為10秒
    timerElement.textContent = `Time Left: ${timeLeft}`;
    startTimer();
}

function endGame() {
    clearInterval(timerInterval);
    numberElement.textContent = 'Game Over!';
    primeBtn.disabled = true;
    notPrimeBtn.disabled = true;
}

primeBtn.addEventListener('click', () => checkAnswer(true));
notPrimeBtn.addEventListener('click', () => checkAnswer(false));

startGame();