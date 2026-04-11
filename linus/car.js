const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const carWidth = 50;
const carHeight = 100;
let carX = canvas.width / 2 - carWidth / 2;
let carY = canvas.height - carHeight - 20;
const carSpeed = 10;

let obstacles = [];
const obstacleWidth = 50;
const obstacleHeight = 50;
let obstacleSpeed = 5;

let lives = 3;
let gameOver = false;
let score = 0;
let startTime = Date.now();

function drawCar() {
  ctx.fillStyle = "red";
  ctx.fillRect(carX, carY, carWidth, carHeight);
}

function drawObstacles() {
  obstacles.forEach(obstacle => {
    ctx.fillStyle = obstacle.color;
    ctx.fillRect(obstacle.x, obstacle.y, obstacleWidth, obstacleHeight);
  });
}

function drawLives() {
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText(`Lives: ${lives}`, 20, 30);
}

function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText(`Score: ${score}`, 20, 60);
}

function updateObstacles() {
  obstacles.forEach(obstacle => {
    obstacle.y += obstacleSpeed;
  });

  if (Math.random() < 0.02) {
    const obstacleX = Math.random() * (canvas.width - obstacleWidth);
    const color = Math.random() > 0.5 ? "gray" : "green";
    obstacles.push({ x: obstacleX, y: -obstacleHeight, color });
  }

  obstacles = obstacles.filter(obstacle => obstacle.y < canvas.height);
}

function detectCollision() {
  obstacles.forEach(obstacle => {
    if (
      carX < obstacle.x + obstacleWidth &&
      carX + carWidth > obstacle.x &&
      carY < obstacle.y + obstacleHeight &&
      carY + carHeight > obstacle.y
    ) {
      lives--;
      obstacle.y = canvas.height; // Remove obstacle after collision
      if (lives <= 0) {
        gameOver = true;
      }
    }
  });
}

function handleGameOver() {
  ctx.fillStyle = "white";
  ctx.font = "40px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2);
  ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 50);
}

function updateScoreAndSpeed() {
  const elapsedTime = (Date.now() - startTime) / 1000;
  score = Math.floor(elapsedTime * 10); // Score increases over time
  obstacleSpeed = 5 + Math.floor(elapsedTime / 5); // Increase speed every 5 seconds
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    drawCar();
    drawObstacles();
    drawLives();
    drawScore();
    updateObstacles();
    detectCollision();
    updateScoreAndSpeed();
    requestAnimationFrame(gameLoop);
  } else {
    handleGameOver();
  }
}

document.addEventListener("keydown", event => {
  if (event.key === "a" || event.key === "A") {
    if (carX > 0) {
      carX -= carSpeed;
    }
  }
  if (event.key === "d" || event.key === "D") {
    if (carX < canvas.width - carWidth) {
      carX += carSpeed;
    }
  }
});

gameLoop();
