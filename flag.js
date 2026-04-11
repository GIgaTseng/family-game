const flags = [
    { country: "美國", flag: "https://flagcdn.com/w320/us.png" },
    { country: "加拿大", flag: "https://flagcdn.com/w320/ca.png" },
    { country: "德國", flag: "https://flagcdn.com/w320/de.png" },
    { country: "法國", flag: "https://flagcdn.com/w320/fr.png" },
    { country: "日本", flag: "https://flagcdn.com/w320/jp.png" },
    { country: "澳大利亞", flag: "https://flagcdn.com/w320/au.png" },
    { country: "中國", flag: "https://flagcdn.com/w320/cn.png" },
    { country: "印度", flag: "https://flagcdn.com/w320/in.png" },
    { country: "巴西", flag: "https://flagcdn.com/w320/br.png" },
    { country: "俄羅斯", flag: "https://flagcdn.com/w320/ru.png" },
    { country: "英國", flag: "https://flagcdn.com/w320/gb.png" },
    { country: "意大利", flag: "https://flagcdn.com/w320/it.png" },
    { country: "墨西哥", flag: "https://flagcdn.com/w320/mx.png" },
    { country: "韓國", flag: "https://flagcdn.com/w320/kr.png" },
    { country: "南非", flag: "https://flagcdn.com/w320/za.png" },
    { country: "阿根廷", flag: "https://flagcdn.com/w320/ar.png" },
    { country: "比利時", flag: "https://flagcdn.com/w320/be.png" },
    { country: "智利", flag: "https://flagcdn.com/w320/cl.png" },
    { country: "丹麥", flag: "https://flagcdn.com/w320/dk.png" },
    { country: "埃及", flag: "https://flagcdn.com/w320/eg.png" },
    { country: "芬蘭", flag: "https://flagcdn.com/w320/fi.png" },
    { country: "希臘", flag: "https://flagcdn.com/w320/gr.png" },
    { country: "匈牙利", flag: "https://flagcdn.com/w320/hu.png" },
    { country: "冰島", flag: "https://flagcdn.com/w320/is.png" },
    { country: "牙買加", flag: "https://flagcdn.com/w320/jm.png" },
    { country: "肯尼亞", flag: "https://flagcdn.com/w320/ke.png" },
    { country: "盧森堡", flag: "https://flagcdn.com/w320/lu.png" },
    { country: "馬來西亞", flag: "https://flagcdn.com/w320/my.png" },
    { country: "荷蘭", flag: "https://flagcdn.com/w320/nl.png" },
    { country: "挪威", flag: "https://flagcdn.com/w320/no.png" },
    { country: "波蘭", flag: "https://flagcdn.com/w320/pl.png" },
    { country: "葡萄牙", flag: "https://flagcdn.com/w320/pt.png" },
    { country: "沙特阿拉伯", flag: "https://flagcdn.com/w320/sa.png" },
    { country: "西班牙", flag: "https://flagcdn.com/w320/es.png" },
    { country: "瑞典", flag: "https://flagcdn.com/w320/se.png" },
    { country: "瑞士", flag: "https://flagcdn.com/w320/ch.png" },
    { country: "土耳其", flag: "https://flagcdn.com/w320/tr.png" },
    { country: "烏克蘭", flag: "https://flagcdn.com/w320/ua.png" },
    { country: "越南", flag: "https://flagcdn.com/w320/vn.png" },
    { country: "奧地利", flag: "https://flagcdn.com/w320/at.png" },
    { country: "阿爾及利亞", flag: "https://flagcdn.com/w320/dz.png" },
    { country: "阿富汗", flag: "https://flagcdn.com/w320/af.png" },
    { country: "阿爾巴尼亞", flag: "https://flagcdn.com/w320/al.png" },
    { country: "安哥拉", flag: "https://flagcdn.com/w320/ao.png" },
    { country: "亞美尼亞", flag: "https://flagcdn.com/w320/am.png" },
    { country: "阿塞拜疆", flag: "https://flagcdn.com/w320/az.png" },
    { country: "巴哈馬", flag: "https://flagcdn.com/w320/bs.png" },
    { country: "巴林", flag: "https://flagcdn.com/w320/bh.png" },
    { country: "孟加拉國", flag: "https://flagcdn.com/w320/bd.png" },
    { country: "巴巴多斯", flag: "https://flagcdn.com/w320/bb.png" },
    { country: "白俄羅斯", flag: "https://flagcdn.com/w320/by.png" },
    { country: "貝寧", flag: "https://flagcdn.com/w320/bj.png" },
    { country: "不丹", flag: "https://flagcdn.com/w320/bt.png" },
    { country: "玻利維亞", flag: "https://flagcdn.com/w320/bo.png" },
    { country: "波斯尼亞和黑塞哥維那", flag: "https://flagcdn.com/w320/ba.png" },
    { country: "博茨瓦納", flag: "https://flagcdn.com/w320/bw.png" },
    { country: "文萊", flag: "https://flagcdn.com/w320/bn.png" },
    { country: "保加利亞", flag: "https://flagcdn.com/w320/bg.png" },
    { country: "布基納法索", flag: "https://flagcdn.com/w320/bf.png" },
    { country: "布隆迪", flag: "https://flagcdn.com/w320/bi.png" },
    { country: "柬埔寨", flag: "https://flagcdn.com/w320/kh.png" },
    { country: "喀麥隆", flag: "https://flagcdn.com/w320/cm.png" },
    { country: "佛得角", flag: "https://flagcdn.com/w320/cv.png" },
    { country: "中非共和國", flag: "https://flagcdn.com/w320/cf.png" },
    { country: "乍得", flag: "https://flagcdn.com/w320/td.png" },
    { country: "哥倫比亞", flag: "https://flagcdn.com/w320/co.png" },
    { country: "剛果民主共和國", flag: "https://flagcdn.com/w320/cd.png" },
    { country: "哥斯達黎加", flag: "https://flagcdn.com/w320/cr.png" },
    { country: "克羅地亞", flag: "https://flagcdn.com/w320/hr.png" },
    { country: "古巴", flag: "https://flagcdn.com/w320/cu.png" },
    { country: "塞浦路斯", flag: "https://flagcdn.com/w320/cy.png" },
    { country: "捷克", flag: "https://flagcdn.com/w320/cz.png" },
    { country: "多米尼加", flag: "https://flagcdn.com/w320/do.png" },
    { country: "厄瓜多爾", flag: "https://flagcdn.com/w320/ec.png" },
    { country: "薩爾瓦多", flag: "https://flagcdn.com/w320/sv.png" },
    { country: "愛沙尼亞", flag: "https://flagcdn.com/w320/ee.png" },
    { country: "斐濟", flag: "https://flagcdn.com/w320/fj.png" },
    { country: "加蓬", flag: "https://flagcdn.com/w320/ga.png" },
    { country: "格魯吉亞", flag: "https://flagcdn.com/w320/ge.png" },
    { country: "加納", flag: "https://flagcdn.com/w320/gh.png" },
    { country: "危地馬拉", flag: "https://flagcdn.com/w320/gt.png" },
    { country: "幾內亞", flag: "https://flagcdn.com/w320/gn.png" },
    { country: "海地", flag: "https://flagcdn.com/w320/ht.png" },
    { country: "洪都拉斯", flag: "https://flagcdn.com/w320/hn.png" },
    { country: "伊朗", flag: "https://flagcdn.com/w320/ir.png" },
    { country: "伊拉克", flag: "https://flagcdn.com/w320/iq.png" },
    { country: "愛爾蘭", flag: "https://flagcdn.com/w320/ie.png" },
    { country: "以色列", flag: "https://flagcdn.com/w320/il.png" },
    { country: "約旦", flag: "https://flagcdn.com/w320/jo.png" },
    { country: "哈薩克斯坦", flag: "https://flagcdn.com/w320/kz.png" },
    { country: "科威特", flag: "https://flagcdn.com/w320/kw.png" },
    { country: "吉爾吉斯斯坦", flag: "https://flagcdn.com/w320/kg.png" },
    { country: "老撾", flag: "https://flagcdn.com/w320/la.png" },
    { country: "黎巴嫩", flag: "https://flagcdn.com/w320/lb.png" },
    { country: "利比亞", flag: "https://flagcdn.com/w320/ly.png" },
    { country: "立陶宛", flag: "https://flagcdn.com/w320/lt.png" },
    { country: "馬達加斯加", flag: "https://flagcdn.com/w320/mg.png" },
    { country: "馬爾代夫", flag: "https://flagcdn.com/w320/mv.png" },
    { country: "馬里", flag: "https://flagcdn.com/w320/ml.png" },
    { country: "馬耳他", flag: "https://flagcdn.com/w320/mt.png" },
    { country: "摩爾多瓦", flag: "https://flagcdn.com/w320/md.png" },
    { country: "摩納哥", flag: "https://flagcdn.com/w320/mc.png" },
    { country: "蒙古", flag: "https://flagcdn.com/w320/mn.png" },
    { country: "摩洛哥", flag: "https://flagcdn.com/w320/ma.png" },
    { country: "莫桑比克", flag: "https://flagcdn.com/w320/mz.png" },
    { country: "納米比亞", flag: "https://flagcdn.com/w320/na.png" },
    { country: "尼泊爾", flag: "https://flagcdn.com/w320/np.png" },
    { country: "新西蘭", flag: "https://flagcdn.com/w320/nz.png" },
    { country: "尼加拉瓜", flag: "https://flagcdn.com/w320/ni.png" },
    { country: "尼日利亞", flag: "https://flagcdn.com/w320/ng.png" },
    { country: "巴基斯坦", flag: "https://flagcdn.com/w320/pk.png" },
    { country: "巴拿馬", flag: "https://flagcdn.com/w320/pa.png" },
    { country: "巴拉圭", flag: "https://flagcdn.com/w320/py.png" },
    { country: "秘魯", flag: "https://flagcdn.com/w320/pe.png" },
    { country: "卡塔爾", flag: "https://flagcdn.com/w320/qa.png" },
    { country: "羅馬尼亞", flag: "https://flagcdn.com/w320/ro.png" },
    { country: "塞爾維亞", flag: "https://flagcdn.com/w320/rs.png" },
    { country: "塞舌爾", flag: "https://flagcdn.com/w320/sc.png" },
    { country: "新加坡", flag: "https://flagcdn.com/w320/sg.png" },
    { country: "斯洛伐克", flag: "https://flagcdn.com/w320/sk.png" },
    { country: "斯洛文尼亞", flag: "https://flagcdn.com/w320/si.png" },
    { country: "斯里蘭卡", flag: "https://flagcdn.com/w320/lk.png" },
    { country: "蘇丹", flag: "https://flagcdn.com/w320/sd.png" },
    { country: "敘利亞", flag: "https://flagcdn.com/w320/sy.png" },
    { country: "塔吉克斯坦", flag: "https://flagcdn.com/w320/tj.png" },
    { country: "坦桑尼亞", flag: "https://flagcdn.com/w320/tz.png" },
    { country: "泰國", flag: "https://flagcdn.com/w320/th.png" },
    { country: "突尼斯", flag: "https://flagcdn.com/w320/tn.png" },
    { country: "土庫曼斯坦", flag: "https://flagcdn.com/w320/tm.png" },
    { country: "烏干達", flag: "https://flagcdn.com/w320/ug.png" },
    { country: "阿拉伯聯合酋長國", flag: "https://flagcdn.com/w320/ae.png" },
    { country: "烏茲別克斯坦", flag: "https://flagcdn.com/w320/uz.png" },
    { country: "委內瑞拉", flag: "https://flagcdn.com/w320/ve.png" },
    { country: "也門", flag: "https://flagcdn.com/w320/ye.png" },
    { country: "贊比亞", flag: "https://flagcdn.com/w320/zm.png" },
    { country: "津巴布韋", flag: "https://flagcdn.com/w320/zw.png" },
    { country: "安道爾", flag: "https://flagcdn.com/w320/ad.png" },
    { country: "安提瓜和巴布達", flag: "https://flagcdn.com/w320/ag.png" },
    { country: "巴布亞新幾內亞", flag: "https://flagcdn.com/w320/pg.png" },
    { country: "巴勒斯坦", flag: "https://flagcdn.com/w320/ps.png" },
    { country: "聖基茨和尼維斯", flag: "https://flagcdn.com/w320/kn.png" },
    { country: "聖盧西亞", flag: "https://flagcdn.com/w320/lc.png" },
    { country: "聖文森特和格林納丁斯", flag: "https://flagcdn.com/w320/vc.png" },
    { country: "薩摩亞", flag: "https://flagcdn.com/w320/ws.png" },
    { country: "聖馬力諾", flag: "https://flagcdn.com/w320/sm.png" },
    { country: "索馬里", flag: "https://flagcdn.com/w320/so.png" },
    { country: "南蘇丹", flag: "https://flagcdn.com/w320/ss.png" },
    { country: "蘇里南", flag: "https://flagcdn.com/w320/sr.png" },
    { country: "斯威士蘭", flag: "https://flagcdn.com/w320/sz.png" },
    { country: "東帝汶", flag: "https://flagcdn.com/w320/tl.png" },
    { country: "多哥", flag: "https://flagcdn.com/w320/tg.png" },
    { country: "圖瓦盧", flag: "https://flagcdn.com/w320/tv.png" },
    { country: "瓦努阿圖", flag: "https://flagcdn.com/w320/vu.png" },
    { country: "梵蒂岡", flag: "https://flagcdn.com/w320/va.png" },
    { country: "西撒哈拉", flag: "https://flagcdn.com/w320/eh.png" },
    { country: "馬紹爾群島", flag: "https://flagcdn.com/w320/mh.png" },
    { country: "密克羅尼西亞", flag: "https://flagcdn.com/w320/fm.png" },
    { country: "帕勞", flag: "https://flagcdn.com/w320/pw.png" },
    { country: "瑙魯", flag: "https://flagcdn.com/w320/nr.png" },
    { country: "基里巴斯", flag: "https://flagcdn.com/w320/ki.png" },
    { country: "庫克群島", flag: "https://flagcdn.com/w320/ck.png" },
    { country: "紐埃", flag: "https://flagcdn.com/w320/nu.png" },
    { country: "托克勞", flag: "https://flagcdn.com/w320/tk.png" },
    { country: "台灣", flag: "https://flagcdn.com/w320/tw.png" }, // 添加台灣
    // 添加更多國家和國旗
];

