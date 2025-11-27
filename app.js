// 운동 데이터
const exercises = [
    {
        id: 1,
        name: '좌우 눈 운동',
        description: '좌우로 눈을 움직여 근육을 이완시킵니다',
        duration: 10,
        type: 'horizontal',
        instruction: '왼쪽과 오른쪽을 번갈아 보세요'
    },
    {
        id: 2,
        name: '상하 눈 운동',
        description: '위아래로 눈을 움직여 수직 근육을 단련합니다',
        duration: 10,
        type: 'vertical',
        instruction: '위와 아래를 번갈아 보세요'
    },
    {
        id: 3,
        name: '원근 운동',
        description: '가까운 곳과 먼 곳을 번갈아 보며 초점을 조절합니다',
        duration: 15,
        type: 'focus',
        instruction: '손가락을 가까이/멀리 이동하며 초점을 맞추세요'
    },
    {
        id: 4,
        name: '원형 운동',
        description: '시계 방향과 반시계 방향으로 눈을 회전시킵니다',
        duration: 10,
        type: 'circular',
        instruction: '눈을 원을 그리며 천천히 회전시키세요'
    },
    {
        id: 5,
        name: '눈 깜빡임',
        description: '자주 깜빡여 눈의 건조함을 방지합니다',
        duration: 5,
        type: 'blink',
        instruction: '천천히 눈을 깜빡이세요'
    },
    {
        id: 6,
        name: '팔굽 운동',
        description: '팔을 뻗어 원근감을 활용한 초점 조절 운동',
        duration: 15,
        type: 'arm',
        instruction: '팔을 앞으로 뻗고 천천히 가까이/멀리 이동하세요'
    }
];

// 상태 관리
const state = {
    currentExerciseIndex: 0,
    isRunning: false,
    isPaused: false,
    timeRemaining: 0,
    intervalId: null,
    stats: {
        todayCount: 0,
        todayTime: 0,
        streak: 0,
        lastDate: null
    }
};

// DOM 요소
const elements = {
    exerciseDisplay: document.getElementById('exerciseDisplay'),
    instruction: document.getElementById('instruction'),
    visualGuide: document.getElementById('visualGuide'),
    timerDisplay: document.getElementById('timerDisplay'),
    progressFill: document.getElementById('progressFill'),
    currentExercise: document.getElementById('currentExercise'),
    totalExercises: document.getElementById('totalExercises'),
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    resetBtn: document.getElementById('resetBtn'),
    exerciseItems: document.getElementById('exerciseItems'),
    todayCount: document.getElementById('todayCount'),
    todayTime: document.getElementById('todayTime'),
    streak: document.getElementById('streak'),
    themeBtn: document.getElementById('themeBtn'),
    themeMenu: document.getElementById('themeMenu'),
    themeIcon: document.getElementById('themeIcon')
};

// 테마 관리
const themeManager = {
    currentTheme: 'eye-friendly',
    
    init: () => {
        const saved = localStorage.getItem('eyeExerciseTheme');
        if (saved) {
            themeManager.currentTheme = saved;
        } else {
            themeManager.currentTheme = 'eye-friendly';
        }
        themeManager.applyTheme(themeManager.currentTheme);
        themeManager.setupEventListeners();
    },
    
    setupEventListeners: () => {
        elements.themeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            elements.themeMenu.classList.toggle('show');
        });
        
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const theme = btn.dataset.theme;
                themeManager.applyTheme(theme);
                elements.themeMenu.classList.remove('show');
            });
        });
        
        document.addEventListener('click', () => {
            elements.themeMenu.classList.remove('show');
        });
        
        // 시스템 테마 감지
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', () => {
                if (themeManager.currentTheme === 'system') {
                    themeManager.applyTheme('system');
                }
            });
        }
    },
    
    applyTheme: (theme) => {
        themeManager.currentTheme = theme;
        document.body.setAttribute('data-theme', theme);
        localStorage.setItem('eyeExerciseTheme', theme);
        
        // 아이콘 업데이트
        const icons = {
            'eye-friendly': '🌿',
            'system': '💻',
            'dark': '🌙'
        };
        elements.themeIcon.textContent = icons[theme] || '🌙';
        
        // 활성 옵션 표시
        document.querySelectorAll('.theme-option').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
    }
};

// 초기화
const init = () => {
    themeManager.init();
    loadStats();
    renderExerciseList();
    updateStatsDisplay();
    elements.totalExercises.textContent = exercises.length;
    elements.startBtn.addEventListener('click', startExercise);
    elements.pauseBtn.addEventListener('click', pauseExercise);
    elements.resetBtn.addEventListener('click', resetExercise);
};

// 통계 로드
const loadStats = () => {
    const saved = localStorage.getItem('eyeExerciseStats');
    if (saved) {
        state.stats = { ...state.stats, ...JSON.parse(saved) };
    }
    checkStreak();
};

