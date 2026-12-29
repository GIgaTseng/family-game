const pokemons = [
    { name: "皮卡丘", image: "https://img.pokemondb.net/artwork/large/pikachu.jpg" },
    { name: "妙蛙種子", image: "https://img.pokemondb.net/artwork/large/bulbasaur.jpg" },
    { name: "小火龍", image: "https://img.pokemondb.net/artwork/large/charmander.jpg" },
    { name: "傑尼龜", image: "https://img.pokemondb.net/artwork/large/squirtle.jpg" },
    { name: "胖丁", image: "https://img.pokemondb.net/artwork/large/jigglypuff.jpg" },
    { name: "喵喵", image: "https://img.pokemondb.net/artwork/large/meowth.jpg" },
    { name: "超夢", image: "https://img.pokemondb.net/artwork/large/mewtwo.jpg" },
    { name: "噴火龍", image: "https://img.pokemondb.net/artwork/large/charizard.jpg" },
    { name: "水箭龜", image: "https://img.pokemondb.net/artwork/large/blastoise.jpg" },
    { name: "妙蛙花", image: "https://img.pokemondb.net/artwork/large/venusaur.jpg" },
    { name: "伊布", image: "https://img.pokemondb.net/artwork/large/eevee.jpg" },
    { name: "雷丘", image: "https://img.pokemondb.net/artwork/large/raichu.jpg" },
    { name: "火焰鳥", image: "https://img.pokemondb.net/artwork/large/moltres.jpg" },
    { name: "急凍鳥", image: "https://img.pokemondb.net/artwork/large/articuno.jpg" },
    { name: "閃電鳥", image: "https://img.pokemondb.net/artwork/large/zapdos.jpg" },
    { name: "卡比獸", image: "https://img.pokemondb.net/artwork/large/snorlax.jpg" },
    { name: "夢幻", image: "https://img.pokemondb.net/artwork/large/mew.jpg" },
    { name: "火恐龍", image: "https://img.pokemondb.net/artwork/large/charmeleon.jpg" },
    { name: "可達鴨", image: "https://img.pokemondb.net/artwork/large/psyduck.jpg" },
    { name: "呆呆獸", image: "https://img.pokemondb.net/artwork/large/slowpoke.jpg" },
    { name: "耿鬼", image: "https://img.pokemondb.net/artwork/large/gengar.jpg" },
    { name: "暴鯉龍", image: "https://img.pokemondb.net/artwork/large/gyarados.jpg" },
    { name: "化石翼龍", image: "https://img.pokemondb.net/artwork/large/aerodactyl.jpg" },
    { name: "快龍", image: "https://img.pokemondb.net/artwork/large/dragonite.jpg" },
    { name: "大岩蛇", image: "https://img.pokemondb.net/artwork/large/onix.jpg" },
    { name: "鐵甲暴龍", image: "https://img.pokemondb.net/artwork/large/rhydon.jpg" },
    { name: "袋獸", image: "https://img.pokemondb.net/artwork/large/kangaskhan.jpg" },
    { name: "大比鳥", image: "https://img.pokemondb.net/artwork/large/pidgeot.jpg" },
    { name: "大針蜂", image: "https://img.pokemondb.net/artwork/large/beedrill.jpg" },
    { name: "大嘴蝠", image: "https://img.pokemondb.net/artwork/large/golbat.jpg" },
    { name: "大舌頭", image: "https://img.pokemondb.net/artwork/large/lickitung.jpg" },
    { name: "大甲", image: "https://img.pokemondb.net/artwork/large/pinsir.jpg" },
    { name: "大蔥鴨", image: "https://img.pokemondb.net/artwork/large/farfetchd.jpg" },
    { name: "大奶罐", image: "https://img.pokemondb.net/artwork/large/miltank.jpg" },
    { name: "大鋼蛇", image: "https://img.pokemondb.net/artwork/large/steelix.jpg" },
    { name: "大嘴娃", image: "https://img.pokemondb.net/artwork/large/jynx.jpg" },
    { name: "大力鱷", image: "https://img.pokemondb.net/artwork/large/feraligatr.jpg" },
    { name: "大王燕", image: "https://img.pokemondb.net/artwork/large/swellow.jpg" },
    { name: "大嘴鷗", image: "https://img.pokemondb.net/artwork/large/pelipper.jpg" },
    { name: "大狼犬", image: "https://img.pokemondb.net/artwork/large/mightyena.jpg" },
    { name: "大嘴蝠", image: "https://img.pokemondb.net/artwork/large/golbat.jpg" },
    { name: "大嘴娃", image: "https://img.pokemondb.net/artwork/large/jynx.jpg" },
    { name: "大力鱷", image: "https://img.pokemondb.net/artwork/large/feraligatr.jpg" },
    { name: "大王燕", image: "https://img.pokemondb.net/artwork/large/swellow.jpg" },
    { name: "大嘴鷗", image: "https://img.pokemondb.net/artwork/large/pelipper.jpg" },
    { name: "大狼犬", image: "https://img.pokemondb.net/artwork/large/mightyena.jpg" },
    { name: "小磁怪", image: "https://img.pokemondb.net/artwork/large/magnemite.jpg" },
    { name: "三地鼠", image: "https://img.pokemondb.net/artwork/large/dugtrio.jpg" },
    { name: "六尾", image: "https://img.pokemondb.net/artwork/large/vulpix.jpg" },
    { name: "九尾", image: "https://img.pokemondb.net/artwork/large/ninetales.jpg" },
    { name: "胖可丁", image: "https://img.pokemondb.net/artwork/large/wigglytuff.jpg" },
    { name: "超音蝠", image: "https://img.pokemondb.net/artwork/large/zubat.jpg" },
    { name: "走路草", image: "https://img.pokemondb.net/artwork/large/oddish.jpg" },
    { name: "臭臭花", image: "https://img.pokemondb.net/artwork/large/gloom.jpg" },
    { name: "霸王花", image: "https://img.pokemondb.net/artwork/large/vileplume.jpg" },
    { name: "派拉斯", image: "https://img.pokemondb.net/artwork/large/paras.jpg" },
    { name: "派拉斯特", image: "https://img.pokemondb.net/artwork/large/parasect.jpg" },
    { name: "毛球", image: "https://img.pokemondb.net/artwork/large/venonat.jpg" },
    { name: "摩魯蛾", image: "https://img.pokemondb.net/artwork/large/venomoth.jpg" },
    { name: "地鼠", image: "https://img.pokemondb.net/artwork/large/diglett.jpg" },
    { name: "貓老大", image: "https://img.pokemondb.net/artwork/large/persian.jpg" },
    { name: "可達鴨", image: "https://img.pokemondb.net/artwork/large/psyduck.jpg" },
    { name: "哥達鴨", image: "https://img.pokemondb.net/artwork/large/golduck.jpg" },
    { name: "猴怪", image: "https://img.pokemondb.net/artwork/large/mankey.jpg" },
    { name: "火爆猴", image: "https://img.pokemondb.net/artwork/large/primeape.jpg" },
    { name: "卡蒂狗", image: "https://img.pokemondb.net/artwork/large/growlithe.jpg" },
    { name: "風速狗", image: "https://img.pokemondb.net/artwork/large/arcanine.jpg" },
    { name: "蚊香蝌蚪", image: "https://img.pokemondb.net/artwork/large/poliwag.jpg" },
    { name: "蚊香君", image: "https://img.pokemondb.net/artwork/large/poliwhirl.jpg" },
    { name: "蚊香泳士", image: "https://img.pokemondb.net/artwork/large/poliwrath.jpg" },
    { name: "凱西", image: "https://img.pokemondb.net/artwork/large/abra.jpg" },
    { name: "勇基拉", image: "https://img.pokemondb.net/artwork/large/kadabra.jpg" },
    { name: "胡地", image: "https://img.pokemondb.net/artwork/large/alakazam.jpg" },
    { name: "腕力", image: "https://img.pokemondb.net/artwork/large/machop.jpg" },
    { name: "豪力", image: "https://img.pokemondb.net/artwork/large/machoke.jpg" },
    { name: "怪力", image: "https://img.pokemondb.net/artwork/large/machamp.jpg" },
    { name: "喇叭芽", image: "https://img.pokemondb.net/artwork/large/bellsprout.jpg" },
    { name: "口呆花", image: "https://img.pokemondb.net/artwork/large/weepinbell.jpg" },
    { name: "大食花", image: "https://img.pokemondb.net/artwork/large/victreebel.jpg" },
    { name: "瑪瑙水母", image: "https://img.pokemondb.net/artwork/large/tentacool.jpg" },
    { name: "毒刺水母", image: "https://img.pokemondb.net/artwork/large/tentacruel.jpg" },
    { name: "小拳石", image: "https://img.pokemondb.net/artwork/large/geodude.jpg" },
    { name: "隆隆石", image: "https://img.pokemondb.net/artwork/large/graveler.jpg" },
    { name: "隆隆岩", image: "https://img.pokemondb.net/artwork/large/golem.jpg" },
    { name: "小火馬", image: "https://img.pokemondb.net/artwork/large/ponyta.jpg" },
];

