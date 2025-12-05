document.addEventListener('DOMContentLoaded', () => {
    const gameBoard = document.getElementById('gameBoard');
    const movesDisplay = document.getElementById('moves');
    const timerDisplay = document.getElementById('timer');
    const restartButton = document.getElementById('restart');
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    const winModal = document.getElementById('win-modal');
    const finalMovesDisplay = document.getElementById('final-moves');
    const finalTimeDisplay = document.getElementById('final-time');
    const playAgainButton = document.getElementById('play-again');

    let firstCard, secondCard;
    let hasFlippedCard = false;
    let lockBoard = false;
    let moves = 0;
    let matchedPairs = 0;
    let timerInterval;
    let seconds = 0;
    let gameStarted = false;

    const icons = ['fa-dog', 'fa-cat', 'fa-hippo', 'fa-crow', 'fa-spider', 'fa-fish-fins', 'fa-dragon', 'fa-otter', 'fa-horse', 'fa-frog', 'fa-shrimp', 'fa-dove'];
    const difficultySettings = {
        easy: { pairs: 6, columns: 4 },
        medium: { pairs: 8, columns: 4 },
        hard: { pairs: 12, columns: 6 }
    };
    let currentDifficulty = 'easy';

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        seconds = 0;
        gameStarted = true;
        timerInterval = setInterval(() => {
            seconds++;
            timerDisplay.textContent = formatTime(seconds);
        }, 1000);
    }

    function stopTimer() {
        clearInterval(timerInterval);
    }

    function formatTime(sec) {
        const minutes = Math.floor(sec / 60).toString().padStart(2, '0');
        const seconds = (sec % 60).toString().padStart(2, '0');
        return `${minutes}:${seconds}`;
    }

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    function createBoard() {
        gameBoard.innerHTML = '';
        const settings = difficultySettings[currentDifficulty];
        const totalPairs = settings.pairs;
        gameBoard.style.gridTemplateColumns = `repeat(${settings.columns}, 1fr)`;

        const iconsForGame = icons.slice(0, totalPairs);
        const gameCards = shuffleArray([...iconsForGame, ...iconsForGame]);

        gameCards.forEach(icon => {
            const card = document.createElement('div');
            card.classList.add('card');
            card.dataset.icon = icon;

            card.innerHTML = `
                <div class="card-inner">
                    <div class="card-face card-front">
                        <i class="fa-solid fa-question"></i>
                    </div>
                    <div class="card-face card-back">
                        <i class="fa-solid ${icon}"></i>
                    </div>
                </div>
            `;
            card.addEventListener('click', flipCard);
            gameBoard.appendChild(card);
        });
    }

    function flipCard() {
        if (lockBoard || this === firstCard || this.classList.contains('matched')) return;

        if (!gameStarted) {
            startTimer();
        }

        this.classList.add('flipped');

        if (!hasFlippedCard) {
            hasFlippedCard = true;
            firstCard = this;
            return;
        }

        secondCard = this;
        incrementMoves();
        checkForMatch();
    }

    function checkForMatch() {
        const isMatch = firstCard.dataset.icon === secondCard.dataset.icon;
        isMatch ? disableCards() : unflipCards();
    }

    function disableCards() {
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');
        matchedPairs++;
        
        if (matchedPairs === difficultySettings[currentDifficulty].pairs) {
            endGame();
        }

        resetBoard();
    }

    function unflipCards() {
        lockBoard = true;
        setTimeout(() => {
            firstCard.classList.remove('flipped');
            secondCard.classList.remove('flipped');
            resetBoard();
        }, 1200);
    }

    function resetBoard() {
        [hasFlippedCard, lockBoard] = [false, false];
        [firstCard, secondCard] = [null, null];
    }

    function incrementMoves() {
        moves++;
        movesDisplay.textContent = moves;
    }

    function endGame() {
        stopTimer();
        setTimeout(() => {
            finalMovesDisplay.textContent = moves;
            finalTimeDisplay.textContent = formatTime(seconds);
            winModal.classList.add('show');
        }, 500);
    }

    function restartGame() {
        moves = 0;
        matchedPairs = 0;
        gameStarted = false;
        movesDisplay.textContent = '0';
        timerDisplay.textContent = '00:00';
        stopTimer();
        resetBoard();

        winModal.classList.remove('show');

        setTimeout(createBoard, 200);
    }

    function handleDifficultyChange(e) {
        currentDifficulty = e.target.dataset.level;
        difficultyButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        restartGame();
    }

    restartButton.addEventListener('click', restartGame);
    playAgainButton.addEventListener('click', restartGame);
    difficultyButtons.forEach(button => button.addEventListener('click', handleDifficultyChange));

    restartGame();
});