// Dữ liệu 3 trận (xóa teamLeft/right vì giờ là global)
const matches = {
  1: { scoreA: 0, scoreB: 0, offA: 0, offB: 0, time: 180, saved: null },
  2: { scoreA: 0, scoreB: 0, offA: 0, offB: 0, time: 180, saved: null },
  3: { scoreA: 0, scoreB: 0, offA: 0, offB: 0, time: 180, saved: null },
};

let current = 1;
let timerInterval = null;
let teamLeft = null; // Global: Đội trái
let teamRight = null; // Global: Đội phải
let teamSelectionStep = 0; // Global: Step chọn đội (0: chưa, 1: có left, 2: có cả)

const timerEl = document.getElementById("timer");
const scoreA = document.getElementById("scoreA");
const scoreB = document.getElementById("scoreB");
const offA = document.getElementById("offA");
const offB = document.getElementById("offB");
const resultBox = document.getElementById("resultBox");
const teamLeftEl = document.getElementById("teamLeft");
const teamRightEl = document.getElementById("teamRight");

// KHAI BÁO BIẾN CHO HỘP THÔNG BÁO TÙY CHỈNH
const customAlert = document.getElementById("customAlert");
const alertMessage = document.getElementById("alertMessage");

// ĐÃ SỬA: Điều kiện format phải là n < 10
const format = (n) => (n < 10 ? "0" + n : String(n));

// HÀM HIỂN THỊ HỘP THÔNG BÁO TÙY CHỈNH
function showAlert(message) {
  alertMessage.textContent = message;
  customAlert.style.display = "flex";

  // Đảm bảo hộp thoại nhận focus để phím Enter/Space hoạt động
  const alertButton = document.querySelector(".custom-alert-button");
  if (alertButton) {
    alertButton.focus();
  }
}

// HÀM ẨN HỘP THÔNG BÁO TÙY CHỈNH (được gọi bởi nút OK)
function hideAlert() {
  customAlert.style.display = "none";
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

// Cập nhật hiển thị tên đội (dùng global vars)
function updateTeamDisplay() {
  if (teamLeft) {
    teamLeftEl.textContent = "Đội " + teamLeft;
    teamLeftEl.classList.add("visible");
  } else {
    teamLeftEl.textContent = "";
    teamLeftEl.classList.remove("visible");
  }
  if (teamRight) {
    teamRightEl.textContent = "Đội " + teamRight;
    teamRightEl.classList.add("visible");
  } else {
    teamRightEl.textContent = "";
    teamRightEl.classList.remove("visible");
  }
}

function switchMatch(id) {
  pause();
  current = id;
  document
    .querySelectorAll(".match-btn")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById("m" + id).classList.add("active");
  render();
  updateTeamDisplay(); // Luôn hiển thị đội global khi chuyển trận
}

function start() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (matches[current].time > 0) {
      matches[current].time--;
      render();
    } else {
      pause();
      // ĐÃ THAY THẾ alert() BẰNG showAlert() tùy chỉnh
      showAlert("HẾT GIỜ TRẬN " + current + "!");
    }
  }, 1000); // ĐÃ SỬA: Chạy mỗi 1000ms (1 giây)
}

function pause() {
  clearInterval(timerInterval);
  timerInterval = null;
}

// RESET TRẬN – KHÔNG CHẠM ĐẾN TÊN ĐỘI (global)
function resetMatch() {
  const m = matches[current];
  m.scoreA = m.scoreB = m.offA = m.offB = 0;
  m.time = 180;
  m.saved = null;
  const btn = document.getElementById("m" + current);
  btn.classList.remove("red-win", "blue-win");
  pause();
  render();
  updateResultBox();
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
  teamLeft = null; // Reset đội global
  teamRight = null;
  teamSelectionStep = 0;
  pause();
  switchMatch(1);
  updateTeamDisplay(); // Ẩn đội
  updateResultBox();
}

