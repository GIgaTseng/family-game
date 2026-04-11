let score = 5; // 初始分數
let dogEating = false; // 狗狗是否在吃骨頭
let bowlHasBone = false; // 盤子是否有骨頭
const scoreDisplay = document.getElementById("score");
const dog = document.getElementById("dog");
const dogBowl = document.getElementById("dog-bowl");
const sendBoneButton = document.getElementById("send-bone");

// 狗狗吃骨頭的邏輯
function dogEat() {
  if (bowlHasBone) {
    dog.textContent = "🐶🍖"; // 狗狗正在吃骨頭
    bowlHasBone = false; // 清空盤子
    dogBowl.textContent = "狗狗盤子";
    dogEating = true;

    setTimeout(() => {
      dog.textContent = "🐶"; // 吃完骨頭
      dogEating = false;
    }, 2000);
  } else if (!dogEating) {
    score--; // 扣分
    scoreDisplay.textContent = `分數: ${score}`;
    if (score <= 0) {
      alert("遊戲結束！分數扣光了！");
      resetGame();
    }
  }
}

// 按下送骨頭按鈕
sendBoneButton.addEventListener("click", () => {
  if (!bowlHasBone) {
    bowlHasBone = true;
    dogBowl.textContent = "骨頭🍖";
  }
});

// 遊戲重置
function resetGame() {
  score = 5;
  bowlHasBone = false;
  dogEating = false;
  dog.textContent = "🐶";
  dogBowl.textContent = "狗狗盤子";
  scoreDisplay.textContent = `分數: ${score}`;
}

// 狗狗每隔3秒檢查一次
setInterval(dogEat, 3000);