// 통계 저장
const saveStats = () => {
    localStorage.setItem('eyeExerciseStats', JSON.stringify(state.stats));
};

// 연속 운동일 체크
const checkStreak = () => {
    const today = new Date().toDateString();
    const lastDate = state.stats.lastDate;
    
    if (!lastDate) {
        state.stats.streak = 0;
        return;
    }
    
    const last = new Date(lastDate).toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (last === today) {
        return; // 이미 오늘 운동함
    } else if (last === yesterday.toDateString()) {
        state.stats.streak += 1;
    } else {
        state.stats.streak = 1;
    }
    
    state.stats.lastDate = today;
    saveStats();
};

// 운동 목록 렌더링
const renderExerciseList = () => {
    elements.exerciseItems.innerHTML = exercises.map(ex => `
        <div class="exercise-item" data-id="${ex.id}">
            <h3>${ex.name}</h3>
            <p>${ex.description}</p>
            <p><strong>시간:</strong> ${ex.duration}초</p>
        </div>
    `).join('');
};

// 운동 시작
const startExercise = () => {
    if (state.isPaused) {
        resumeExercise();
        return;
    }
    
    state.currentExerciseIndex = 0;
    state.isRunning = true;
    state.isPaused = false;
    elements.startBtn.disabled = true;
    elements.pauseBtn.disabled = false;
    
    runExercise();
};

// 운동 실행
const runExercise = () => {
    if (state.currentExerciseIndex >= exercises.length) {
        completeSession();
        return;
    }
    
    const exercise = exercises[state.currentExerciseIndex];
    state.timeRemaining = exercise.duration;
    
    updateExerciseDisplay(exercise);
    updateProgress();
    startTimer();
    
    state.stats.todayCount += 1;
    updateStatsDisplay();
    saveStats();
};

// 운동 일시정지
const pauseExercise = () => {
    state.isPaused = true;
    state.isRunning = false;
    clearInterval(state.intervalId);
    elements.startBtn.disabled = false;
    elements.pauseBtn.disabled = true;
    elements.instruction.textContent = '일시정지 중...';
};

// 운동 재개
const resumeExercise = () => {
    state.isPaused = false;
    state.isRunning = true;
    elements.startBtn.disabled = true;
    elements.pauseBtn.disabled = false;
    startTimer();
};

// 운동 초기화
const resetExercise = () => {
    state.isRunning = false;
    state.isPaused = false;
    state.currentExerciseIndex = 0;
    state.timeRemaining = 0;
    clearInterval(state.intervalId);
    
    elements.startBtn.disabled = false;
    elements.pauseBtn.disabled = true;
    elements.instruction.textContent = '시작 버튼을 눌러 운동을 시작하세요';
    elements.timerDisplay.textContent = '00:00';
    elements.progressFill.style.width = '0%';
    elements.currentExercise.textContent = '0';
    elements.visualGuide.innerHTML = '';
    
    document.querySelectorAll('.exercise-item').forEach(item => {
        item.classList.remove('active');
    });
};

// 타이머 시작
const startTimer = () => {
    clearInterval(state.intervalId);
    
    state.intervalId = setInterval(() => {
        if (!state.isRunning) return;
        
        state.timeRemaining -= 1;
        updateTimerDisplay();
        updateProgress();
        
        if (state.timeRemaining <= 0) {
            clearInterval(state.intervalId);
            state.currentExerciseIndex += 1;
            
            if (state.currentExerciseIndex < exercises.length) {
                setTimeout(() => runExercise(), 1000);
            } else {
                completeSession();
            }
        }
    }, 1000);
};