let correctAnswer = 0;
let timer;
let timeLeft = 10;
let lives = 3;
let score = 0; // 添加分數變數
let usedFlags = []; // 添加已使用國旗的數組

function startGame() {
    resetTimer();
    showFlag();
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

function showFlag() {
    let randomFlagIndex;
    let flag;

    // 確保不重複選擇已使用的國旗
    do {
        randomFlagIndex = Math.floor(Math.random() * flags.length);
        flag = flags[randomFlagIndex];
    } while (usedFlags.includes(flag.flag));

    usedFlags.push(flag.flag); // 添加到已使用國旗的數組中
    if (usedFlags.length === flags.length) {
        usedFlags = []; // 如果所有國旗都用過了，重置數組
    }

    document.getElementById("flag-image").src = flag.flag;

    correctAnswer = Math.floor(Math.random() * 3);
    const options = document.getElementsByClassName("option-button");

    for (let i = 0; i < options.length; i++) {
        if (i === correctAnswer) {
            options[i].textContent = flag.country;
        } else {
            let randomCountry;
            do {
                randomCountry = flags[Math.floor(Math.random() * flags.length)].country;
            } while (randomCountry === flag.country || Array.from(options).some(opt => opt.textContent === randomCountry));
            options[i].textContent = randomCountry;
        }
    }
}

function guess(optionIndex) {
    if (optionIndex === correctAnswer) {
        score += timeLeft; // 答對時，將剩餘時間加到分數上
        updateScore(); // 更新分數顯示
        startGame(); // 直接開始新一輪，不顯示提示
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

window.onload = startGame;