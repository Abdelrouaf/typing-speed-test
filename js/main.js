let passageDisplay = document.getElementById('passageText');
let restartBtn = document.getElementById("restartBtn");
let beatScoreBtn = document.getElementById("beatScoreBtn");
let typingInput = document.getElementById("text");
let currentPassage = "";
let timerDisplay = document.getElementById("timer");
let wpmDisplay = document.getElementById("WPM");
let accuracyDisplay = document.getElementById("accuracy");
let gameHeader = document.getElementById("secondHeader");
let gameArea = document.getElementById("textContainer");
let resultsScreen = document.getElementById("finishBox");
let finishWPM = document.getElementById("finishWPM");
let headerWPM = document.getElementById("headerWPM");
let finishAccuracy = document.getElementById("finishAccuracy");
let difficultyBtns = document.querySelectorAll(".difficultBox");
let withTimeBtn = document.getElementById("withTime");
let noTimeBtn = document.getElementById("noTime");
let selectedDifficulty = 'hard';
let highWPMScore = JSON.parse(localStorage.getItem("highWPMScore")) || 0;
let currentMode = 'timed';
let passageTime = 0;

headerWPM.innerHTML = `${highWPMScore} WPM`

let statistics = {
    time: 60,
    wpm: 40,
    accuracy: 100,
    hasStarted: false,
    correctChars: 0,
    wrongChars: 0
}

function resetStatistics() {
    statistics.time = 60;
    statistics.wpm = 40;
    statistics.accuracy = 100;
    statistics.hasStarted = false;
    statistics.correctChars = 0;
    statistics.wrongChars = 0;
    passageTime = 0;
}

async function getData() {
    const response = await fetch('../js/data.json');
    const data = await response.json();
    
    let randomIndex = Math.floor(Math.random() * data[selectedDifficulty].length);
    localStorage.setItem("passage", JSON.stringify(data));
    
    let randomText = data[selectedDifficulty][randomIndex].text;
    currentPassage = randomText;
    passageDisplay.innerHTML = randomText
      .split("")
      .map(letter => `<span>${letter}</span>`)
      .join("");

    localStorage.setItem("passageText", JSON.stringify(randomText));
}

getData();

// Shared difficulty logic - called by both large and small screen select
async function changeDifficulty(value) {
    selectedDifficulty = value;
    clearInterval(countdownInterval);
    typingInput.value = '';
    typingInput.focus();
    resetStatistics();
    timerDisplay.innerHTML = currentMode === 'passage' ? `0:00` : `0:60s`;
    accuracyDisplay.innerHTML = `${statistics.accuracy}%`;
    wpmDisplay.innerHTML = `40`;
    await getData();
}

// Shared mode logic - called by both large and small screen select
async function changeMode(value) {
    currentMode = value;
    if (value === 'timed') {
        withTimeBtn.classList.add("text-(--blue)", "border-blue-500");
        withTimeBtn.classList.remove("text-white", "border-gray-500");
        noTimeBtn.classList.remove("text-(--blue)", "border-blue-500");
        noTimeBtn.classList.add("text-white", "border-gray-500");
    } else {
        noTimeBtn.classList.add("text-(--blue)", "border-blue-500");
        noTimeBtn.classList.remove("text-white", "border-gray-500");
        withTimeBtn.classList.remove("text-(--blue)", "border-blue-500");
        withTimeBtn.classList.add("text-white", "border-gray-500");
    }
    clearInterval(countdownInterval);
    resetStatistics();
    typingInput.value = '';
    typingInput.focus();
    timerDisplay.innerHTML = currentMode === 'passage' ? `0:00` : `0:60s`;
    accuracyDisplay.innerHTML = `${statistics.accuracy}%`;
    wpmDisplay.innerHTML = `40`;
    await getData();
}

// For large screens => change difficulty
difficultyBtns.forEach(function(btn) {
    btn.addEventListener("click", function(e) {
        difficultyBtns.forEach(b => b.classList.remove("text-(--blue)", "border-blue-500"));
        difficultyBtns.forEach(b => b.classList.add("text-white", "border-gray-500"));
        e.target.classList.remove("text-white", "border-gray-500");
        e.target.classList.add("text-(--blue)", "border-blue-500");
        changeDifficulty(e.target.textContent.trim());
    });
});