// 타이머 표시 업데이트
const updateTimerDisplay = () => {
    const minutes = Math.floor(state.timeRemaining / 60);
    const seconds = state.timeRemaining % 60;
    elements.timerDisplay.textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

// 진행률 업데이트
const updateProgress = () => {
    const exercise = exercises[state.currentExerciseIndex];
    if (!exercise) return;
    
    const progress = ((exercise.duration - state.timeRemaining) / exercise.duration) * 100;
    elements.progressFill.style.width = `${progress}%`;
    elements.currentExercise.textContent = state.currentExerciseIndex + 1;
    
    document.querySelectorAll('.exercise-item').forEach((item, index) => {
        if (index === state.currentExerciseIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
};

// 운동 표시 업데이트
const updateExerciseDisplay = (exercise) => {
    elements.instruction.textContent = exercise.instruction;
    elements.visualGuide.innerHTML = '';
    
    const guide = createVisualGuide(exercise.type);
    elements.visualGuide.appendChild(guide);
};

// 시각적 가이드 생성
const createVisualGuide = (type) => {
    const container = document.createElement('div');
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.position = 'relative';
    
    switch(type) {
        case 'horizontal':
            return createHorizontalGuide(container);
        case 'vertical':
            return createVerticalGuide(container);
        case 'focus':
            return createFocusGuide(container);
        case 'circular':
            return createCircularGuide(container);
        case 'blink':
            return createBlinkGuide(container);
        case 'arm':
            return createArmGuide(container);
        default:
            return container;
    }
};

// 좌우 가이드
const createHorizontalGuide = (container) => {
    const left = document.createElement('div');
    left.className = 'eye-target left';
    const right = document.createElement('div');
    right.className = 'eye-target right';
    
    let position = 'left';
    const interval = setInterval(() => {
        if (!state.isRunning) {
            clearInterval(interval);
            return;
        }
        position = position === 'left' ? 'right' : 'left';
        left.style.opacity = position === 'left' ? '1' : '0.3';
        right.style.opacity = position === 'right' ? '1' : '0.3';
    }, 1000);
    
    container.appendChild(left);
    container.appendChild(right);
    return container;
};

// 상하 가이드
const createVerticalGuide = (container) => {
    const top = document.createElement('div');
    top.className = 'eye-target top';
    const bottom = document.createElement('div');
    bottom.className = 'eye-target bottom';
    
    let position = 'top';
    const interval = setInterval(() => {
        if (!state.isRunning) {
            clearInterval(interval);
            return;
        }
        position = position === 'top' ? 'bottom' : 'top';
        top.style.opacity = position === 'top' ? '1' : '0.3';
        bottom.style.opacity = position === 'bottom' ? '1' : '0.3';
    }, 1000);
    
    container.appendChild(top);
    container.appendChild(bottom);
    return container;
};

// 원근 가이드
const createFocusGuide = (container) => {
    const target = document.createElement('div');
    target.className = 'eye-target center';
    
    let scale = 1;
    let direction = 1;
    const interval = setInterval(() => {
        if (!state.isRunning) {
            clearInterval(interval);
            return;
        }
        scale += direction * 0.1;
        if (scale >= 1.5) direction = -1;
        if (scale <= 0.8) direction = 1;
        target.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }, 200);
    
    container.appendChild(target);
    return container;
};

// 원형 가이드
const createCircularGuide = (container) => {
    const target = document.createElement('div');
    target.className = 'eye-target center';
    
    let angle = 0;
    const radius = 80;
    const interval = setInterval(() => {
        if (!state.isRunning) {
            clearInterval(interval);
            return;
        }
        angle += 5;
        const x = 50 + (radius * Math.cos(angle * Math.PI / 180)) / 2;
        const y = 50 + (radius * Math.sin(angle * Math.PI / 180)) / 2;
        target.style.left = `${x}%`;
        target.style.top = `${y}%`;
        target.style.transform = 'translate(-50%, -50%)';
    }, 50);
    
    container.appendChild(target);
    return container;
};

// 깜빡임 가이드
const createBlinkGuide = (container) => {
    const target = document.createElement('div');
    target.className = 'eye-target center';
    target.style.width = '100px';
    target.style.height = '100px';
    target.textContent = '👁️';
    target.style.fontSize = '4em';
    target.style.display = 'flex';
    target.style.alignItems = 'center';
    target.style.justifyContent = 'center';
    
    let visible = true;
    const interval = setInterval(() => {
        if (!state.isRunning) {
            clearInterval(interval);
            return;
        }
        visible = !visible;
        target.style.opacity = visible ? '1' : '0.2';
    }, 500);
    
    container.appendChild(target);
    return container;
};

// 팔굽 가이드
const createArmGuide = (container) => {
    const target = document.createElement('div');
    target.className = 'eye-target center';
    
    let scale = 1;
    let direction = 1;
    const interval = setInterval(() => {
        if (!state.isRunning) {
            clearInterval(interval);
            return;
        }
        scale += direction * 0.15;
        if (scale >= 2) direction = -1;
        if (scale <= 0.5) direction = 1;
        target.style.transform = `translate(-50%, -50%) scale(${scale})`;
    }, 300);
    
    container.appendChild(target);
    return container;
};

// 세션 완료
const completeSession = () => {
    state.isRunning = false;
    clearInterval(state.intervalId);
    
    const totalTime = exercises.reduce((sum, ex) => sum + ex.duration, 0);
    state.stats.todayTime += totalTime;
    
    checkStreak();
    updateStatsDisplay();
    saveStats();
    
    elements.instruction.textContent = '🎉 운동 완료! 휴식을 취하세요';
    elements.visualGuide.innerHTML = '<div style="font-size: 4em;">✅</div>';
    elements.startBtn.disabled = false;
    elements.pauseBtn.disabled = true;
    elements.timerDisplay.textContent = '00:00';
    elements.progressFill.style.width = '100%';
    
    setTimeout(() => {
        resetExercise();
    }, 5000);
};

// 통계 표시 업데이트
const updateStatsDisplay = () => {
    elements.todayCount.textContent = state.stats.todayCount;
    elements.todayTime.textContent = `${Math.floor(state.stats.todayTime / 60)}분`;
    elements.streak.textContent = `${state.stats.streak}일`;
};

// 앱 시작
init();

