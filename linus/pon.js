const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// 皮卡丘和鯉魚王的屬性
const pikachu = {
    x: 50,
    y: 200,
    width: 50,
    height: 50,
    color: "#FFD700", // 金黃色，代表皮卡丘的顏色
    health: 100,
    attack: false,
    defense: false,
    defenseTimer: 0,
    defenseCooldown: 0,
    attackAnimation: 0,
    bullet: { x: 0, y: 0, visible: false, speed: 15 }, // 增加子彈速度屬性
    shield: { visible: false },
    eyes: { color: "black", radius: 3 },
    mouth: { color: "red", width: 10, height: 5 },
    bulletCount: 50 // 新增子彈數量
};

const magikarp = {
    x: 700,
    y: 200,
    width: 50,
    height: 50,
    color: "#FF6347", // 橙紅色，代表鯉魚王的顏色
    health: 100,
    attack: false,
    defense: false,
    defenseTimer: 0,
    defenseCooldown: 0,
    attackAnimation: 0,
    bullet: { x: 0, y: 0, visible: false, speed: 15 }, // 增加子彈速度屬性
    shield: { visible: false },
    eyes: { color: "black", radius: 3 },
    mouth: { color: "white", width: 15, height: 8 },
    bulletCount: 50 // 新增子彈數量
};

const keys = {};

// 監聽按鍵事件
window.addEventListener("keydown", (e) => {
    keys[e.key] = true;
});

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

// 遊戲循環
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

// 更新函數
function update() {
    // 皮卡丘 (WASD 移動, G 攻擊, H 防禦)
    if (keys["w"] && pikachu.y > 0) pikachu.y -= 5;
    if (keys["s"] && pikachu.y < canvas.height - pikachu.height) pikachu.y += 5;
    if (keys["a"] && pikachu.x > 0) pikachu.x -= 5;
    if (keys["d"] && pikachu.x < canvas.width / 2 - pikachu.width) pikachu.x += 5;
    pikachu.attack = keys["g"] && !pikachu.defense && pikachu.bulletCount > 0;
    updateDefense(pikachu, keys["h"]);

    // 鯉魚王 (方向鍵移動, J 攻擊, K 防禦)
    if (keys["ArrowUp"] && magikarp.y > 0) magikarp.y -= 5;
    if (keys["ArrowDown"] && magikarp.y < canvas.height - magikarp.height) magikarp.y += 5;
    if (keys["ArrowLeft"] && magikarp.x > canvas.width / 2) magikarp.x -= 5;
    if (keys["ArrowRight"] && magikarp.x < canvas.width - magikarp.width) magikarp.x += 5;
    magikarp.attack = keys["j"] && !magikarp.defense && magikarp.bulletCount > 0;
    updateDefense(magikarp, keys["k"]);

    // 更新子彈的位置
    updateBulletPosition(pikachu, "right");
    updateBulletPosition(magikarp, "left");

    // 處理攻擊
    handleAttacks();

    // 檢查遊戲是否結束
    checkGameEnd();
}

// 更新防禦狀態
function updateDefense(pokemon, key) {
    if (key && !pokemon.defense && pokemon.defenseCooldown === 0) {
        pokemon.defense = true;
        pokemon.defenseTimer = 180; // 3秒 * 60幀
    }

    if (pokemon.defense) {
        pokemon.defenseTimer--;
        if (pokemon.defenseTimer <= 0) {
            pokemon.defense = false;
            pokemon.defenseCooldown = 300; // 5秒 * 60幀
        }
    }

    if (pokemon.defenseCooldown > 0) {
        pokemon.defenseCooldown--;
    }
}

// 更新子彈的位置
function updateBulletPosition(pokemon, direction) {
    if (pokemon.attack && !pokemon.bullet.visible && !pokemon.defense && pokemon.bulletCount > 0) {
        pokemon.bullet.visible = true;
        pokemon.bulletCount--;
        if (direction === "right") {
            pokemon.bullet.x = pokemon.x + pokemon.width;
            pokemon.bullet.y = pokemon.y + pokemon.height / 2;
        } else {
            pokemon.bullet.x = pokemon.x;
            pokemon.bullet.y = pokemon.y + pokemon.height / 2;
        }
    }
    if (pokemon.bullet.visible) {
        if (direction === "right") {
            pokemon.bullet.x += pokemon.bullet.speed;
        } else {
            pokemon.bullet.x -= pokemon.bullet.speed;
        }
        if (pokemon.bullet.x < 0 || pokemon.bullet.x > canvas.width) {
            pokemon.bullet.visible = false;
        }
    }
}

// 繪製函數
function draw() {
    // 清除畫布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 繪製皮卡丘
    drawPokemon(pikachu);
    ctx.fillText(`生命值: ${pikachu.health}`, 50, 50);
    ctx.fillText(`剩餘子彈: ${pikachu.bulletCount}`, 50, 90);

    // 繪製鯉魚王
    drawPokemon(magikarp);
    ctx.fillText(`生命值: ${magikarp.health}`, 650, 50);
    ctx.fillText(`剩餘子彈: ${magikarp.bulletCount}`, 650, 90);

    // 繪製子彈
    if (pikachu.bullet.visible) {
        drawBullet(pikachu.bullet.x, pikachu.bullet.y);
    }
    if (magikarp.bullet.visible) {
        drawBullet(magikarp.bullet.x, magikarp.bullet.y);
    }

    // 繪製盾牌
    if (pikachu.defense) {
        drawShield(pikachu);
    }
    if (magikarp.defense) {
        drawShield(magikarp);
    }

    // 繪製攻擊動畫
    if (pikachu.attackAnimation > 0) {
        drawAttackAnimation(pikachu, "right");
        pikachu.attackAnimation--;
    }
    if (magikarp.attackAnimation > 0) {
        drawAttackAnimation(magikarp, "left");
        magikarp.attackAnimation--;
    }

    // 繪製防禦冷卻時間
    drawDefenseCooldown(pikachu, 50, 70);
    drawDefenseCooldown(magikarp, 650, 70);
}

