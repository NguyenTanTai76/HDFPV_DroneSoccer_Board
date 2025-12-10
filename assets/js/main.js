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
  m.saved = null; // Xóa dữ liệu saved để loại bỏ kết quả khỏi resultBox
  const btn = document.getElementById("m" + current);
  btn.classList.remove("red-win", "blue-win"); // Xóa class winner để trở về màu ban đầu
  pause();
  render();
  updateResultBox(); // Cập nhật lại resultBox để loại bỏ kết quả trận này
}

function resetAll() {
  for (let i = 1; i <= 3; i++) {
    const m = matches[i];
    m.scoreA = m.scoreB = m.offA = m.offB = 0;
    m.time = 180;
    m.saved = null;
    const btn = document.getElementById("m" + i);
    btn.classList.remove("red-win", "blue-win");
  }
  pause();
  switchMatch(1); // Quay về trận 1 để giống như refresh
  updateResultBox();
}

/* Save result */
/* Save result */
function save() {
  const m = matches[current];

  // === ĐÚNG LUẬT DRONE SOCCER ===
  // Đội bị việt vị -> cộng offside cho đội kia
  const finalA = m.scoreA + m.offB; // RED nhận off của BLUE
  const finalB = m.scoreB + m.offA; // BLUE nhận off của RED

  let winner = "HÒA";
  if (finalA > finalB) {
    winner = "RED";
  } else if (finalB > finalA) {
    winner = "BLUE";
  }

  m.saved = {
    winner,
    scoreA: m.scoreA,
    scoreB: m.scoreB,
    offA: m.offA,
    offB: m.offB,
    finalA,
    finalB,
  };

  const btn = document.getElementById("m" + current);
  btn.classList.remove("red-win", "blue-win");
  if (winner === "RED") btn.classList.add("red-win");
  if (winner === "BLUE") btn.classList.add("blue-win");

  updateResultBox();
}

/* updateResultBox */
function updateResultBox() {
  const resultContent = document.createElement("div"); // Tạo container mới
  resultContent.className = "result-content"; // Thêm class mới

  let anySaved = false;

  for (let i = 1; i <= 3; i++) {
    const s = matches[i].saved;
    if (!s) continue;
    anySaved = true;

    const row = document.createElement("div");
    row.className = "result-row";

    const redColor = "#d62828";
    const blueColor = "#1d4ed8";

    // Build display pieces: we want winner displayed first (score và offside theo cùng thứ tự)
    let leftLabel,
      rightLabel,
      leftScoreStyled,
      rightScoreStyled,
      leftOffStyled,
      rightOffStyled,
      resultText;

    if (s.winner === "HÒA") {
      // Hòa: giữ thứ tự RED - BLUE, màu trung tính cho điểm chính
      leftLabel = `Trận ${i}:`;
      resultText = `<strong style="color:#333;">HÒA</strong>`;
      leftScoreStyled = `<span style="color:#333;font-weight:700">${format(
        s.scoreA
      )}</span>`;
      rightScoreStyled = `<span style="color:#333;font-weight:700">${format(
        s.scoreB
      )}</span>`;
      leftOffStyled = `<span style="color:${redColor};font-weight:700">${format(
        s.offA
      )}</span>`;
      rightOffStyled = `<span style="color:${blueColor};font-weight:700">${format(
        s.offB
      )}</span>`;
    } else {
      const isRedWin = s.winner === "RED";
      const winColor = isRedWin ? redColor : blueColor;
      const loseColor = isRedWin ? blueColor : redColor;

      // Hiển thị: [Trận X:] [WINNER thắng] [WIN_SCORE] - [LOSE_SCORE]  (Offside WINOFF - LOOSEOFF)
      // Và đặt đội thắng đứng trước
      leftLabel = `Trận ${i}:`;
      resultText = `<span style="color:${winColor};font-weight:700">${s.winner}</span> thắng`;

      if (isRedWin) {
        // RED trước BLUE
        leftScoreStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.scoreA
        )}</span>`;
        rightScoreStyled = `<span style="color:${loseColor};font-weight:700">${format(
          s.scoreB
        )}</span>`;
        leftOffStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.offA
        )}</span>`;
        rightOffStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.offB
        )}</span>`;
      } else {
        // BLUE trước RED
        leftScoreStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.scoreB
        )}</span>`;
        rightScoreStyled = `<span style="color:${loseColor};font-weight:700">${format(
          s.scoreA
        )}</span>`;
        leftOffStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.offB
        )}</span>`;
        rightOffStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.offA
        )}</span>`;
      }
    }

    // Xây dựng HTML từng cột theo thứ tự: match label | result text | scores (winner-first) | offside (same order as scores)
    const colMatch = `<div class="col-match">${leftLabel}</div>`;
    const colResult = `<div class="col-result">${resultText}</div>`;
    const colScore = `<div class="col-score">${leftScoreStyled}&nbsp;-&nbsp;${rightScoreStyled}</div>`;
    const colOffside = `<div class="col-offside">(Offside ${leftOffStyled}&nbsp;-&nbsp;${rightOffStyled})</div>`;

    row.innerHTML = colMatch + colResult + colScore + colOffside;
    resultContent.appendChild(row);
  }

  // Hiển thị
  resultBox.innerHTML = ""; // Xóa nội dung cũ
  if (anySaved) {
    resultBox.appendChild(resultContent); // Thêm nội dung mới
  } else {
    resultBox.innerHTML =
      '<div class="no-result">KẾT QUẢ CÁC TRẬN SẼ HIỆN Ở ĐÂY</div>';
  }
}

