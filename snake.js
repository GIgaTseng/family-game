const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 设置画布大小
canvas.width = 600;
canvas.height = 600;

const gridSize = 20;
const borderSize = 20;
let snake = [{x: 300, y: 300}];
let direction = {x: 0, y: 0};
let food = {x: 0, y: 0, color: 'red', points: 1, timer: 0};
let score = 0;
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
    scoreElement.textContent = `分数: ${score}`;
}

// 更新蛇的速度
function updateSpeed() {
    snakeSpeed = 5 + Math.floor(score / 5);
}

// 生成随机食物
function spawnFood() {
    const randomX = borderSize + Math.floor(Math.random() * ((canvas.width - 2 * borderSize) / gridSize)) * gridSize;
    const randomY = borderSize + Math.floor(Math.random() * ((canvas.height - 2 * borderSize) / gridSize)) * gridSize;
    
    const randomValue = Math.random();
    
    if (randomValue < 0.4) { // 40% 概率生成红色食物
        food = {x: randomX, y: randomY, color: 'red', points: 1, timer: 0};
    } else if (randomValue < 0.8) { // 40% 概率生成紫色食物
        food = {x: randomX, y: randomY, color: 'purple', points: 5, timer: 5, expired: false};
    } else { // 20% 概率生成绿色食物 (红色概率的1/3)
        food = {x: randomX, y: randomY, color: 'green', points: 3, timer: 0};
    }
}

// 初始化食物
spawnFood();

// 处理键盘输入
document.addEventListener('keydown', (e) => {
    switch (e.key) {
        case 'ArrowUp':
            if (direction.y === 0) direction = {x: 0, y: -gridSize};
            break;
        case 'ArrowDown':
            if (direction.y === 0) direction = {x: 0, y: gridSize};
            break;
        case 'ArrowLeft':
            if (direction.x === 0) direction = {x: -gridSize, y: 0};
            break;
        case 'ArrowRight':
            if (direction.x === 0) direction = {x: gridSize, y: 0};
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
    const head = {x: snake[0].x + direction.x, y: snake[0].y + direction.y};

    // 检查边界条件
    if (head.x < borderSize || head.x >= canvas.width - borderSize || 
        head.y < borderSize || head.y >= canvas.height - borderSize || collision(head)) {
        alert('游戏结束！得分：' + score);
        snake = [{x: 300, y: 300}];
        direction = {x: 0, y: 0};
        score = 0;
        snakeSpeed = 5;
        updateScore();
        spawnFood();
        return;
    }

    snake.unshift(head);

    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        if (food.color === 'purple') {
            score += food.expired ? 0 : Math.ceil(food.timer); // 如果紫色食物过期，得0分
        } else {
            score += food.points; // 其他颜色食物的分数不变
        }
        updateScore();
        updateSpeed();
        spawnFood(); // 生成新的食物
    } else {
        snake.pop();
    }

    // 更新紫色食物计时器
    if (food.color === 'purple' && !food.expired) {
        food.timer -= secondsSinceLastRender;
        if (food.timer <= 0) {
            food.timer = 0;
            food.expired = true;
        }
    }

    // 绘制游戏元素
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBorder();
    drawSnake();
    drawFood();

    requestAnimationFrame(gameLoop);
}

// 绘制边框
function drawBorder() {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, borderSize);
    ctx.fillRect(0, canvas.height - borderSize, canvas.width, borderSize);
    ctx.fillRect(0, 0, borderSize, canvas.height);
    ctx.fillRect(canvas.width - borderSize, 0, borderSize, canvas.height);
}

// 绘制蛇
function drawSnake() {
    for (let i = 0; i < snake.length; i++) {
        if (i === 0) {
            // 蛇头
            ctx.fillStyle = 'blue';
        } else {
            // 蛇身，改为灰色
            ctx.fillStyle = 'gray';
        }
        ctx.fillRect(snake[i].x, snake[i].y, gridSize, gridSize);
    }
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = food.color;
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
    if (food.color === 'purple') {
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(food.expired ? '0' : Math.ceil(food.timer).toString(), food.x + gridSize / 2, food.y + gridSize / 2);
    }
}

// 检查是否碰撞
function collision(head) {
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }
    return false;
}

// 启动游戏循环
updateScore();
requestAnimationFrame(gameLoop);