// 繪製寶可夢
function drawPokemon(pokemon) {
    // 繪製身體
    ctx.fillStyle = pokemon.color;
    ctx.fillRect(pokemon.x, pokemon.y, pokemon.width, pokemon.height);

    // 繪製眼睛
    ctx.fillStyle = pokemon.eyes.color;
    ctx.beginPath();
    ctx.arc(pokemon.x + pokemon.width * 0.3, pokemon.y + pokemon.height * 0.3, pokemon.eyes.radius, 0, Math.PI * 2);
    ctx.arc(pokemon.x + pokemon.width * 0.7, pokemon.y + pokemon.height * 0.3, pokemon.eyes.radius, 0, Math.PI * 2);
    ctx.fill();

    // 繪製嘴巴
    ctx.fillStyle = pokemon.mouth.color;
    ctx.fillRect(pokemon.x + (pokemon.width - pokemon.mouth.width) / 2, 
                 pokemon.y + pokemon.height * 0.7, 
                 pokemon.mouth.width, pokemon.mouth.height);
}

// 繪製子彈
function drawBullet(x, y) {
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
}

// 繪製盾牌
function drawShield(pokemon) {
    ctx.fillStyle = "rgba(0, 255, 0, 0.5)";
    ctx.beginPath();
    ctx.arc(pokemon.x + pokemon.width / 2, pokemon.y + pokemon.height / 2, 30, 0, Math.PI * 2);
    ctx.fill();
}

// 繪製攻擊動畫
function drawAttackAnimation(pokemon, direction) {
    ctx.fillStyle = "yellow";
    const animationWidth = 30;
    const animationHeight = 10;
    let x, y;
    if (direction === "right") {
        x = pokemon.x + pokemon.width;
        y = pokemon.y + pokemon.height / 2 - animationHeight / 2;
    } else {
        x = pokemon.x - animationWidth;
        y = pokemon.y + pokemon.height / 2 - animationHeight / 2;
    }
    ctx.fillRect(x, y, animationWidth, animationHeight);
}

// 繪製防禦冷卻時間
function drawDefenseCooldown(pokemon, x, y) {
    ctx.fillStyle = "black";
    ctx.font = "14px Arial";
    if (pokemon.defenseCooldown > 0) {
        ctx.fillText(`防禦冷卻: ${Math.ceil(pokemon.defenseCooldown / 60)}秒`, x, y);
    } else if (pokemon.defense) {
        ctx.fillText(`防禦中: ${Math.ceil(pokemon.defenseTimer / 60)}秒`, x, y);
    } else {
        ctx.fillText("防禦就緒", x, y);
    }
}

// 處理攻擊
function handleAttacks() {
    if (pikachu.bullet.visible && checkBulletCollision(pikachu.bullet, magikarp) && !magikarp.defense) {
        magikarp.health -= 10;
        pikachu.bullet.visible = false;
        pikachu.attackAnimation = 10; // 設置攻擊動畫持續時間
    }
    if (magikarp.bullet.visible && checkBulletCollision(magikarp.bullet, pikachu) && !pikachu.defense) {
        pikachu.health -= 10;
        magikarp.bullet.visible = false;
        magikarp.attackAnimation = 10; // 設置攻擊動畫持續時間
    }
}

// 檢查子彈與寶可夢之間的碰撞
function checkBulletCollision(bullet, pokemon) {
    return bullet.x > pokemon.x &&
           bullet.x < pokemon.x + pokemon.width &&
           bullet.y > pokemon.y &&
           bullet.y < pokemon.y + pokemon.height;
}

// 檢查遊戲是否結束
function checkGameEnd() {
    if (pikachu.health <= 0 || magikarp.health <= 0 || (pikachu.bulletCount === 0 && magikarp.bulletCount === 0)) {
        let winner;
        if (pikachu.health <= 0) {
            winner = "鯉魚王";
        } else if (magikarp.health <= 0) {
            winner = "皮卡丘";
        } else if (pikachu.health > magikarp.health) {
            winner = "皮卡丘";
        } else if (magikarp.health > pikachu.health) {
            winner = "鯉魚王";
        } else {
            winner = "平局";
        }

        if (winner === "平局") {
            alert("平局！");
        } else {
            alert(`${winner}獲勝！`);
        }
        resetGame();
    }
}

// 重置遊戲
function resetGame() {
    pikachu.x = 50;
    pikachu.y = 200;
    pikachu.health = 100;
    pikachu.defense = false;
    pikachu.defenseTimer = 0;
    pikachu.defenseCooldown = 0;
    pikachu.bulletCount = 50;
    magikarp.x = 700;
    magikarp.y = 200;
    magikarp.health = 100;
    magikarp.defense = false;
    magikarp.defenseTimer = 0;
    magikarp.defenseCooldown = 0;
    magikarp.bulletCount = 50;
}

// 開始遊戲循環
gameLoop();