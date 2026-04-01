const MONEY_LEVELS = [
  "1,000",
  "2,000",
  "3,000",
  "5,000",
  "10,000",
  "20,000",
  "30,000",
  "50,000",
  "70,000",
  "100,000",
  "150,000",
  "250,000",
  "500,000",
  "750,000",
  "1,000,000",
];

const SAFE_MILESTONES = [4, 9, 14];
const TIER_CONFIG = [
  { difficulty: "easy", count: 5 }, // 1,000 - 10,000
  { difficulty: "medium", count: 5 }, // 20,000 - 100,000
  { difficulty: "hard", count: 5 }, // 150,000 - 1,000,000
];
const CHARACTER_IMAGES = {
  ask: "./girl_asks_question.png",
  happy: "./happy_girl.png",
  sad: "./sad_girl.png",
};

const dom = {
  splash: document.getElementById("splash-screen"),
  game: document.getElementById("game-screen"),
  end: document.getElementById("end-screen"),
  startBtn: document.getElementById("start-btn"),
  restartBtn: document.getElementById("restart-btn"),
  questionNumber: document.getElementById("question-number"),
  questionText: document.getElementById("question-text"),
  gameCharacter: document.getElementById("game-character"),
  answers: Array.from(document.querySelectorAll(".answer-btn")),
  ladder: document.getElementById("money-ladder"),
  lifelineButtons: {
    fifty: document.querySelector('[data-lifeline="fifty"]'),
    audience: document.querySelector('[data-lifeline="audience"]'),
    phone: document.querySelector('[data-lifeline="phone"]'),
  },
  modalOverlay: document.getElementById("modal-overlay"),
  modalTitle: document.getElementById("modal-title"),
  modalBody: document.getElementById("modal-body"),
  modalClose: document.getElementById("modal-close"),
  endTitle: document.getElementById("end-title"),
  endMessage: document.getElementById("end-message"),
};

const state = {
  currentIndex: 0,
  activeQuestion: null,
  gameEnded: false,
  awaitingResult: false,
  selectedOption: null,
  questionSet: [],
  usedLifelines: {
    fifty: false,
    audience: false,
    phone: false,
  },
};

function init() {
  buildMoneyLadder();
  bindEvents();
}

function bindEvents() {
  dom.startBtn.addEventListener("click", startGame);
  dom.restartBtn.addEventListener("click", startGame);
  dom.modalClose.addEventListener("click", closeModal);
  dom.modalOverlay.addEventListener("click", (e) => {
    if (e.target === dom.modalOverlay) {
      closeModal();
    }
  });

  dom.answers.forEach((button) => {
    button.addEventListener("click", () => {
      if (state.awaitingResult || state.gameEnded) {
        return;
      }
      const optionIndex = Number(button.dataset.option);
      selectAnswer(optionIndex);
    });
  });

  dom.lifelineButtons.fifty.addEventListener("click", useFiftyFifty);
  dom.lifelineButtons.audience.addEventListener("click", askAudience);
  dom.lifelineButtons.phone.addEventListener("click", phoneFriend);
}

function startGame() {
  // Placeholder for intro SFX:
  // playSound("intro.mp3");
  state.currentIndex = 0;
  state.gameEnded = false;
  state.awaitingResult = false;
  state.selectedOption = null;
  state.questionSet = buildQuestionSet();
  state.usedLifelines = { fifty: false, audience: false, phone: false };

  showScreen("game");
  setCharacterMood("ask");
  refreshLifelineButtons();
  loadQuestion();
}

function showScreen(name) {
  const map = { splash: dom.splash, game: dom.game, end: dom.end };
  Object.values(map).forEach((screen) => {
    screen.classList.add("hidden");
    screen.classList.remove("active");
  });
  map[name].classList.remove("hidden");
  map[name].classList.add("active");
}

