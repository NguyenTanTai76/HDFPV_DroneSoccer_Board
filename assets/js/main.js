// Dữ liệu 3 trận
const matches = {
  1: { scoreA: 0, scoreB: 0, offA: 0, offB: 0, time: 180, saved: null },
  2: { scoreA: 0, scoreB: 0, offA: 0, offB: 0, time: 180, saved: null },
  3: { scoreA: 0, scoreB: 0, offA: 0, offB: 0, time: 180, saved: null },
};

let current = 1;
let timerInterval = null;

const timerEl = document.getElementById("timer");
const scoreA = document.getElementById("scoreA");
const scoreB = document.getElementById("scoreB");
const offA = document.getElementById("offA");
const offB = document.getElementById("offB");
const resultBox = document.getElementById("resultBox");

function format(n) {
  return n < 10 ? "0" + n : String(n);
}

function render() {
  const m = matches[current];
  scoreA.textContent = format(m.scoreA);
  scoreB.textContent = format(m.scoreB);
  offA.textContent = "Offside: " + format(m.offA);
  offB.textContent = "Offside: " + format(m.offB);
  timerEl.textContent = `${format(Math.floor(m.time / 60))}:${format(
    m.time % 60
  )}`;
}

function switchMatch(id) {
  pause();
  current = id;
  document
    .querySelectorAll(".match-btn")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById("m" + id).classList.add("active");
  render();
}

function start() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (matches[current].time > 0) {
      matches[current].time--;
      render();
    } else {
      pause();
      alert("HẾT GIỜ TRẬN " + current + "!");
    }
  }, 1000);
}

function pause() {
  clearInterval(timerInterval);
  timerInterval = null;
}

function resetMatch() {
  const m = matches[current];
  m.scoreA = m.scoreB = m.offA = m.offB = 0;
  m.time = 180;
  pause();
  render();
}

/* Save result */
function save() {
  const m = matches[current];

  let winner = "HÒA";

  if (m.scoreA > m.scoreB) {
    winner = "RED";
  } else if (m.scoreB > m.scoreA) {
    winner = "BLUE";
  } else {
    if (m.offA > m.offB) {
      winner = "BLUE";
    } else if (m.offB > m.offA) {
      winner = "RED";
    } else {
      winner = "HÒA";
    }
  }

  m.saved = {
    winner,
    scoreA: m.scoreA,
    scoreB: m.scoreB,
    offA: m.offA,
    offB: m.offB,
  };

  const btn = document.getElementById("m" + current);
  btn.classList.remove("red-win", "blue-win");
  if (winner === "RED") btn.classList.add("red-win");
  if (winner === "BLUE") btn.classList.add("blue-win");

  updateResultBox();
}

/* updateResultBox */
function updateResultBox() {
  resultBox.innerHTML = "";
  let anySaved = false;

  for (let i = 1; i <= 3; i++) {
    const s = matches[i].saved;
    if (!s) continue;
    anySaved = true;

    const row = document.createElement("div");
    row.className = "result-row";

    const redColor = "#d62828";
    const blueColor = "#1d4ed8";

    let part1, part2, part3, part4;

    if (s.winner === "HÒA") {
      part1 = `Trận ${i}:`;
      part2 = `<strong style="color:#333;">HÒA</strong>`;
      part3 = `${s.scoreA}&nbsp;-&nbsp;${s.scoreB}`;
      part4 = `(Offside: <span style="color:${redColor};font-weight:700">${s.offA}</span>&nbsp;-&nbsp;<span style="color:${blueColor};font-weight:700">${s.offB}</span>)`;
    } else {
      const isRedWin = s.winner === "RED";
      const winColor = isRedWin ? redColor : blueColor;
      const loseColor = isRedWin ? blueColor : redColor;
      const winScore = isRedWin ? s.scoreA : s.scoreB;
      const loseScore = isRedWin ? s.scoreB : s.scoreA;
      const winOff = isRedWin ? s.offA : s.offB;
      const loseOff = isRedWin ? s.offB : s.offA;

      part1 = `Trận ${i}:`;
      part2 = `<span style="color:${winColor};font-weight:700">${s.winner}</span> thắng`;
      part3 = `<span style="color:${winColor};font-weight:700">${winScore}</span>&nbsp;-&nbsp;<span style="color:${loseColor};font-weight:700">${loseScore}</span>`;
      part4 = `(Offside: <span style="color:${winColor};font-weight:700">${winOff}</span>&nbsp;-&nbsp;<span style="color:${loseColor};font-weight:700">${loseOff}</span>)`;
    }

    row.innerHTML = `
      <div class="col-match">${part1}</div>
      <div class="col-result">${part2}</div>
      <div class="col-score">${part3}</div>
      <div class="col-offside">${part4}</div>
    `;

    resultBox.appendChild(row);
  }

  if (!anySaved) {
    resultBox.innerHTML =
      '<div class="no-result">KẾT QUẢ CÁC TRẬN SẼ HIỆN Ở ĐÂY</div>';
  }
}

// ==================== PHÍM TẮT MỚI ====================
document.addEventListener("keydown", (e) => {
  const m = matches[current];
  const key = e.key.toLowerCase();

  switch (key) {
    // Team RED (A)
    case "q":
      m.scoreA++;
      render();
      break;
    case "w":
      m.offA++;
      render();
      break;
    case "e":
      if (m.scoreA > 0) {
        m.scoreA--;
        render();
      }
      break;
    case "r":
      if (m.offA > 0) {
        m.offA--;
        render();
      }
      break;

    // Team BLUE (B)
    case "p":
      m.scoreB++;
      render();
      break;
    case "o":
      m.offB++;
      render();
      break;
    case "i":
      if (m.scoreB > 0) {
        m.scoreB--;
        render();
      }
      break;
    case "u":
      if (m.offB > 0) {
        m.offB--;
        render();
      }
      break;

    // Timer & Reset
    case "b":
      start();
      break; // Begin
    case "s":
      pause();
      break; // Stop
    case "a":
      resetMatch();
      break; // Again (reset trận hiện tại)

    // Chuyển trận
    case "g": // Next match
      let next = current + 1;
      if (next > 3) next = 1;
      switchMatch(next);
      break;
    case "h": // Previous match
      let prev = current - 1;
      if (prev < 1) prev = 3;
      switchMatch(prev);
      break;

    // Lưu kết quả
    case "l":
      save();
      break;
  }
});

// ===== HIỆN RESULT BOX KHI SCROLL XUỐNG =====
// const resultBoxObserver = new IntersectionObserver(
//   (entries) => {
//     entries.forEach((entry) => {
//       if (entry.isIntersecting) {
//         entry.target.classList.add("reveal");
//         resultBoxObserver.unobserve(entry.target); // chỉ hiện 1 lần
//       }
//     });
//   },
//   { threshold: 0.3 } // hiện khi 30% ô result-box vào màn hình
// );

// resultBoxObserver.observe(resultBox);

// Khởi động
render();
updateResultBox();
