// Fake Xender – Demo App Logic

const FAKE_DEVICES = [
  { name: "Sarah's iPhone", initial: "S", color: "#E91E63", distance: "2m away" },
  { name: "Pixel 7 Pro", initial: "P", color: "#2979FF", distance: "5m away" },
  { name: "Sam's Tablet", initial: "T", color: "#FF6D00", distance: "8m away" },
];

const FAKE_SENDERS = [
  { name: "Alex's Galaxy", initial: "A", files: 4, size: "18.3 MB" },
  { name: "Mike's Phone", initial: "M", files: 2, size: "5.7 MB" },
  { name: "Lisa's iPad", initial: "L", files: 7, size: "42.1 MB" },
];

const CATEGORY_FILES = {
  photos: [
    { name: "vacation_2024.jpg", size: 2.4 },
    { name: "sunset_beach.png", size: 1.8 },
    { name: "family_photo.jpg", size: 3.1 },
  ],
  videos: [
    { name: "birthday_clip.mp4", size: 45.2 },
    { name: "tutorial_recording.mp4", size: 12.8 },
  ],
  music: [
    { name: "summer_vibes.mp3", size: 4.5 },
    { name: "chill_beats.mp3", size: 3.9 },
    { name: "road_trip.mp3", size: 5.1 },
  ],
  apps: [
    { name: "PhotoEditor.apk", size: 28.6 },
    { name: "GameLauncher.apk", size: 15.3 },
  ],
  files: [
    { name: "project_report.pdf", size: 1.2 },
    { name: "notes.docx", size: 0.4 },
    { name: "budget_2024.xlsx", size: 0.8 },
  ],
  contacts: [
    { name: "contacts_backup.vcf", size: 0.05 },
  ],
};

// State
let selectedFiles = [];
let transferHistory = [];
let deviceName = "My Phone";
let currentSendStep = "files";
let receiveTimeout = null;

// DOM refs
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ─── Init ───────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    $("#splash").classList.add("hidden");
    $("#app").classList.add("active");
  }, 2200);

  bindNavigation();
  bindSendFlow();
  bindReceiveFlow();
  bindCategories();
  bindSettings();
  bindFilePicker();
  loadHistory();
});

// ─── Navigation ─────────────────────────────────────
function bindNavigation() {
  $$(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const page = btn.dataset.page;
      navigateTo(page);
    });
  });

  $("#sendBtn").addEventListener("click", () => {
    resetSendFlow();
    showPage("send");
    hideBottomNav();
  });

  $("#receiveBtn").addEventListener("click", () => {
    resetReceiveFlow();
    showPage("receive");
    hideBottomNav();
    startReceiveSimulation();
  });

  $("#settingsBtn").addEventListener("click", () => navigateTo("settings"));

  $$("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if ($("#page-send").classList.contains("active")) {
        if (currentSendStep === "devices") {
          showSendStep("files");
        } else if (currentSendStep === "transfer") {
          return;
        } else {
          goHome();
        }
      } else if ($("#page-receive").classList.contains("active")) {
        clearReceiveTimeout();
        goHome();
      }
    });
  });
}

function navigateTo(page) {
  showPage(page);
  $$(".nav-item").forEach((n) => n.classList.toggle("active", n.dataset.page === page));
  showBottomNav();
}

function showPage(name) {
  $$(".page").forEach((p) => p.classList.remove("active"));
  $(`#page-${name}`).classList.add("active");
}

function goHome() {
  navigateTo("home");
  resetSendFlow();
  clearReceiveTimeout();
}

function hideBottomNav() {
  $(".bottom-nav").style.display = "none";
}

function showBottomNav() {
  $(".bottom-nav").style.display = "flex";
}

// ─── Send Flow ──────────────────────────────────────
function bindSendFlow() {
  $("#findDevicesBtn").addEventListener("click", () => {
    showSendStep("devices");
    simulateDeviceScan();
  });

  $("#transferDoneBtn").addEventListener("click", () => goHome());
}

function resetSendFlow() {
  selectedFiles = [];
  renderSelectedFiles();
  showSendStep("files");
  $("#transferDoneBtn").classList.add("hidden");
  $("#progressFill").style.width = "0%";
}

function showSendStep(step) {
  currentSendStep = step;
  $$(".send-step").forEach((s) => s.classList.remove("active"));
  $(`#send-step-${step}`).classList.add("active");
}

function simulateDeviceScan() {
  const list = $("#deviceList");
  list.innerHTML = "";

  FAKE_DEVICES.forEach((device, i) => {
    setTimeout(() => {
      const card = document.createElement("button");
      card.className = "device-card";
      card.innerHTML = `
        <div class="device-avatar" style="background:${device.color}">${device.initial}</div>
        <div class="device-info">
          <h4>${device.name}</h4>
          <p>${device.distance}</p>
        </div>
        <div class="device-signal">
          <div class="signal-bar"></div>
          <div class="signal-bar"></div>
          <div class="signal-bar"></div>
          <div class="signal-bar"></div>
        </div>
      `;
      card.addEventListener("click", () => startTransfer(device));
      list.appendChild(card);
    }, 800 + i * 600);
  });
}

