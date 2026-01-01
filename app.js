const API = "https://api.dictionaryapi.dev/api/v2/entries/en/";

// ---------- LOCAL STORAGE ----------
function getWords() {
  return JSON.parse(localStorage.getItem("learnedWords")) || [];
}

function saveWord(word, meaning) {
  let words = getWords();
  if (!words.find(w => w.word === word)) {
    words.push({ word, meaning });
    localStorage.setItem("learnedWords", JSON.stringify(words));
  }
}

// ---------- MODE SWITCH ----------
const dictSection = document.getElementById("dictionarySection");
const gameSection = document.getElementById("gameSection");
const gameInfo = document.getElementById("gameInfo");

document.getElementById("dictBtn").onclick = () => {
  dictSection.classList.remove("hidden");
  gameSection.classList.add("hidden");
  updateGameInfo();
};

document.getElementById("gameBtn").onclick = () => {
  if (getWords().length < 5) {
    alert("Search at least 5 words before playing the game.");
    return;
  }
  dictSection.classList.add("hidden");
  gameSection.classList.remove("hidden");
  startGame();
};

function updateGameInfo() {
  const count = getWords().length;
  gameInfo.innerText = `Words learned: ${count} (minimum 5 required to play)`;
}

// ---------- DICTIONARY ----------
const searchBtn = document.getElementById("search-btn");
const result = document.getElementById("showans");
const sound = document.getElementById("sound");

searchBtn.onclick = async () => {
  const word = document.getElementById("myword").value.trim().toLowerCase();
  if (!word) return;

  try {
    const res = await fetch(API + word);
    const data = await res.json();

    if (!Array.isArray(data)) {
      result.innerHTML = "<p>Word not found</p>";
      return;
    }

    const meaning = data[0].meanings[0].definitions[0].definition;
    const audio = data[0].phonetics[0]?.audio || "";

    saveWord(word, meaning);

    result.innerHTML = `
      <div class="word">
        <h3>${word}</h3>
        <button onclick="playSound()">🔊</button>
      </div>
      <p><strong>Meaning:</strong> ${meaning}</p>
    `;

    if (audio) sound.src = audio;
    updateGameInfo();

  } catch {
    result.innerHTML = "<p>Error fetching data</p>";
  }
};

function playSound() {
  if (sound.src) sound.play();
}

// ---------- WORD GAME ----------
let currentWord = {};

const hintEl = document.getElementById("hint");
const scrambledEl = document.getElementById("scrambledWord");
const messageEl = document.getElementById("gameMessage");

function shuffle(word) {
  return word.split("").sort(() => Math.random() - 0.5).join("");
}

function startGame() {
  const words = getWords();
  currentWord = words[Math.floor(Math.random() * words.length)];

  scrambledEl.innerText = shuffle(currentWord.word);
  hintEl.innerText = "Meaning: " + currentWord.meaning;
  messageEl.innerText = "";
  document.getElementById("guessInput").value = "";
}

document.getElementById("guessBtn").onclick = () => {
  const guess = document.getElementById("guessInput").value.trim().toLowerCase();

  if (guess === currentWord.word) {
    messageEl.innerText = "🎉 Correct!";
  } else {
    messageEl.innerText = "❌ Wrong! Try again.";
  }
};

document.getElementById("newGameBtn").onclick = startGame;

// INIT
updateGameInfo();