function buildMoneyLadder() {
  dom.ladder.innerHTML = "";
  MONEY_LEVELS.slice()
    .reverse()
    .forEach((amount, revIndex) => {
      const levelIndex = MONEY_LEVELS.length - 1 - revIndex;
      const li = document.createElement("li");
      li.className = "ladder-item";
      li.dataset.level = String(levelIndex);
      if (SAFE_MILESTONES.includes(levelIndex)) {
        li.classList.add("safe");
      }
      li.innerHTML = `<span>${levelIndex + 1}</span><span>${amount}</span>`;
      dom.ladder.appendChild(li);
    });
}

function updateLadderHighlight() {
  const items = Array.from(dom.ladder.querySelectorAll(".ladder-item"));
  items.forEach((item) => item.classList.remove("current"));
  const target = items.find((item) => Number(item.dataset.level) === state.currentIndex);
  if (target) {
    target.classList.add("current");
  }
}

function loadQuestion() {
  setCharacterMood("ask");
  resetAnswerButtons();
  state.activeQuestion = state.questionSet[state.currentIndex];
  dom.questionNumber.textContent = String(state.currentIndex + 1);
  dom.questionText.textContent = state.activeQuestion.text;
  dom.questionText.parentElement.classList.remove("question-panel");
  void dom.questionText.offsetWidth;
  dom.questionText.parentElement.classList.add("question-panel");

  dom.answers.forEach((btn, idx) => {
    btn.querySelector(".text").textContent = state.activeQuestion.options[idx];
  });

  updateLadderHighlight();
}

function resetAnswerButtons() {
  dom.answers.forEach((btn) => {
    btn.disabled = false;
    btn.classList.remove("final", "correct", "wrong", "disabled-option");
  });
}

function selectAnswer(index) {
  state.awaitingResult = true;
  state.selectedOption = index;
  const selectedButton = dom.answers[index];
  selectedButton.classList.add("final");

  // Placeholder for "final answer" SFX:
  // playSound("final-answer.mp3");

  setTimeout(() => {
    resolveAnswer(index);
  }, 900);
}

function resolveAnswer(index) {
  const correct = state.activeQuestion.correct;
  const selected = dom.answers[index];
  const correctBtn = dom.answers[correct];

  selected.classList.remove("final");
  correctBtn.classList.add("correct");

  if (index !== correct) {
    selected.classList.add("wrong");
    setCharacterMood("sad");
  } else {
    setCharacterMood("happy");
  }

  // Placeholder for result SFX:
  // playSound(index === correct ? "correct.mp3" : "wrong.mp3");

  dom.answers.forEach((btn) => {
    btn.disabled = true;
  });

  setTimeout(() => {
    if (index === correct) {
      proceedAfterCorrect();
    } else {
      finishGame(false);
    }
  }, 1200);
}

function proceedAfterCorrect() {
  state.awaitingResult = false;
  if (state.currentIndex === state.questionSet.length - 1) {
    finishGame(true);
    return;
  }
  state.currentIndex += 1;
  loadQuestion();
}

function finishGame(wonMillion) {
  state.gameEnded = true;
  state.awaitingResult = false;
  showScreen("end");

  const reachedIndex = wonMillion ? 14 : state.currentIndex - 1;
  const guaranteedIndex = getGuaranteedIndex(reachedIndex);
  const prize = wonMillion ? MONEY_LEVELS[14] : guaranteedIndex >= 0 ? MONEY_LEVELS[guaranteedIndex] : "0";

  if (wonMillion) {
    dom.endTitle.textContent = "Շնորհավորում ենք";
    dom.endMessage.textContent = `Դու հաղթեցիր գլխավոր մրցանակը` + `՝ ${prize} դրամ։`;
  } else {
    dom.endTitle.textContent = "Խաղը ավարտվեց";
    dom.endMessage.textContent = `Քո վերջնական շահումը` + `՝ ${prize} դրամ։`;
  }
}

function getGuaranteedIndex(reachedIndex) {
  let safe = -1;
  SAFE_MILESTONES.forEach((m) => {
    if (reachedIndex >= m) safe = m;
  });
  return safe;
}