let correctAnswer = 0;
let timer;
let timeLeft = 10;
let lives = 3;
let score = 0; // 添加分數變數
let usedPokemons = []; // 添加已使用寶可夢的數組

function startGame() {
    resetTimer();
    showPokemon();
    updateScore(); // 添加更新分數顯示的調用
}

function resetTimer() {
    clearInterval(timer);
    timeLeft = 10;
    document.getElementById("timer").textContent = `Time left: ${timeLeft}`;
    timer = setInterval(countdown, 1000);
}

function countdown() {
    timeLeft--;
    document.getElementById("timer").textContent = `Time left: ${timeLeft}`;
    if (timeLeft <= 0) {
        loseLife();
    }
}

function showPokemon() {
    if (usedPokemons.length === pokemons.length) {
        endGame(); // 新增:當所有寶可夢都被猜過時,結束遊戲
        return;
    }

    let availablePokemons = pokemons.filter(p => !usedPokemons.includes(p.image));
    let pokemon = availablePokemons[Math.floor(Math.random() * availablePokemons.length)];

    usedPokemons.push(pokemon.image);

    const pokemonImage = document.getElementById("pokemon-image");
    pokemonImage.src = pokemon.image;
    pokemonImage.style.objectFit = "contain"; // 添加這一行

    // 根據分數設置圖片模糊或黑色剪影
    pokemonImage.style.filter = "none"; // 圖片正常顯示
    pokemonImage.style.backgroundColor = "transparent"; // 背景透明
    pokemonImage.style.mixBlendMode = "normal"; // 顏色正常顯示

    correctAnswer = Math.floor(Math.random() * 3);
    const options = document.getElementsByClassName("option-button");

    let usedNames = [pokemon.name];

    for (let i = 0; i < options.length; i++) {
        if (i === correctAnswer) {
            options[i].textContent = pokemon.name;
        } else {
            let randomPokemon;
            do {
                randomPokemon = pokemons[Math.floor(Math.random() * pokemons.length)].name;
            } while (usedNames.includes(randomPokemon));
            options[i].textContent = randomPokemon;
            usedNames.push(randomPokemon);
        }
    }
}


