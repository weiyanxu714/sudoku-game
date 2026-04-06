// 数独游戏逻辑
let board = [];
let solution = [];
let timer = null;
let timeLeft = 0;
let difficulty = 'medium';
let isPaused = false;

// 难度设置：移除的数字数量和时间限制（分钟）
const difficultySettings = {
    easy: { cellsToRemove: 30, timeLimit: 10 },
    medium: { cellsToRemove: 40, timeLimit: 15 },
    hard: { cellsToRemove: 50, timeLimit: 20 },
    expert: { cellsToRemove: 60, timeLimit: 30 }
};

// 初始化游戏
function initGame() {
    // 停止当前计时器
    if (timer) {
        clearInterval(timer);
    }
    
    // 获取当前难度
    difficulty = document.getElementById('difficulty').value;
    
    // 初始化棋盘
    generateBoard();
    generateSudoku();
    renderBoard();
    clearMessage();
    
    // 初始化计时器
    startTimer();
}

// 生成空棋盘
function generateBoard() {
    board = Array(9).fill().map(() => Array(9).fill(0));
    solution = Array(9).fill().map(() => Array(9).fill(0));
}

// 生成数独谜题
function generateSudoku() {
    // 填充对角线3x3宫格
    for (let i = 0; i < 9; i += 3) {
        fillBox(i, i);
    }
    
    // 求解完整数独
    solveSudoku(board);
    
    // 复制解决方案
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            solution[i][j] = board[i][j];
        }
    }
    
    // 移除部分数字，创建谜题
    removeNumbers();
}

// 填充3x3宫格
function fillBox(row, col) {
    let nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    shuffleArray(nums);
    let index = 0;
    
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            board[row + i][col + j] = nums[index++];
        }
    }
}

// 随机打乱数组
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// 检查数字是否可以放在指定位置
function isSafe(board, row, col, num) {
    // 检查行
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) {
            return false;
        }
    }
    
    // 检查列
    for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) {
            return false;
        }
    }
    
    // 检查3x3宫格
    let startRow = row - row % 3;
    let startCol = col - col % 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[i + startRow][j + startCol] === num) {
                return false;
            }
        }
    }
    
    return true;
}

// 求解数独
function solveSudoku(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                let nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];
                shuffleArray(nums);
                
                for (let num of nums) {
                    if (isSafe(board, row, col, num)) {
                        board[row][col] = num;
                        
                        if (solveSudoku(board)) {
                            return true;
                        }
                        
                        board[row][col] = 0;
                    }
                }
                
                return false;
            }
        }
    }
    return true;
}

// 移除数字创建谜题
function removeNumbers() {
    // 根据当前难度获取要移除的数字数量
    let cellsToRemove = difficultySettings[difficulty].cellsToRemove;
    
    while (cellsToRemove > 0) {
        let row = Math.floor(Math.random() * 9);
        let col = Math.floor(Math.random() * 9);
        
        if (board[row][col] !== 0) {
            board[row][col] = 0;
            cellsToRemove--;
        }
    }
}

// 渲染棋盘
function renderBoard() {
    const table = document.getElementById('sudokuTable');
    table.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        const row = document.createElement('tr');
        
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('td');
            const input = document.createElement('input');
            input.type = 'text';
            input.maxLength = 1;
            
            if (board[i][j] !== 0) {
                input.value = board[i][j];
                input.className = 'prefilled';
                input.readOnly = true;
            }
            
            input.addEventListener('input', function(e) {
                const value = e.target.value;
                if (value === '' || (value >= 1 && value <= 9)) {
                    board[i][j] = value === '' ? 0 : parseInt(value);
                } else {
                    e.target.value = '';
                    board[i][j] = 0;
                }
                clearMessage();
            });
            
            cell.appendChild(input);
            row.appendChild(cell);
        }
        
        table.appendChild(row);
    }
}