function refreshLifelineButtons() {
  Object.entries(dom.lifelineButtons).forEach(([key, button]) => {
    button.disabled = state.usedLifelines[key];
  });
}

function useFiftyFifty() {
  if (state.usedLifelines.fifty || state.awaitingResult) {
    return;
  }
  state.usedLifelines.fifty = true;
  refreshLifelineButtons();

  const correct = state.activeQuestion.correct;
  const wrongIndexes = [0, 1, 2, 3].filter((i) => i !== correct);
  const removeOne = wrongIndexes[Math.floor(Math.random() * wrongIndexes.length)];
  const removeTwo = wrongIndexes.filter((i) => i !== removeOne)[Math.floor(Math.random() * 2)];

  [removeOne, removeTwo].forEach((idx) => {
    dom.answers[idx].classList.add("disabled-option");
    dom.answers[idx].disabled = true;
  });
}

function askAudience() {
  if (state.usedLifelines.audience || state.awaitingResult) {
    return;
  }
  state.usedLifelines.audience = true;
  refreshLifelineButtons();
  openModal("Դահլիճի օգնություն", "<p>Դուք այլևս չունեք Դահլիճի օգնությունը</p>");
}

function buildAudienceVotes(correctIndex) {
  const pool = 100;
  const correctVote = randomInt(42, 70);
  let left = pool - correctVote;

  const splits = [0, 0, 0, 0];
  splits[correctIndex] = correctVote;
  const wrong = [0, 1, 2, 3].filter((i) => i !== correctIndex);

  const first = randomInt(5, left - 10);
  left -= first;
  const second = randomInt(3, left - 5);
  left -= second;
  const third = left;

  [first, second, third].forEach((val, i) => {
    splits[wrong[i]] = val;
  });

  return splits;
}

function phoneFriend() {
  if (state.usedLifelines.phone || state.awaitingResult) {
    return;
  }
  state.usedLifelines.phone = true;
  refreshLifelineButtons();
  openModal("Զանգ ընկերոջը", "<p>Դուք այլևս չունեք զանգ ընկերոջը օգնությունը</p>");
}

function randomWrong(correctIndex) {
  const arr = [0, 1, 2, 3].filter((i) => i !== correctIndex);
  return arr[Math.floor(Math.random() * arr.length)];
}

function openModal(title, bodyHtml) {
  dom.modalTitle.textContent = title;
  dom.modalBody.innerHTML = bodyHtml;
  dom.modalOverlay.classList.remove("hidden");
}

function closeModal() {
  dom.modalOverlay.classList.add("hidden");
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function setCharacterMood(mood) {
  if (!dom.gameCharacter) {
    return;
  }
  const src = CHARACTER_IMAGES[mood] || CHARACTER_IMAGES.ask;
  dom.gameCharacter.src = src;
}

function buildQuestionSet() {
  const grouped = {
    easy: questions.filter((q) => q.difficulty === "easy"),
    medium: questions.filter((q) => q.difficulty === "medium"),
    hard: questions.filter((q) => q.difficulty === "hard"),
  };

  const selected = [];
  TIER_CONFIG.forEach(({ difficulty, count }) => {
    selected.push(...pickRandomQuestions(grouped[difficulty], count));
  });

  return selected;
}

function pickRandomQuestions(pool, count) {
  if (pool.length < count) {
    throw new Error(`Not enough questions in "${pool[0]?.difficulty || "unknown"}". Need ${count}, got ${pool.length}.`);
  }

  const localPool = [...pool];
  const picked = [];
  while (picked.length < count) {
    const idx = randomIndex(localPool.length);
    picked.push(localPool.splice(idx, 1)[0]);
  }
  return picked;
}

function randomIndex(maxExclusive) {
  if (window.crypto && window.crypto.getRandomValues) {
    const bytes = new Uint32Array(1);
    window.crypto.getRandomValues(bytes);
    return bytes[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

init();