// For large screens => change mode
withTimeBtn.addEventListener("click", function() {
    changeMode('timed');
});

noTimeBtn.addEventListener("click", function() {
    changeMode('passage');
});

typingInput.addEventListener("blur", function() {
    if (statistics.hasStarted && (currentMode === 'timed' ? statistics.time > 0 : true) && !resultsScreen.classList.contains("flex")) { 
        typingInput.focus(); 
    }
});

restartBtn.addEventListener("click", init);
beatScoreBtn.addEventListener("click", init);
passageDisplay.addEventListener("click", function() {
    typingInput.focus();
});

async function init() {
    clearInterval(countdownInterval);
    resetStatistics();
    timerDisplay.innerHTML = currentMode === 'passage' ? `0:00` : `0:60s`;
    wpmDisplay.innerHTML = `40`;
    accuracyDisplay.innerHTML = `100%`;
    typingInput.value = "";
    gameHeader.classList.remove("hidden");
    gameArea.classList.remove("hidden");
    resultsScreen.classList.add("hidden");
    resultsScreen.classList.remove("flex");
    typingInput.focus();
    await getData();
}

function countdown() {
    if (currentMode === 'passage') {
        passageTime++;
        let mins = Math.floor(passageTime / 60);
        let secs = passageTime % 60;
        let secsDisplay = secs < 10 ? `0${secs}` : secs;
        timerDisplay.innerHTML = `${mins}:${secsDisplay}s`;
    } else {
        if (statistics.time > 0 && statistics.time <= 10) {
            statistics.time--;
            timerDisplay.innerHTML = `0:0${statistics.time}s`;
        } else if (statistics.time > 0) {
            statistics.time--;
            timerDisplay.innerHTML = `0:${statistics.time}s`;
        } else {
            finishTest();
        }
    }
    
}

document.getElementById("difficultyTrigger").addEventListener("click", function() {
    document.getElementById("difficultyList").classList.toggle("hidden");
});

document.querySelectorAll("#difficultyList li").forEach(function(item) {
    item.addEventListener("click", function() {
        document.getElementById("difficultyLabel").innerText = item.innerText;
        document.getElementById("difficultyList").classList.add("hidden");
        changeDifficulty(item.dataset.value)
    });
});

document.getElementById("modeTrigger").addEventListener("click", function() {
    document.getElementById("modeList").classList.toggle("hidden");
});

document.querySelectorAll("#modeList li").forEach(function(item) {
    item.addEventListener("click", function() {
        document.getElementById("modeLabel").innerText = item.innerText;
        document.getElementById("modeList").classList.add("hidden");
        changeMode(item.dataset.value);
    });
});

document.addEventListener("click", function(e) {
    if (!e.target.closest("#difficultyTrigger") && !e.target.closest("#difficultyList")) {
        document.getElementById("difficultyList").classList.add("hidden");
    }
    if (!e.target.closest("#modeTrigger") && !e.target.closest("#modeList")) {
        document.getElementById("modeList").classList.add("hidden");
    }
});

typingInput.addEventListener("keydown", function(e) {
    if (e.repeat) {
        e.preventDefault();
    }
});

let countdownInterval = null;

typingInput.addEventListener("keyup", function(e) {

    const specialKeys = ["Shift", "Control", "Alt", "CapsLock"];
    if (specialKeys.includes(e.key)) return;

    if (!statistics.hasStarted) {
        statistics.hasStarted = true;
        countdownInterval = setInterval(countdown, 1000);
    }

    let userText = e.target.value;
    let spans = passageDisplay.querySelectorAll("span");
    let correctChars = 0;
    let allCharsTyped = 0;
    let wrongChars = 0;

    spans.forEach(s => s.classList.remove("bg-gray-500"));

    for (let i = 0; i < spans.length; i++) {
        if (userText[i] == null) {
            spans[i].classList.remove("text-green-500", "text-red-500", "underline", "decoration-red-500", "decoration-solid");
        } else if (userText[i] === currentPassage[i]) {
            spans[i].classList.add("text-green-500");
            spans[i].classList.remove("text-red-500", "underline", "decoration-red-500", "decoration-solid");
            allCharsTyped++;
            correctChars++;
        } else {
            spans[i].classList.add("text-red-500", "underline", "decoration-red-500", "decoration-solid");
            spans[i].classList.remove("text-green-500");
            allCharsTyped++;
            wrongChars++;
        }
    }

    if (userText.length < spans.length) {
        spans[userText.length].classList.add("bg-gray-500");
    }

    let secondsElapsed = currentMode === 'passage' 
    ? passageTime             
    : 60 - statistics.time;   
    let minutesElapsed = secondsElapsed / 60;
    statistics.wpm = secondsElapsed >= 3 && minutesElapsed > 0 ? Number(((correctChars / 5) / minutesElapsed).toFixed()) : 0;
    wpmDisplay.innerHTML = statistics.wpm;

    statistics.accuracy = allCharsTyped > 0 ? Number(((correctChars / allCharsTyped) * 100).toFixed()) : 100;
    accuracyDisplay.innerHTML = `${statistics.accuracy}%`;

    statistics.correctChars = correctChars;
    statistics.wrongChars = wrongChars;

    localStorage.setItem("statistics", JSON.stringify(statistics));

    if (userText.length == currentPassage.length) {
        finishTest();
        return;
    }
});