// 检查当前棋盘
function checkBoard() {
    // 检查是否已经求解
    let isSolved = true;
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] !== solution[i][j]) {
                isSolved = false;
                break;
            }
        }
        if (!isSolved) break;
    }
    
    if (isSolved) {
        const message = document.getElementById('message');
        message.textContent = '已经查看了解决方案，无需检查！';
        message.style.color = '#ff9800';
        return;
    }
    
    let isValid = true;
    
    // 重置错误样式
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.classList.remove('error');
    });
    
    // 检查每个已填单元格
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] !== 0 && board[i][j] !== solution[i][j]) {
                const input = document.querySelector(`tr:nth-child(${i+1}) td:nth-child(${j+1}) input`);
                input.classList.add('error');
                isValid = false;
            }
        }
    }
    
    // 检查是否完成
    let isComplete = true;
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (board[i][j] === 0) {
                isComplete = false;
                break;
            }
        }
        if (!isComplete) break;
    }
    
    const message = document.getElementById('message');
    if (isValid && isComplete) {
        message.textContent = '恭喜！数独已完成！';
        message.style.color = '#4CAF50';
        // 停止计时器
        if (timer) {
            clearInterval(timer);
        }
    } else if (isValid) {
        message.textContent = '当前答案正确，请继续！';
        message.style.color = '#2196F3';
    } else {
        message.textContent = '存在错误，请检查！';
        message.style.color = '#f44336';
    }
}

// 显示解决方案
function showSolution() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            board[i][j] = solution[i][j];
        }
    }
    renderBoard();
    
    const message = document.getElementById('message');
    message.textContent = '这是解决方案！';
    message.style.color = '#ff9800';
    
    // 停止计时器
    if (timer) {
        clearInterval(timer);
    }
}

// 清除消息
function clearMessage() {
    const message = document.getElementById('message');
    message.textContent = '';
}

// 启动计时器
function startTimer() {
    // 根据难度设置时间限制（转换为秒）
    timeLeft = difficultySettings[difficulty].timeLimit * 60;
    updateTimerDisplay();
    
    // 每秒钟更新一次
    timer = setInterval(updateTimer, 1000);
}

// 更新计时器
function updateTimer() {
    if (!isPaused && timeLeft > 0) {
        timeLeft--;
        updateTimerDisplay();
    } else if (timeLeft <= 0) {
        // 时间到
        clearInterval(timer);
        const message = document.getElementById('message');
        message.textContent = '时间到！游戏结束！';
        message.style.color = '#f44336';
        
        // 禁用输入
        const inputs = document.querySelectorAll('input');
        inputs.forEach(input => {
            if (!input.readOnly) {
                input.readOnly = true;
            }
        });
    }
}

// 更新计时器显示
function updateTimerDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const timeDisplay = document.getElementById('timeDisplay');
    timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // 根据剩余时间改变颜色
    if (timeLeft < 60) {
        timeDisplay.style.color = '#f44336';
    } else if (timeLeft < 300) {
        timeDisplay.style.color = '#ff9800';
    } else {
        timeDisplay.style.color = '#333';
    }
    
    // 如果暂停，显示暂停状态
    if (isPaused) {
        timeDisplay.style.fontStyle = 'italic';
        timeDisplay.style.opacity = '0.7';
    } else {
        timeDisplay.style.fontStyle = 'normal';
        timeDisplay.style.opacity = '1';
    }
}

// 暂停游戏
function pauseGame() {
    isPaused = !isPaused;
    const pauseButton = document.getElementById('pause');
    const message = document.getElementById('message');
    
    if (isPaused) {
        pauseButton.textContent = '继续';
        message.textContent = '游戏已暂停';
        message.style.color = '#9c27b0';
    } else {
        pauseButton.textContent = '暂停';
        clearMessage();
    }
    
    updateTimerDisplay();
}

// 重新开始游戏
function restartGame() {
    initGame();
}

// 事件监听器
document.addEventListener('DOMContentLoaded', function() {
    initGame();
    
    document.getElementById('newGame').addEventListener('click', initGame);
    document.getElementById('pause').addEventListener('click', pauseGame);
    document.getElementById('restart').addEventListener('click', restartGame);
    document.getElementById('check').addEventListener('click', checkBoard);
    document.getElementById('solve').addEventListener('click', showSolution);
});