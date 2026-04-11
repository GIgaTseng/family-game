const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 设置画布大小
canvas.width = 600;
canvas.height = 600;

const gridSize = 20;
const borderSize = 20;
let snake1 = [{x: 200, y: 300}];
let snake2 = [{x: 400, y: 300}];
let direction1 = {x: 0, y: 0}; // 蛇1初始静止
let direction2 = {x: 0, y: 0}; // 蛇2初始静止
let snake1Moving = false;
let snake2Moving = false;
let food = {x: 0, y: 0, color: 'red', points: 1, timer: 0};
let score1 = 0;
let score2 = 0;
let lastRenderTime = 0;
let snakeSpeed = 5; // 初始速度

// 添加分数显示元素
const scoreElement = document.createElement('div');
scoreElement.style.position = 'absolute';
scoreElement.style.top = '10px';
scoreElement.style.left = '10px';
scoreElement.style.color = 'white';
scoreElement.style.fontSize = '20px';
document.body.appendChild(scoreElement);

// 更新分数显示
function updateScore() {
    scoreElement.textContent = `玩家1分数: ${score1} | 玩家2分数: ${score2}`;
}

// 更新蛇的速度
function updateSpeed() {
    snakeSpeed = 5 + Math.floor((score1 + score2) / 5);
}

// 生成随机食物
function spawnFood() {
    const randomX = borderSize + Math.floor(Math.random() * ((canvas.width - 2 * borderSize) / gridSize)) * gridSize;
    const randomY = borderSize + Math.floor(Math.random() * ((canvas.height - 2 * borderSize) / gridSize)) * gridSize;
    
    const randomValue = Math.random();
    
    if (randomValue < 0.3) { // 30% 概率生成红色食物
        food = {x: randomX, y: randomY, color: 'red', points: 1, timer: 0};
    } else if (randomValue < 0.6) { // 30% 概率生成紫色食物
        food = {x: randomX, y: randomY, color: 'purple', points: 5, timer: 5, expired: false};
    } else if (randomValue < 0.8) { // 20% 概率生成绿色食物
        food = {x: randomX, y: randomY, color: 'green', points: 3, timer: 0};
    } else { // 20% 概率生成变色食物
        food = {x: randomX, y: randomY, color: 'green', points: 3, timer: 0, isChanging: true, changeTimer: 0};
    }
}

// 初始化食物
spawnFood();

// 处理键盘输入
document.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
            if (direction2.y === 0) {
                direction2 = {x: 0, y: -gridSize};
                snake2Moving = true;
            }
            break;
        case 'ArrowDown':
            if (direction2.y === 0) {
                direction2 = {x: 0, y: gridSize};
                snake2Moving = true;
            }
            break;
        case 'ArrowLeft':
            if (direction2.x === 0) {
                direction2 = {x: -gridSize, y: 0};
                snake2Moving = true;
            }
            break;
        case 'ArrowRight':
            if (direction2.x === 0) {
                direction2 = {x: gridSize, y: 0};
                snake2Moving = true;
            }
            break;
        case 'w':
            if (direction1.y === 0) {
                direction1 = {x: 0, y: -gridSize};
                snake1Moving = true;
            }
            break;
        case 's':
            if (direction1.y === 0) {
                direction1 = {x: 0, y: gridSize};
                snake1Moving = true;
            }
            break;
        case 'a':
            if (direction1.x === 0) {
                direction1 = {x: -gridSize, y: 0};
                snake1Moving = true;
            }
            break;
        case 'd':
            if (direction1.x === 0) {
                direction1 = {x: gridSize, y: 0};
                snake1Moving = true;
            }
            break;
    }
});

// 游戏循环
function gameLoop(currentTime) {
    // 控制游戏速度
    const secondsSinceLastRender = (currentTime - lastRenderTime) / 1000;
    if (secondsSinceLastRender < 1 / snakeSpeed) {
        requestAnimationFrame(gameLoop);
        return;
    }
    lastRenderTime = currentTime;

    // 更新蛇的位置
    const head1 = snake1Moving
        ? {x: snake1[0].x + direction1.x, y: snake1[0].y + direction1.y}
        : {x: snake1[0].x, y: snake1[0].y};
    const head2 = snake2Moving
        ? {x: snake2[0].x + direction2.x, y: snake2[0].y + direction2.y}
        : {x: snake2[0].x, y: snake2[0].y};

    // 检查边界条件和碰撞
    if (checkGameOver(head1, snake1) || checkGameOver(head2, snake2)) {
        return;
    }

    // 无论是否吃到食物，都要移动蛇
    snake1.unshift(head1);
    snake2.unshift(head2);

    let snake1Ate = false;
    let snake2Ate = false;

    // 检查是否吃到食物
    if (head1.x === food.x && head1.y === food.y) {
        handleEatFood(1);
        snake1Ate = true;
    } else if (head2.x === food.x && head2.y === food.y) {
        handleEatFood(2);
        snake2Ate = true;
    }

    // 如果没有吃到食物，则移除蛇尾
    if (!snake1Ate) {
        snake1.pop();
    }
    if (!snake2Ate) {
        snake2.pop();
    }

    // 更新紫色食物计时器
    if (food.color === 'purple' && !food.expired) {
        food.timer -= secondsSinceLastRender;
        if (food.timer <= 0) {
            food.timer = 0;
            food.expired = true;
        }
    }

    // 新变色食物
    if (food.isChanging) {
        food.changeTimer += secondsSinceLastRender;
        if (food.changeTimer >= 1) {
            food.changeTimer = 0;
            if (food.color === 'green') {
                food.color = 'red';
                food.points = 1;
            } else {
                food.color = 'green';
                food.points = 3;
            }
        }
    }

    // 绘制游戏元素
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBorder();
    drawSnake(snake1, 'blue', 'lightblue');
    drawSnake(snake2, 'orange', 'pink');
    drawFood();

    requestAnimationFrame(gameLoop);
}

