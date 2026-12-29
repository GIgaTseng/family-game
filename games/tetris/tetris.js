const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const grid = 20; // 每个块的大小
const tetrominoes = [
    // I
    [
        [1, 1, 1, 1]
    ],
    // O
    [
        [1, 1],
        [1, 1]
    ],
    // T
    [
        [0, 1, 0],
        [1, 1, 1]
    ],
    // S
    [
        [0, 1, 1],
        [1, 1, 0]
    ],
    // Z
    [
        [1, 1, 0],
        [0, 1, 1]
    ],
    // J
    [
        [1, 0, 0],
        [1, 1, 1]
    ],
    // L
    [
        [0, 0, 1],
        [1, 1, 1]
    ]
];

const colors = ['cyan', 'yellow', 'purple', 'green', 'red', 'blue', 'orange'];

canvas.width = grid * 10;
canvas.height = grid * 20;

let board = Array.from({ length: 20 }, () => Array(10).fill(0));
let currentPiece = randomPiece();
let piecePos = { x: 3, y: 0 };
let gameOver = false;
let baseDropInterval = 1000; // 基礎下落間隔
let dropInterval = baseDropInterval;
let lastTime = 0;
let score = 0; // 新增：分数变量

// 生成随机方块
function randomPiece() {
    const index = Math.floor(Math.random() * tetrominoes.length);
    return {
        shape: tetrominoes[index],
        color: colors[index]
    };
}

// 顺时针旋转矩阵
function rotateMatrix(matrix) {
    return matrix[0].map((_, index) =>
        matrix.map(row => row[index]).reverse()
    );
}

// 逆时针旋转矩阵
function rotateMatrixCounterClockwise(matrix) {
    return matrix[0].map((_, index) =>
        matrix.map(row => row[row.length - 1 - index])
    );
}

// 尝试旋转
function tryRotate(rotateFunc) {
    const originalShape = currentPiece.shape;
    const rotatedShape = rotateFunc(currentPiece.shape);
    const originalX = piecePos.x;
    const originalY = piecePos.y;
    
    currentPiece.shape = rotatedShape;
    
    // 尝试不同的位置调整
    const kicks = [
        {x: 0, y: 0},  // 原位置
        {x: -1, y: 0}, // 左移1格
        {x: 1, y: 0},  // 右移1格
        {x: 0, y: -1}, // 上移1格（用于I型方块）
        {x: -2, y: 0}, // 左移2格（用于I型方块）
        {x: 2, y: 0},  // 右移2格（用于I型方块）
    ];
    
    for (let kick of kicks) {
        piecePos.x = originalX + kick.x;
        piecePos.y = originalY + kick.y;
        if (!collide(board, currentPiece, piecePos)) {
            drawBoard();
            drawPiece(currentPiece);
            return true; // 找到有效位置，旋转成功
        }
    }
    
    // 如果所有尝试都失败，恢复原始形状和位置
    currentPiece.shape = originalShape;
    piecePos.x = originalX;
    piecePos.y = originalY;
    return false; // 旋转失败
}

// 顺时针旋转
function rotateClockwise() {
    tryRotate(rotateMatrix);
}

// 逆时针旋转
function rotateCounterClockwise() {
    tryRotate(rotateMatrixCounterClockwise);
}

// 检查碰撞
function collide(board, piece, pos) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x] &&
                (board[y + pos.y] && board[y + pos.y][x + pos.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

// 将方块固定到棋盘上
function merge(board, piece) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                board[y + piecePos.y][x + piecePos.x] = piece.color;
            }
        }
    }
}

// 修改 clearRows 函数
function clearRows() {
    let rowsCleared = 0;
    outer: for (let y = board.length - 1; y >= 0; y--) {
        for (let x = 0; x < board[y].length; x++) {
            if (!board[y][x]) {
                continue outer;
            }
        }
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        y++;
        rowsCleared++;
    }
    updateScore(rowsCleared);
}

// 新增 updateScore 函数
function updateScore(rowsCleared) {
    switch (rowsCleared) {
        case 1:
            score += 1;
            break;
        case 2:
            score += 2;
            break;
        case 3:
            score += 3;
            break;
        case 4:
            score += 5;
            break;
    }
    document.getElementById('score').textContent = `分数: ${score}`;
    updateSpeed(); // 更新速度
}

// 修改 updateSpeed 函数
function updateSpeed() {
    const level = Math.floor(score / 10);
    dropInterval = Math.max(100, baseDropInterval - level * 100);
    // 可以在控制台輸出當前速度，方便調試
    console.log(`當前分數: ${score}, 當前速度: ${dropInterval}ms`);
}

// 下落方块
function drop() {
    piecePos.y++;
    if (collide(board, currentPiece, piecePos)) {
        piecePos.y--;
        merge(board, currentPiece);
        clearRows();
        currentPiece = randomPiece();
        piecePos = { x: 3, y: 0 };
        if (collide(board, currentPiece, piecePos)) {
            gameOver = true;
        }
    }
}

// 向左移动
function moveLeft() {
    piecePos.x--;
    if (collide(board, currentPiece, piecePos)) {
        piecePos.x++;
    }
}

// 向右移动
function moveRight() {
    piecePos.x++;
    if (collide(board, currentPiece, piecePos)) {
        piecePos.x--;
    }
}

// 绘制方块
function drawPiece(piece, offsetX = 0, offsetY = 0) {
    ctx.fillStyle = piece.color;
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                ctx.fillRect((x + piecePos.x + offsetX) * grid, (y + piecePos.y + offsetY) * grid, grid, grid);
            }
        }
    }
}

// 修改 drawBoard 函数
function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < board.length; y++) {
        for (let x = 0; x < board[y].length; x++) {
            if (board[y][x]) {
                ctx.fillStyle = board[y][x];
                ctx.fillRect(x * grid, y * grid, grid, grid);
            }
        }
    }
    
    // 绘制分数
    // ctx.fillStyle = 'white';
    // ctx.font = '20px Arial';
    // ctx.fillText(`score: ${score}`, 10, 30);
}

// 游戏主循环
function update(time = 0) {
    document.getElementById('score').textContent = `score: ${score}`;
    
    const deltaTime = time - lastTime;

    if (deltaTime > dropInterval) {
        drop();
        lastTime = time;  // 更新lastTime
    }

    drawBoard();
    drawPiece(currentPiece);

    if (!gameOver) {
        requestAnimationFrame(update);
    } else {
        alert('Game Over!');
    }
}

// 修改键盘事件监听器
document.addEventListener('keydown', (e) => {
    if (gameOver) return;  // 如果游戏结束，不处理按键

    switch (e.key) {
        case 'ArrowLeft':
        case 'a':
            moveLeft();
            break;
        case 'ArrowRight':
        case 'd':
            moveRight();
            break;
        case 'ArrowUp':
        case 'j':
            rotateClockwise();
            break;
        case 'k':
            rotateCounterClockwise();
            break;
        case 'ArrowDown':
        case 's':
            drop();
            break;
        case ' ':
        case 'w':
            while (!collide(board, currentPiece, piecePos)) {
                piecePos.y++;
            }
            piecePos.y--;
            drop();
            break;
    }
    
    drawBoard();
    drawPiece(currentPiece);
});

update();