function startTransfer(device) {
  showSendStep("transfer");
  $("#transferToName").textContent = device.name;
  $("#transferToAvatar").textContent = device.initial;
  $("#transferToAvatar").style.background = device.color;
  $("#transferFromName").textContent = deviceName;

  const totalSize = selectedFiles.reduce((sum, f) => sum + f.size, 0);
  let progress = 0;
  let fileIndex = 0;

  const interval = setInterval(() => {
    const increment = Math.random() * 8 + 3;
    progress = Math.min(progress + increment, 100);

    const speed = (Math.random() * 15 + 5).toFixed(1);
    $("#progressFill").style.width = progress + "%";
    $("#progressPercent").textContent = Math.round(progress) + "%";
    $("#progressSpeed").textContent = speed + " MB/s";

    const currentFile = selectedFiles[fileIndex];
    if (currentFile) {
      $("#progressFile").textContent = currentFile.name;
      if (progress > ((fileIndex + 1) / selectedFiles.length) * 100) {
        fileIndex++;
      }
    }

    if (progress >= 100) {
      clearInterval(interval);
      $("#progressFile").textContent = "Transfer complete!";
      $("#transferDoneBtn").classList.remove("hidden");

      addToHistory({
        type: "send",
        device: device.name,
        files: selectedFiles.length,
        size: formatSize(totalSize),
        time: new Date(),
      });

      showToast(`Sent ${selectedFiles.length} file(s) to ${device.name}`);
    }
  }, 200);
}

// ─── Receive Flow ───────────────────────────────────
function bindReceiveFlow() {
  $("#acceptBtn").addEventListener("click", () => {
    clearReceiveTimeout();
    startReceiveTransfer();
  });

  $("#rejectBtn").addEventListener("click", () => {
    clearReceiveTimeout();
    showToast("Transfer rejected");
    goHome();
  });

  $("#recvDoneBtn").addEventListener("click", () => goHome());
}

function resetReceiveFlow() {
  $$(".receive-state").forEach((s) => s.classList.remove("active"));
  $("#receive-waiting").classList.add("active");
  $("#recvDoneBtn").classList.add("hidden");
  $("#recvProgressFill").style.width = "0%";
  $("#receiveDeviceName").textContent = deviceName;
}

function startReceiveSimulation() {
  receiveTimeout = setTimeout(() => {
    const sender = FAKE_SENDERS[Math.floor(Math.random() * FAKE_SENDERS.length)];
    showIncomingRequest(sender);
  }, 3000 + Math.random() * 4000);
}

function showIncomingRequest(sender) {
  $$(".receive-state").forEach((s) => s.classList.remove("active"));
  $("#receive-incoming").classList.add("active");
  $("#incomingName").textContent = sender.name;
  $("#incomingAvatar").textContent = sender.initial;
  $("#incomingCount").textContent = sender.files;
  $("#incomingSize").textContent = sender.size;
}

function startReceiveTransfer() {
  $$(".receive-state").forEach((s) => s.classList.remove("active"));
  $("#receive-transfer").classList.add("active");

  const senderName = $("#incomingName").textContent;
  const fileCount = parseInt($("#incomingCount").textContent);
  const sizeStr = $("#incomingSize").textContent;

  $("#recvFromName").textContent = senderName;
  $("#recvFromAvatar").textContent = senderName[0];
  $("#recvToName").textContent = deviceName;

  let progress = 0;
  const fakeFiles = ["document.pdf", "photo.jpg", "video.mp4", "music.mp3", "app.apk"];

  const interval = setInterval(() => {
    const increment = Math.random() * 7 + 4;
    progress = Math.min(progress + increment, 100);

    const speed = (Math.random() * 12 + 3).toFixed(1);
    $("#recvProgressFill").style.width = progress + "%";
    $("#recvProgressPercent").textContent = Math.round(progress) + "%";
    $("#recvProgressSpeed").textContent = speed + " MB/s";
    $("#recvProgressFile").textContent = fakeFiles[Math.floor(progress / 25)] || "Receiving...";

    if (progress >= 100) {
      clearInterval(interval);
      $("#recvProgressFile").textContent = "Receive complete!";
      $("#recvDoneBtn").classList.remove("hidden");

      addToHistory({
        type: "receive",
        device: senderName,
        files: fileCount,
        size: sizeStr,
        time: new Date(),
      });

      showToast(`Received ${fileCount} file(s) from ${senderName}`);
    }
  }, 200);
}

function clearReceiveTimeout() {
  if (receiveTimeout) {
    clearTimeout(receiveTimeout);
    receiveTimeout = null;
  }
}

