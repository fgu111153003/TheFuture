// 獲取所有的鼓件元素
const drumPads = document.querySelectorAll('.drum-pad');

// --- 輔助函式：根據 key 找到對應的鼓件元素 ---
function getDrumPad(key) {
    // 使用 data-key 屬性來查找對應的元素
    // 注意：這裡使用 data-key='${key}' 進行查找
    return document.querySelector(`.drum-pad[data-key="${key}"]`);
}

// --- 核心函式：播放聲音與觸發效果 ---
// 這個函式現在接收一個代表鼓件 key 的字串 (例如 'kick')
function playDrum(key) {
    const pad = getDrumPad(key);
    
    // 如果找不到對應的鼓件，則退出函式
    if (!pad) return; 

    // 1. 播放聲音
    const audio = new Audio(`./${key}.mp3`); 
    // 每次播放前重設播放時間到 0，確保聲音能疊加播放
    audio.currentTime = 0; 
    audio.play();
    
    // 2. 觸發視覺效果 (加入 .playing Class)
    pad.classList.add('playing');
}

// --- 輔助函式：移除視覺效果 (保持不變) ---
function removeTransition(e) {
    if (e.propertyName !== 'transform') return; 
    this.classList.remove('playing');
}


// --- 綁定事件監聽器：滑鼠點擊 (略微調整) ---

drumPads.forEach(pad => {
    // 點擊滑鼠時，直接從被點擊的元素上獲取 key
    pad.addEventListener('click', (e) => {
        playDrum(e.currentTarget.dataset.key);
    }); 
});

// 綁定轉場結束事件 (保持不變)
drumPads.forEach(pad => {
    pad.addEventListener('transitionend', removeTransition); 
});


// --- 新增：綁定鍵盤按下事件 ---

window.addEventListener('keydown', (e) => {
    // e.key 獲取按下的按鍵字元 (例如 'a', 's', 'd')
    const keyPressed = e.key.toLowerCase(); 

    // 根據按下的鍵來決定要播放哪個鼓件
    let drumKey;
    if (keyPressed === 'a') {
        drumKey = 'kick';
    } else if (keyPressed === 's') {
        drumKey = 'snare';
    } else if (keyPressed === 'd') {
        drumKey = 'hihat';
    } else {
        // 如果按下的不是 a, s, d，則不做任何事
        return;
    }

    // 呼叫核心函式來播放聲音和觸發效果
    playDrum(drumKey);
});