function guess(optionIndex) {
    if (optionIndex === correctAnswer) {
        score += timeLeft; // 答對時，將剩餘時間加到分數上
        updateScore(); // 更新分數顯示
        if (usedPokemons.length === pokemons.length) {
            endGame(); // 新增:當所有寶可夢都被猜過時,結束遊戲
        } else {
            startGame(); // 直接開始新一輪，不顯示提示
        }
    } else {
        loseLife();
    }
}

function loseLife() {
    lives--;
    document.getElementById("lives").textContent = `生命: ${lives}`;
    if (lives > 0) {
        startGame();
    } else {
        alert(`遊戲結束！最終得分: ${score}`);
        lives = 3;
        score = 0; // 重置分數
        document.getElementById("lives").textContent = `生命: ${lives}`;
        updateScore(); // 更新分數顯示
        startGame();
    }
}

function updateScore() {
    document.getElementById("score").textContent = `得分: ${score}`; // 更新分數顯示
}

// 新增:結束遊戲的函數
function endGame() {
    clearInterval(timer);
    alert(`恭喜你!你已經猜完了所有的寶可夢!\n最終得分: ${score}`);
    lives = 3;
    score = 0;
    usedPokemons = [];
    document.getElementById("lives").textContent = `生命: ${lives}`;
    updateScore();
    startGame();
}

window.onload = startGame;