// ─── File Picker ────────────────────────────────────
function bindFilePicker() {
  const area = $("#filePickerArea");
  const input = $("#fileInput");

  area.addEventListener("click", (e) => {
    if (!e.target.closest(".file-chip-remove")) {
      input.click();
    }
  });

  input.addEventListener("change", () => {
    Array.from(input.files).forEach((file) => {
      selectedFiles.push({
        name: file.name,
        size: file.size / (1024 * 1024),
        real: true,
      });
    });
    renderSelectedFiles();
    input.value = "";
  });

  area.addEventListener("dragover", (e) => {
    e.preventDefault();
    area.classList.add("dragover");
  });

  area.addEventListener("dragleave", () => area.classList.remove("dragover"));

  area.addEventListener("drop", (e) => {
    e.preventDefault();
    area.classList.remove("dragover");
    Array.from(e.dataTransfer.files).forEach((file) => {
      selectedFiles.push({
        name: file.name,
        size: file.size / (1024 * 1024),
        real: true,
      });
    });
    renderSelectedFiles();
  });
}

function renderSelectedFiles() {
  const container = $("#selectedFiles");
  const placeholder = $("#pickerPlaceholder");
  const btn = $("#findDevicesBtn");

  if (selectedFiles.length === 0) {
    container.innerHTML = "";
    placeholder.style.display = "flex";
    btn.disabled = true;
    return;
  }

  placeholder.style.display = "none";
  btn.disabled = false;

  container.innerHTML = selectedFiles
    .map(
      (f, i) => `
    <div class="file-chip">
      <div class="file-chip-icon">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6z"/></svg>
      </div>
      <div class="file-chip-info">
        <p>${f.name}</p>
        <span>${formatSize(f.size)}</span>
      </div>
      <button class="file-chip-remove" data-index="${i}">&times;</button>
    </div>
  `
    )
    .join("");

  container.querySelectorAll(".file-chip-remove").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      selectedFiles.splice(parseInt(btn.dataset.index), 1);
      renderSelectedFiles();
    });
  });
}

// ─── Categories ─────────────────────────────────────
function bindCategories() {
  $$(".category-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.category;
      const files = CATEGORY_FILES[cat];
      if (!files) return;

      selectedFiles = files.map((f) => ({ ...f, real: false }));
      resetSendFlow();
      renderSelectedFiles();
      showPage("send");
      hideBottomNav();
      showToast(`Added ${files.length} ${cat} file(s)`);
    });
  });
}

// ─── Settings ───────────────────────────────────────
function bindSettings() {
  $("#deviceNameInput").addEventListener("change", (e) => {
    deviceName = e.target.value.trim() || "My Phone";
    $("#myDeviceName").textContent = deviceName;
    $("#receiveDeviceName").textContent = deviceName;
    showToast("Device name updated");
  });
}

// ─── History ────────────────────────────────────────
function addToHistory(entry) {
  transferHistory.unshift(entry);
  if (transferHistory.length > 20) transferHistory.pop();
  saveHistory();
  renderHistory();
  renderRecent();
}

function saveHistory() {
  try {
    localStorage.setItem("xender_history", JSON.stringify(transferHistory));
  } catch (_) {}
}

function loadHistory() {
  try {
    const data = localStorage.getItem("xender_history");
    if (data) transferHistory = JSON.parse(data);
  } catch (_) {}
  renderHistory();
  renderRecent();
}

function renderHistory() {
  const list = $("#historyList");
  if (transferHistory.length === 0) {
    list.innerHTML = '<p class="empty-state">No transfer history</p>';
    return;
  }
  list.innerHTML = transferHistory.map(renderTransferItem).join("");
}

function renderRecent() {
  const list = $("#recentList");
  const recent = transferHistory.slice(0, 3);
  if (recent.length === 0) {
    list.innerHTML = '<p class="empty-state">No recent transfers yet</p>';
    return;
  }
  list.innerHTML = recent.map(renderTransferItem).join("");
}

function renderTransferItem(entry) {
  const isSend = entry.type === "send";
  const icon = isSend
    ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7z"/></svg>';

  return `
    <div class="transfer-item">
      <div class="transfer-item-icon ${entry.type}">${icon}</div>
      <div class="transfer-item-info">
        <h4>${isSend ? "Sent to" : "Received from"} ${entry.device}</h4>
        <p>${entry.files} file(s) · ${entry.size} · ${formatTime(entry.time)}</p>
      </div>
      <span class="transfer-item-status done">Done</span>
    </div>
  `;
}

// ─── Utilities ──────────────────────────────────────
function formatSize(mb) {
  if (mb < 0.01) return (mb * 1024).toFixed(0) + " KB";
  if (mb < 1) return (mb * 1024).toFixed(0) + " KB";
  return mb.toFixed(1) + " MB";
}

function formatTime(date) {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return Math.floor(diff / 60000) + "m ago";
  if (diff < 86400000) return Math.floor(diff / 3600000) + "h ago";
  return d.toLocaleDateString();
}

function showToast(msg) {
  const toast = $("#toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}