function checkGameOver(head, snake) {
    if (head.x < borderSize || head.x >= canvas.width - borderSize || 
        head.y < borderSize || head.y >= canvas.height - borderSize || 
        collision(head, snake) || 
        collision(head, snake === snake1 ? snake2 : snake1)) {
        alert(`游戏结束！\n玩家1得分：${score1}\n玩家2得分：${score2}`);
        
        resetGame();
        return true;
    }
    return false;
}

function handleEatFood(player) {
    if (food.color === 'purple') {
        if (player === 1) {
            score1 += food.expired ? 0 : Math.ceil(food.timer);
        } else {
            score2 += food.expired ? 0 : Math.ceil(food.timer);
        }
    } else {
        if (player === 1) {
            score1 += food.points;
        } else {
            score2 += food.points;
        }
    }
    updateScore();
    updateSpeed();
    spawnFood();
}

function resetGame() {
    snake1 = [{x: 200, y: 300}];
    snake2 = [{x: 400, y: 300}];
    direction1 = {x: 0, y: 0}; // 蛇1初始静止
    direction2 = {x: 0, y: 0}; // 蛇2初始静止
    snake1Moving = false;
    snake2Moving = false;
    score1 = 0;
    score2 = 0;
    snakeSpeed = 5;
    updateScore();
    spawnFood();
}

// 绘制边框
function drawBorder() {
    // 创建渐变色
    const gradientTop = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradientTop.addColorStop(0, "red");
    gradientTop.addColorStop(0.5, "yellow");
    gradientTop.addColorStop(1, "green");

    const gradientBottom = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradientBottom.addColorStop(0, "blue");
    gradientBottom.addColorStop(0.5, "indigo");
    gradientBottom.addColorStop(1, "violet");

    const gradientLeft = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradientLeft.addColorStop(0, "orange");
    gradientLeft.addColorStop(1, "purple");

    const gradientRight = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradientRight.addColorStop(0, "cyan");
    gradientRight.addColorStop(1, "magenta");

    // 绘制彩色边框
    ctx.fillStyle = gradientTop;
    ctx.fillRect(0, 0, canvas.width, borderSize);

    ctx.fillStyle = gradientBottom;
    ctx.fillRect(0, canvas.height - borderSize, canvas.width, borderSize);

    ctx.fillStyle = gradientLeft;
    ctx.fillRect(0, 0, borderSize, canvas.height);

    ctx.fillStyle = gradientRight;
    ctx.fillRect(canvas.width - borderSize, 0, borderSize, canvas.height);
}

// 绘制蛇
function drawSnake(snake, headColor, bodyColor) {
    for (let i = 0; i < snake.length; i++) {
        ctx.fillStyle = i === 0 ? headColor : bodyColor;
        ctx.fillRect(snake[i].x, snake[i].y, gridSize, gridSize);
        
        // 为蛇头添加眼睛和圣诞帽
        if (i === 0) {
            // 眼睛
            ctx.fillStyle = 'black';
            ctx.fillRect(snake[i].x + gridSize / 4, snake[i].y + gridSize / 4, gridSize / 6, gridSize / 6);
            ctx.fillRect(snake[i].x + gridSize * 3/4 - gridSize / 6, snake[i].y + gridSize / 4, gridSize / 6, gridSize / 6);
            
            // 圣诞帽
            ctx.fillStyle = 'red';
            ctx.beginPath();
            ctx.moveTo(snake[i].x, snake[i].y);
            ctx.lineTo(snake[i].x + gridSize / 2, snake[i].y - gridSize / 2);
            ctx.lineTo(snake[i].x + gridSize, snake[i].y);
            ctx.fill();
            
            // 帽子白色边缘
            ctx.fillStyle = 'white';
            ctx.fillRect(snake[i].x, snake[i].y, gridSize, gridSize / 6);
            
            // 帽子顶部的小球
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(snake[i].x + gridSize / 2, snake[i].y - gridSize / 2, gridSize / 6, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

// 绘制食物
function drawFood() {
    // 绘制食物主体
    ctx.fillStyle = food.color;
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
    
    // 绘制更大的草状装饰
    ctx.fillStyle = 'green';
    ctx.beginPath();
    ctx.moveTo(food.x + gridSize / 2, food.y);
    ctx.lineTo(food.x + gridSize / 2 - 6, food.y - 10);
    ctx.lineTo(food.x + gridSize / 2 + 6, food.y - 10);
    ctx.closePath();
    ctx.fill();
    
    // 为紫色食物添加计时器文本
    if (food.color === 'purple') {
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(food.expired ? '0' : Math.ceil(food.timer).toString(), food.x + gridSize / 2, food.y + gridSize / 2);
    }
    
    // 为变色食物添加指示器
    if (food.isChanging) {
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(food.x + gridSize / 2, food.y + gridSize / 2, 3, 0, 2 * Math.PI);
        ctx.fill();
    }
}

// 检查是否碰撞
function collision(head, snake) {
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

updateScore();
requestAnimationFrame(gameLoop);