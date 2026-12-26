const display = document.querySelector("#display");
const startButton = document.querySelector("#start");
const resetButton = document.querySelector("#reset");
const subjectInput = document.querySelector("#subject");
const modeButtons = document.querySelectorAll(".mode");
const sessionsList = document.querySelector("#sessions");
const todayTotal = document.querySelector("#today-total");

const storageKey = "exam-pomodoro-sessions";
const durations = { focus: 25 * 60, break: 5 * 60 };
let mode = "focus";
let remainingSeconds = durations.focus;
let intervalId = null;
let running = false;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function updateDisplay() {
  display.textContent = formatTime(remainingSeconds);
  document.title = running
    ? `${formatTime(remainingSeconds)} — ${mode === "focus" ? "Focus" : "Break"}`
    : "Exam Pomodoro";
}

function stopTimer() {
  clearInterval(intervalId);
  intervalId = null;
  running = false;
  startButton.textContent = "Start";
  startButton.classList.remove("running");
  updateDisplay();
}

function loadSessions() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
}

function saveSession(subject) {
  const sessions = loadSessions();
  sessions.push({
    minutes: 25,
    subject: subject.trim() || "Exam preparation",
    date: new Date().toISOString()
  });
  localStorage.setItem(storageKey, JSON.stringify(sessions));
  renderSessions();
}

function renderSessions() {
  const today = new Date().toISOString().slice(0, 10);
  const sessions = loadSessions().filter((session) => session.date.slice(0, 10) === today);
  const total = sessions.reduce((sum, session) => sum + session.minutes, 0);

  todayTotal.textContent = `${total} min`;

  if (sessions.length === 0) {
    sessionsList.innerHTML = '<p class="empty">No completed focus sessions yet.</p>';
    return;
  }

  sessionsList.replaceChildren(...sessions.slice(-5).reverse().map((session) => {
    const row = document.createElement("div");
    row.className = "session";

    const name = document.createElement("strong");
    name.textContent = session.subject;

    const duration = document.createElement("span");
    duration.textContent = `${session.minutes} min`;

    row.append(name, duration);
    return row;
  }));
}

function startTimer() {
  if (running) {
    stopTimer();
    return;
  }

  running = true;
  startButton.textContent = "Pause";
  startButton.classList.add("running");

  intervalId = setInterval(() => {
    remainingSeconds -= 1;

    if (remainingSeconds <= 0) {
      if (mode === "focus") {
        saveSession(subjectInput.value);
        setMode("break");
      } else {
        setMode("focus");
      }
      stopTimer();
      updateDisplay();
    } else {
      updateDisplay();
    }
  }, 1000);
}

function setMode(nextMode) {
  stopTimer();
  mode = nextMode;
  remainingSeconds = durations[mode];

  modeButtons.forforEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });

  updateDisplay();
}

modeButtons.forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

resetButton.addEventListener("click", () => {
  stopTimer();
  remainingSeconds = durations[mode];
  updateDisplay();
});

startButton.addEventListener("click", startTimer);
renderSessions();
updateDisplay();