/* updateResultBox */
/* updateResultBox */
function updateResultBox() {
  const resultContent = document.createElement("div");
  resultContent.className = "result-content";

  let anySaved = false;

  for (let i = 1; i <= 3; i++) {
    const s = matches[i].saved;
    if (!s) continue;
    anySaved = true;

    const row = document.createElement("div");
    row.className = "result-row";

    const redColor = "#d62828";
    const blueColor = "#1d4ed8";

    let labelMatch = `Trận ${i}:`;
    let resultText;
    let leftScoreStyled, rightScoreStyled, leftOffStyled, rightOffStyled;

    if (s.winner === "HÒA") {
      // Hòa: giữ thứ tự RED - BLUE như trước
      resultText = `<strong style="color:#333;">HÒA</strong>`;
      leftScoreStyled = `<span style="color:${redColor};font-weight:700">${format(
        s.scoreA
      )}</span>`;
      rightScoreStyled = `<span style="color:${blueColor};font-weight:700">${format(
        s.scoreB
      )}</span>`;
      leftOffStyled = `<span style="color:${redColor};font-weight:700">${format(
        s.offA
      )}</span>`;
      rightOffStyled = `<span style="color:${blueColor};font-weight:700">${format(
        s.offB
      )}</span>`;
    } else {
      const isRedWin = s.winner === "RED";
      const winColor = isRedWin ? redColor : blueColor;
      // Hiển thị "WINNER thắng"
      resultText = `<span style="color:${winColor};font-weight:700">${s.winner}</span> thắng`;

      // Khi thắng: hiện điểm của đội thắng ở bên trái (đầu), đội thua bên phải
      if (isRedWin) {
        leftScoreStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.scoreA
        )}</span>`;
        rightScoreStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.scoreB
        )}</span>`;
        leftOffStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.offA
        )}</span>`;
        rightOffStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.offB
        )}</span>`;
      } else {
        // BLUE thắng => hiện BLUE trước: blueScore - redScore
        leftScoreStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.scoreB
        )}</span>`;
        rightScoreStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.scoreA
        )}</span>`;
        leftOffStyled = `<span style="color:${blueColor};font-weight:700">${format(
          s.offB
        )}</span>`;
        rightOffStyled = `<span style="color:${redColor};font-weight:700">${format(
          s.offA
        )}</span>`;
      }
    }

    const colMatch = `<div class="col-match">${labelMatch}</div>`;
    const colResult = `<div class="col-result">${resultText}</div>`;
    const colScore = `<div class="col-score">${leftScoreStyled}&nbsp;-&nbsp;${rightScoreStyled}</div>`;
    const colOffside = `<div class="col-offside">(Offside: ${leftOffStyled}&nbsp;-&nbsp;${rightOffStyled})</div>`;

    row.innerHTML = colMatch + colResult + colScore + colOffside;
    resultContent.appendChild(row);
  }

  resultBox.innerHTML = "";
  if (anySaved) {
    resultBox.appendChild(resultContent);
  } else {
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

    // Reset toàn bộ (mới thêm)
    case "x":
      resetAll();
      break;
  }
});

// Khởi động
render();
updateResultBox();
