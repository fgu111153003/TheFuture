// script.js (更新後包含歷史記錄功能)

// 獲取 DOM 元素
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const calculateBtn = document.getElementById('calculate-btn');
const resetBtn = document.getElementById('reset-btn');
const bmiValueDisplay = document.getElementById('bmi-value');
const statusDisplay = document.getElementById('status');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

// 全域變數：用於儲存歷史記錄，預設為從 localStorage 載入或空陣列
let historyData = [];

// 定義 BMI 狀態判斷函數 (與之前相同)
function getBmiStatus(bmi) {
    if (bmi < 18.5) {
        return { status: '體重過輕', className: 'underweight' };
    } else if (bmi >= 18.5 && bmi < 24) {
        return { status: '正常範圍', className: 'normal' };
    } else if (bmi >= 24 && bmi < 27) {
        return { status: '體重過重', className: 'overweight' };
    } else {
        return { status: '肥胖', className: 'obese' };
    }
}

// === 歷史記錄功能 ===

// 載入歷史記錄
function loadHistory() {
    const storedHistory = localStorage.getItem('bmiHistory');
    if (storedHistory) {
        historyData = JSON.parse(storedHistory);
    }
    renderHistory();
}

// 儲存新的歷史記錄
function saveHistory(height, weight, bmi, status) {
    const now = new Date();
    // 格式化日期時間 (例如: 2023/11/27 下午 11:54:00)
    const dateString = now.toLocaleString('zh-Hant', { 
        year: 'numeric', month: 'numeric', day: 'numeric', 
        hour: '2-digit', minute: '2-digit', second: '2-digit' 
    });

    const newEntry = {
        id: Date.now(), // 使用時間戳作為唯一 ID
        date: dateString,
        height: height,
        weight: weight,
        bmi: bmi,
        status: status,
    };

    // 將新記錄添加到陣列最前面 (最新記錄在最上面)
    historyData.unshift(newEntry);
    
    // 更新 localStorage
    localStorage.setItem('bmiHistory', JSON.stringify(historyData));
}

// 渲染歷史記錄到 HTML
function renderHistory() {
    if (historyData.length === 0) {
        historyList.innerHTML = '<li class="no-history">尚無計算記錄。</li>';
        clearHistoryBtn.style.display = 'none'; // 沒有記錄時隱藏清除按鈕
        return;
    }
    
    clearHistoryBtn.style.display = 'block'; // 顯示清除按鈕

    const historyHtml = historyData.map(entry => {
        // 確保使用 parseFloat(entry.bmi) 來獲取正確的狀態 class
        const { className } = getBmiStatus(parseFloat(entry.bmi));
        return `
            <li class="history-item">
                <span class="history-date">${entry.date}</span>
                <span class="history-details">
                    H: ${entry.height}cm, W: ${entry.weight}kg 
                </span>
                <span class="history-bmi-status ${className}">
                    BMI: ${entry.bmi} (${entry.status})
                </span>
                <button class="delete-btn" data-id="${entry.id}">🗑️</button>
            </li>
        `;
    }).join('');
    
    historyList.innerHTML = historyHtml;

    // 重新綁定刪除按鈕的事件監聽器
    document.querySelectorAll('.delete-btn').forEach(button => {
        button.addEventListener('click', deleteHistoryEntry);
    });
}

// 刪除單一歷史記錄項目
function deleteHistoryEntry(event) {
    const idToDelete = parseInt(event.currentTarget.dataset.id);
    
    // 過濾掉要刪除的項目
    historyData = historyData.filter(entry => entry.id !== idToDelete);
    
    // 更新 localStorage
    localStorage.setItem('bmiHistory', JSON.stringify(historyData));
    
    // 重新渲染列表
    renderHistory();
}

// 清除所有歷史記錄
function clearAllHistory() {
    if (confirm('您確定要清除所有計算歷史記錄嗎？')) {
        historyData = [];
        localStorage.removeItem('bmiHistory');
        renderHistory();
    }
}

// === 核心計算函數 (修改後會儲存記錄) ===
function calculateBMI() {
    const height = parseFloat(heightInput.value); // cm
    const weight = parseFloat(weightInput.value); // kg

    if (isNaN(height) || isNaN(weight) || height <= 0 || weight <= 0) {
        alert('請輸入有效且大於零的身高和體重！');
        updateResultDisplay('BMI 數值: 錯誤', '狀態: 請重新輸入', '');
        return;
    }

    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    const roundedBmi = bmi.toFixed(2);
    const { status, className } = getBmiStatus(bmi);

    // 1. 更新結果顯示區
    updateResultDisplay(
        `BMI 數值: ${roundedBmi}`, 
        `狀態: ${status}`, 
        className
    );
    
    // 2. 🌟 新增：儲存並渲染歷史記錄 🌟
    saveHistory(height, weight, roundedBmi, status);
    renderHistory();
}

// 更新結果顯示的 DOM 函數 (與之前相同)
function updateResultDisplay(bmiText, statusText, className) {
    statusDisplay.classList.remove('underweight', 'normal', 'overweight', 'obese');
    
    bmiValueDisplay.textContent = bmiText;
    statusDisplay.textContent = statusText;
    
    if (className) {
        statusDisplay.classList.add(className);
    }
}

// 重置函數 (與之前相同)
function resetInputs() {
    heightInput.value = '';
    weightInput.value = '';
    updateResultDisplay('BMI 數值: 待計算', '狀態: -', '');
}


// === 事件監聽器與初始化 ===

calculateBtn.addEventListener('click', calculateBMI);
resetBtn.addEventListener('click', resetInputs);
clearHistoryBtn.addEventListener('click', clearAllHistory); // 新增清除歷史記錄按鈕事件

heightInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculateBMI();
});

weightInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') calculateBMI();
});

// 頁面載入時，載入並顯示歷史記錄
document.addEventListener('DOMContentLoaded', loadHistory);