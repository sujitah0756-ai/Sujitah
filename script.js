const display = document.querySelector("#display");
const startButton = document.querySelector("#start");
const resetButton = document.querySelector("#reset");
const subjectInput = document.querySelector("#subject");
const presetButtons = document.querySelectorAll(".preset");
const sessionsList = document.querySelector("#sessions");
const todayTotal = document.querySelector("#today-total");

const storageKey = "focus-study-sessions";
let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let intervalId = null;
let running = false;

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function updateDisplay() {
  display.textContent = formatTime(remainingSeconds);
  document.title = running ? `${formatTime(remainingSeconds)} — Focus Timer` : "Focus Study Timer";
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

function saveSession(minutes, subject) {
  const sessions = loadSessions();
  sessions.push({
    minutes,
    subject: subject.trim() || "Study session",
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
    sessionsList.innerHTML = '<p class="empty">No completed sessions yet.</p>';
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
      remainingSeconds = 0;
      updateDisplay();
      stopTimer();
      saveSession(selectedMinutes, subjectInput.value);
      resetTimer();
      return;
    }

    updateDisplay();
  }, 1000);
}

function resetTimer() {
  stopTimer();
  remainingSeconds = selectedMinutes * 60;
  updateDisplay();
}

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    stopTimer();
    selectedMinutes = Number(button.dataset.minutes);
    remainingSeconds = selectedMinutes * 60;
    updateDisplay();
  });
});

startButton.addEventListener("click", startTimer);
resetButton.addEventListener("click", resetTimer);

renderSessions();
updateDisplay();