function finishTest() {
    clearInterval(countdownInterval);
    finishAccuracy.innerHTML = statistics.accuracy;
    finishWPM.innerHTML = statistics.wpm;
    highWPMScore = JSON.parse(localStorage.getItem("highWPMScore")) || 0;
    
    if (highWPMScore == 0) {
        localStorage.setItem("highWPMScore", JSON.stringify(statistics.wpm));
        headerWPM.innerHTML = `${statistics.wpm} WPM`;
        document.getElementById("finishTitle").innerText = "Baseline Established!";
        document.getElementById("finishDesc").innerText = "You've set the bar. Now the real challenge begins-time to beat it.";
        document.getElementById("completedImage").src = "../images/icon-completed.svg";
        beatScoreBtn.innerHTML = `beat this score <span><i class="fa-solid fa-arrow-rotate-left text-lg ml-2"></i></span>`;
        document.getElementById("leftIcon").classList.add("block");
        document.getElementById("leftIcon").classList.remove("hidden");
        document.getElementById("rightIcon").classList.add("block");
        document.getElementById("rightIcon").classList.remove("hidden");
        document.getElementById("bottomIcon").classList.add("hidden");
        document.getElementById("bottomIcon").classList.remove("block");
    } else if (statistics.wpm > highWPMScore) {
        localStorage.setItem("highWPMScore", JSON.stringify(statistics.wpm));
        headerWPM.innerHTML = `${statistics.wpm} WPM`;
        document.getElementById("finishTitle").innerText = "High Score Smashed!";
        document.getElementById("finishDesc").innerText = "You're getting faster. That was incredible typing.";
        document.getElementById("completedImage").src = "../images/icon-new-pb.svg";
        beatScoreBtn.innerHTML = `beat this score <span><i class="fa-solid fa-arrow-rotate-left text-lg ml-2"></i></span>`;
        document.getElementById("leftIcon").classList.add("hidden");
        document.getElementById("leftIcon").classList.remove("block");
        document.getElementById("rightIcon").classList.add("hidden");
        document.getElementById("rightIcon").classList.remove("block");
        document.getElementById("bottomIcon").classList.add("block");
        document.getElementById("bottomIcon").classList.remove("hidden");
    } else {
        document.getElementById("finishTitle").innerText = "Task Complete!";
        document.getElementById("finishDesc").innerText = "Solid run. Keep pushing to beat your high score.";
        document.getElementById("completedImage").src = "../images/icon-completed.svg";
        beatScoreBtn.innerHTML = `go again <span><i class="fa-solid fa-arrow-rotate-left text-lg ml-2"></i></span>`;
        document.getElementById("leftIcon").classList.add("block");
        document.getElementById("leftIcon").classList.remove("hidden");
        document.getElementById("rightIcon").classList.add("block");
        document.getElementById("rightIcon").classList.remove("hidden");
        document.getElementById("bottomIcon").classList.add("hidden");
        document.getElementById("bottomIcon").classList.remove("block");
    }
    
    document.getElementById("correctChars").innerText = statistics.correctChars;
    document.getElementById("wrongChars").innerText = statistics.wrongChars;
    
    gameHeader.classList.add("hidden");
    gameArea.classList.add("hidden");
    resultsScreen.classList.remove("hidden");
    resultsScreen.classList.add("flex");
}