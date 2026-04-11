const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const player1 = {
    x: 200,  // 玩家1的X轴位置已更新
    y: 500,  // 盘子的Y轴位置
    width: 150,  // 盘子宽度
    height: 20,
    dx: 2,  // 盘子的移动速度
    iceBlocks: [],
    remainingIce: 50
};

const player2 = {
    x: 600,  // 玩家2的X轴位置已更新
    y: 500,  // 盘子的Y轴位置
    width: 150,  // 盘子宽度
    height: 20,
    dx: 2,  // 盘子的移动速度
    iceBlocks: [],
    remainingIce: 50
};

const fallingIceBlocks = [];
const maxIceBlocks = 10;
let iceSpeed = 2;

// 玩家1和玩家2的刨冰出口位置
const player1Outlet = { x: 200, y: 20 };
const player2Outlet = { x: 600, y: 20 };

function drawPlayer(player) {
    ctx.fillStyle = 'blue';
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

// 修改 drawIceBlock 函数
function drawIceBlock(x, y) {
    ctx.fillStyle = 'lightblue';
    ctx.fillRect(x, y, 20, 20);
    ctx.strokeRect(x, y, 20, 20);
}

function drawOutlet(x, y) {
    ctx.fillStyle = 'gray';
    ctx.fillRect(x - 10, y, 20, 20);
}

function drawDivider() {
    ctx.strokeStyle = 'red';
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
}

function movePlayers() {
    const player1OldX = player1.x;
    const player2OldX = player2.x;

    player1.x += player1.dx;
    player2.x += player2.dx;

    // 限制玩家1盘子的移动范围在左半边
    if (player1.x + player1.width > canvas.width / 2 || player1.x < 0) {
        player1.dx *= -1;
        player1.x = player1OldX;
    }

    // 限制玩家2盘子的移动范围在右半边
    if (player2.x + player2.width > canvas.width || player2.x < canvas.width / 2) {
        player2.dx *= -1;
        player2.x = player2OldX;
    }

    // 移动盘子上的冰块
    const player1Move = player1.x - player1OldX;
    const player2Move = player2.x - player2OldX;

    player1.iceBlocks.forEach(block => {
        block.x += player1Move;
    });

    player2.iceBlocks.forEach(block => {
        block.x += player2Move;
    });
}

// 修改 dropIce 函数
function dropIce(player, outlet) {
    if (player.remainingIce > 0 && fallingIceBlocks.length < maxIceBlocks) {
        fallingIceBlocks.push({
            player: player,
            x: outlet.x,
            y: outlet.y
        });
        player.remainingIce--;
    }
}

function updateFallingIceBlocks() {
    fallingIceBlocks.forEach((block, index) => {
        block.y += iceSpeed;
        const player = block.player;

        let canStack = false;
        let stackY = player.y - 20;

        // 检查是否可以堆叠在其他冰块上
        for (let i = player.iceBlocks.length - 1; i >= 0; i--) {
            const existingBlock = player.iceBlocks[i];
            if (block.x < existingBlock.x + 20 && block.x + 20 > existingBlock.x) {
                if (block.y + 20 <= existingBlock.y && block.y + 20 + iceSpeed > existingBlock.y) {
                    canStack = true;
                    stackY = existingBlock.y - 20;
                    break;
                }
            }
        }

        // 如果没有找到可堆叠的冰块，检查是否直接接触盘子
        if (!canStack && block.x + 20 > player.x && block.x < player.x + player.width && 
            block.y + 20 <= player.y && block.y + 20 + iceSpeed > player.y) {
            canStack = true;
            stackY = player.y - 20;
        }

        // 如果可以堆叠，则添加冰块
        if (canStack) {
            player.iceBlocks.push({ x: block.x, y: stackY });
            fallingIceBlocks.splice(index, 1);
        }

        // 如果冰块超出画面底部，则移除
        if (block.y > canvas.height) {
            fallingIceBlocks.splice(index, 1);
        }
    });
}

// 修改 drawPlayerIceBlocks 函数
function drawPlayerIceBlocks(player) {
    player.iceBlocks.forEach(block => {
        drawIceBlock(block.x, block.y);
    });
}

// 修改 drawFallingIceBlocks 函数
function drawFallingIceBlocks() {
    fallingIceBlocks.forEach(block => {
        drawIceBlock(block.x, block.y);
    });
}

function drawRemainingIce(player, x, y) {
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`剩余冰块: ${player.remainingIce}`, x, y);
}

function gameOver() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'black';
    ctx.font = '30px Arial';
    ctx.fillText("游戏结束!", canvas.width / 2 - 70, canvas.height / 2);
    
    const player1Height = calculateIceHeight(player1);
    const player2Height = calculateIceHeight(player2);
    
    if (player1Height > player2Height) {
        ctx.fillText("玩家1获胜!", canvas.width / 2 - 70, canvas.height / 2 + 50);
    } else if (player2Height > player1Height) {
        ctx.fillText("玩家2获胜!", canvas.width / 2 - 70, canvas.height / 2 + 50);
    } else {
        ctx.fillText("平局!", canvas.width / 2 - 40, canvas.height / 2 + 50);
    }
    
    ctx.font = '20px Arial';
    ctx.fillText(`玩家1高度: ${player1Height}`, canvas.width / 2 - 150, canvas.height / 2 + 100);
    ctx.fillText(`玩家2高度: ${player2Height}`, canvas.width / 2 + 50, canvas.height / 2 + 100);
}

// 修改计算冰块高度的函数
function calculateIceHeight(player) {
    if (player.iceBlocks.length === 0) return 0;
    const lowestY = player.y;
    const highestY = Math.min(...player.iceBlocks.map(block => block.y));
    return Math.floor((lowestY - highestY) / 20);
}

function drawHeight(player, x, y) {
    const height = calculateIceHeight(player);
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`高度: ${height}`, x, y);
}

function update() {
    if ((player1.remainingIce > 0 || player2.remainingIce > 0) || fallingIceBlocks.length > 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        movePlayers();
        updateFallingIceBlocks();
        drawDivider();
        drawPlayer(player1);
        drawPlayer(player2);
        drawPlayerIceBlocks(player1);
        drawPlayerIceBlocks(player2);
        drawFallingIceBlocks();
        drawOutlet(player1Outlet.x, player1Outlet.y);
        drawOutlet(player2Outlet.x, player2Outlet.y);
        
        drawHeight(player1, 10, 30);
        drawHeight(player2, canvas.width - 100, 30);
        
        drawRemainingIce(player1, 10, 60);
        drawRemainingIce(player2, canvas.width - 100, 60);
        
        requestAnimationFrame(update);
    } else {
        gameOver();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'd') {
        dropIce(player1, player1Outlet);
    } else if (e.key === 'l') {
        dropIce(player2, player2Outlet);
    }
});

update();