function save() {
  const m = matches[current];
  const finalA = m.scoreA + m.offB;
  const finalB = m.scoreB + m.offA;
  let winner = "HÒA";
  if (finalA > finalB) winner = "RED";
  if (finalB > finalA) winner = "BLUE";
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
    let resultText;
    let mainColor, secondColor; // Màu cho đội thắng và đội thua
    let mainScore, secondScore; // Điểm thật (thắng/thua)
    let mainOff, secondOff; // Điểm việt vị (thắng/thua)

    if (s.winner === "HÒA") {
      resultText = `<strong style="color:#333;">HÒA</strong>`;
      mainScore = s.scoreA;
      secondScore = s.scoreB;
      mainOff = s.offA;
      secondOff = s.offB;
      mainColor = redColor; // Nếu hòa, mặc định hiển thị RED trước
      secondColor = blueColor;
    } else {
      const isRedWin = s.winner === "RED";
      const winColor = isRedWin ? redColor : blueColor;
      const loseColor = isRedWin ? blueColor : redColor;

      resultText = `<span style="color:${winColor};font-weight:700">${s.winner}</span> thắng`;

      if (isRedWin) {
        // Red (A) thắng: Hiển thị (A - B)
        mainScore = s.scoreA;
        secondScore = s.scoreB;
        mainOff = s.offA;
        secondOff = s.offB;
        mainColor = redColor;
        secondColor = blueColor;
      } else {
        // Blue (B) thắng: Hiển thị (B - A)
        mainScore = s.scoreB;
        secondScore = s.scoreA;
        mainOff = s.offB; // <--- Lấy việt vị của đội thắng (B)
        secondOff = s.offA; // <--- Lấy việt vị của đội thua (A)
        mainColor = blueColor; // Màu đội thắng
        secondColor = redColor; // Màu đội thua
      }
    }

    // Hiển thị điểm thật (luôn hiển thị [Thắng] - [Thua])
    const leftScoreStyled = `<span style="color:${mainColor};font-weight:700">${format(
      mainScore
    )}</span>`;
    const rightScoreStyled = `<span style="color:${secondColor};font-weight:700">${format(
      secondScore
    )}</span>`;

    // Hiển thị việt vị (luôn hiển thị [Việt vị Thắng] - [Việt vị Thua])
    const leftOffStyled = `<span style="color:${mainColor};font-weight:700">${format(
      mainOff
    )}</span>`;
    const rightOffStyled = `<span style="color:${secondColor};font-weight:700">${format(
      secondOff
    )}</span>`;

    row.innerHTML = `
      <div class="col-match">Trận ${i}:</div>
      <div class="col-result">${resultText}</div>
      <div class="col-score">${leftScoreStyled} - ${rightScoreStyled}</div>
      <div class="col-offside">(Offside: ${leftOffStyled} - ${rightOffStyled})</div>
    `;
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

// Thêm sự kiện lắng nghe phím khi hộp thông báo đang hiển thị
document.addEventListener("keyup", (e) => {
  const isAlertVisible = customAlert.style.display === "flex";
  const key = e.key.toLowerCase();

  // Nếu hộp thông báo đang mở VÀ phím là Enter hoặc Escape, đóng hộp thông báo.
  if (isAlertVisible) {
    // Đã đảm bảo nút OK có focus trong showAlert(), nên Enter sẽ kích hoạt nút đó.
    // Tuy nhiên, chúng ta thêm sự kiện này để xử lý phím Enter/Escape nếu nút OK mất focus
    if (e.key === "Enter" || e.key === "Escape") {
      hideAlert();
      // Ngăn chặn sự kiện này lọt xuống logic phím tắt bên dưới
      e.preventDefault();
      return;
    }
    // Khi thông báo mở, tất cả các phím tắt khác bị vô hiệu hóa
    e.preventDefault();
    return;
  }

  // Logic cho các phím tắt khi thông báo không hiển thị
  const m = matches[current];
  const numberKey = parseInt(e.key);

  // Ngăn chặn hành vi mặc định của trình duyệt cho các phím chức năng
  e.preventDefault();

  // Logic chọn đội (1-8)
  if (!isNaN(numberKey) && numberKey >= 1 && numberKey <= 8) {
    const teamNum = numberKey;
    if (teamSelectionStep === 0) {
      // Bấm lần 1 -> Đội trái
      teamLeft = teamNum;
      teamRight = null;
      teamSelectionStep = 1;
      updateTeamDisplay();
    } else if (teamSelectionStep === 1) {
      // Bấm lần 2 -> Đội phải
      if (teamNum === teamLeft) {
        showAlert("Đội này đã được chọn bên trái!");
        return;
      }
      teamRight = teamNum;
      teamSelectionStep = 2;
      updateTeamDisplay();
    } else {
      // Bấm lần 3 trở đi -> Reset và chọn lại Đội trái (overwrite)
      teamLeft = teamNum;
      teamRight = null;
      teamSelectionStep = 1;
      updateTeamDisplay();
    }
    return;
  }

  // Logic các phím tắt chức năng
  switch (key) {
    // RED Team (Trái)
    case "q": // Q -> Tăng 1 điểm thật
      m.scoreA++;
      render();
      break;
    case "w": // W -> Tăng 1 điểm việt vị
      m.offA++;
      render();
      break;
    case "e": // E -> Giảm 1 điểm thật
      if (m.scoreA > 0) m.scoreA--;
      render();
      break;
    case "r": // R -> Giảm 1 điểm việt vị
      if (m.offA > 0) m.offA--;
      render();
      break;

    // BLUE Team (Phải)
    case "p": // P -> Tăng 1 điểm thật
      m.scoreB++;
      render();
      break;
    case "o": // O -> Tăng 1 điểm việt vị
      m.offB++;
      render();
      break;
    case "i": // I -> Giảm 1 điểm thật
      if (m.scoreB > 0) m.scoreB--;
      render();
      break;
    case "u": // U -> Giảm 1 điểm việt vị
      if (m.offB > 0) m.offB--;
      render();
      break;

    // Thời gian & Điều khiển
    case "b": // B (begin) -> Bắt đầu chạy thời gian
      start();
      break;
    case "s": // S (stop) -> Dừng / Tiếp tục (Toggle)
      if (timerInterval) {
        pause();
      } else {
        start();
      }
      break;
    case "a": // A (again) -> Reset trận
      resetMatch();
      break;
    case "l": // L -> Lưu kết quả
      save();
      break;

    // Chuyển trận
    case "g": // G -> Chuyển sang trận đấu mới (1 -> 2 -> 3 -> 1)
      switchMatch(current === 3 ? 1 : current + 1);
      break;
    case "h": // H -> Chuyển sang trận đấu mới (3 -> 2 -> 1 -> 3)
      switchMatch(current === 1 ? 3 : current - 1);
      break;
    case "x": // X -> Reset toàn bộ tất cả
      resetAll();
      break;
  }
});

render();
updateResultBox();
updateTeamDisplay(); // Ban đầu ẩn đội
