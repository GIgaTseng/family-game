const chessboard = document.getElementById('chessboard');

// 数字与棋子的映射
const pieceMap = {
    7: '將', 6: '士', 5: '象', 4: '車', 3: '馬', 2: '包', 1: '卒',
    -7: '帥', -6: '仕', -5: '相', -4: '俥', -3: '鎷', -2: '炮', -1: '兵',
    8: '', 0: ''
};

let board = [];
let selectedPiece = null;
let currentPlayer = 'red';

// 初始化棋盤
function initBoardFromText(gameData) {
    gameData.forEach((line, rowIndex) => {
        line.forEach((pieceValue, colIndex) => {
            const piece = {
                id: rowIndex * 8 + colIndex,
                type: pieceMap[pieceValue] || '',
                flipped: pieceValue !== 8,  // 8 代表未翻开的暗棋
                color: pieceValue > 0 ? 'black' : pieceValue < 0 ? 'red' : ''
            };
            board.push(piece);
        });
    });
    drawBoard();
}

// 繪製棋盤
function drawBoard() {
    chessboard.innerHTML = '';
    board.forEach((piece, index) => {
        const square = document.createElement('div');
        square.classList.add('square');
        square.dataset.index = index;

        if (piece.flipped) {
            square.classList.add(piece.color, 'flipped');
            square.textContent = piece.type;
        } else {
            square.textContent = '暗';
        }

        square.addEventListener('click', () => onSquareClick(piece, index));
        chessboard.appendChild(square);
    });
}

// 點擊處理
function onSquareClick(piece, index) {
    if (!piece.flipped && piece.type === '') {
        // 翻棋
        piece.flipped = true;
        drawBoard();
    } else if (selectedPiece) {
        // 如果選中的是一個棋子
        handleMove(selectedPiece, piece, index);
    } else if (piece.color === currentPlayer) {
        // 選擇棋子
        selectedPiece = { piece, index };
    }
}

// 移動或吃棋處理
function handleMove(selected, targetPiece, targetIndex) {
    const { piece: selectedPiece, index: selectedIndex } = selected;

    // 移動
    if (targetPiece.type === '' && isAdjacent(selectedIndex, targetIndex)) {
        board[targetIndex] = { ...selectedPiece, flipped: true };
        board[selectedIndex] = { type: '', flipped: true, color: '' };
        switchTurn();
    } 
    // 吃子
    else if (selectedPiece.color !== targetPiece.color && canEat(selectedPiece.type, targetPiece.type) && isAdjacent(selectedIndex, targetIndex)) {
        board[targetIndex] = { ...selectedPiece, flipped: true };
        board[selectedIndex] = { type: '', flipped: true, color: '' };
        switchTurn();
    }

    selectedPiece = null;
    drawBoard();
}

// 判斷是否相鄰
function isAdjacent(index1, index2) {
    const row1 = Math.floor(index1 / 8);
    const col1 = index1 % 8;
    const row2 = Math.floor(index2 / 8);
    const col2 = index2 % 8;
    return Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1;
}

// 判斷能否吃子
function canEat(selectedType, targetType) {
    const ranks = {
        '將': 7, '士': 6, '象': 5, '車': 4, '馬': 3, '包': 2, '卒': 1,
        '帥': 7, '仕': 6, '相': 5, '俥': 4, '鎷': 3, '炮': 2, '兵': 1
    };

    return (ranks[selectedType] > ranks[targetType]) || (selectedType === '卒' && targetType === '帥') || (selectedType === '兵' && targetType === '將');
}

// 切換回合
function switchTurn() {
    currentPlayer = currentPlayer === 'red' ? 'black' : 'red';
}

// 使用 fetch 從 PHP 讀取 game.txt 並初始化棋盤
function loadGame() {
    fetch('read_game.php')
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                console.error(data.error);
            } else {
                initBoardFromText(data);
            }
        })
        .catch(error => {
            console.error('Error loading the game:', error);
        });
}

// 開始遊戲，讀取 game.txt
loadGame();