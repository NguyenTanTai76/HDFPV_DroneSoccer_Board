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
function save() {
  const m = matches[current];

  // Tính điểm cuối theo luật DroneSoccer bạn mô tả
  const finalA = m.scoreA + m.offB; // RED + offside BLUE
  const finalB = m.scoreB + m.offA; // BLUE + offside RED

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

    let winnerText,
      scoreA_styled,
      scoreB_styled,
      offsideA_styled,
      offsideB_styled;

    // --- 1. Xác định Người Thắng & Màu Sắc ---
    if (s.winner === "HÒA") {
      winnerText = `<strong style="color:#333;">HÒA</strong>`;
      scoreA_styled = `<span style="color:#333;">${s.scoreA}</span>`;
      scoreB_styled = `<span style="color:#333;">${s.scoreB}</span>`;
      offsideA_styled = `<span style="color:${redColor};font-weight:700">${s.offA}</span>`;
      offsideB_styled = `<span style="color:${blueColor};font-weight:700">${s.offB}</span>`;
    } else {
      const isRedWin = s.winner === "RED";
      const winColor = isRedWin ? redColor : blueColor;
      const loseColor = isRedWin ? blueColor : redColor;

      winnerText = `<span style="color:${winColor};font-weight:700">${s.winner}</span> thắng`;

      if (isRedWin) {
        scoreA_styled = `<span style="color:${winColor};font-weight:700">${s.scoreA}</span>`;
        scoreB_styled = `<span style="color:${loseColor};font-weight:700">${s.scoreB}</span>`;
        offsideA_styled = `<span style="color:${redColor};font-weight:700">${s.offA}</span>`;
        offsideB_styled = `<span style="color:${blueColor};font-weight:700">${s.offB}</span>`;
      } else {
        scoreA_styled = `<span style="color:${loseColor};font-weight:700">${s.scoreA}</span>`;
        scoreB_styled = `<span style="color:${winColor};font-weight:700">${s.scoreB}</span>`;
        offsideA_styled = `<span style="color:${redColor};font-weight:700">${s.offA}</span>`;
        offsideB_styled = `<span style="color:${blueColor};font-weight:700">${s.offB}</span>`;
      }
    }

    // --- 2. Xây dựng từng cột (div) trong result-row ---
    const colMatch = `<div class="col-match">Trận ${i}:</div>`;
    const colResult = `<div class="col-result">${winnerText}</div>`;
    const colScore = `<div class="col-score">${scoreA_styled}&nbsp;-&nbsp;${scoreB_styled}</div>`;
    const colOffside = `<div class="col-offside">(Offside: ${offsideA_styled}&nbsp;-&nbsp;${offsideB_styled})</div>`;

    row.innerHTML = colMatch + colResult + colScore + colOffside;
    resultContent.appendChild(row);
  }

  // --- 3. Hiển thị kết quả ---
  resultBox.innerHTML = ""; // Xóa nội dung cũ
  if (anySaved) {
    resultBox.appendChild(resultContent); // Thêm nội dung mới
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
