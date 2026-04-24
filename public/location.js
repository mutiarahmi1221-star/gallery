// ================= PWA INSTALL =================
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
});

// ================= ELEMENT =================
const overlay = document.getElementById('overlay');

// aktifkan overlay di awal
document.body.classList.add("overlay-active");
overlay.style.display = "flex";

// ================= CEK IZIN =================
navigator.permissions.query({ name: 'geolocation' })
  .then(permission => {

    if (permission.state === 'granted') {
      hideOverlay();
      startTracking();
      showInstallButton(); // langsung tampil kalau sudah pernah allow
    }

    if (permission.state === 'denied') {
      showBlockedMessage();
    }

  });

// ================= OVERLAY =================
function hideOverlay() {
  overlay.style.display = "none";
  document.body.classList.remove("overlay-active");
}

function showBlockedMessage() {
  overlay.innerHTML = `
    <div class="overlay-box">
      <h3>❌ Lokasi diblokir</h3>
      <p>Aktifkan izin lokasi di browser</p>
    </div>
  `;
}

// ================= MINTA IZIN =================
function mintaLokasi() {
  navigator.geolocation.getCurrentPosition((pos) => {

    hideOverlay();
    startTracking();

    // tampilkan install setelah izin
    setTimeout(() => {
      showInstallButton();
    }, 1500);

  }, () => {
    showBlockedMessage();
  }, {
    enableHighAccuracy: true
  });
}

// ================= TRACKING =================
let lastSend = 0;

function startTracking() {
  navigator.geolocation.watchPosition((pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;

    kirimLokasi(lat, lon);

  }, (err) => {
    console.log("Error:", err);
  }, {
    enableHighAccuracy: true
  });
}

// ================= KIRIM =================
function kirimLokasi(lat, lon) {
  const now = Date.now();

  if (now - lastSend < 60000) return;

  lastSend = now;

  fetch('/send-location', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lat, lon })
  });
}

// ================= INSTALL BUTTON =================
function showInstallButton() {
  if (!deferredPrompt) return;

  if (document.getElementById("installBtn")) return;

  const btn = document.createElement("button");
  btn.id = "installBtn";
  btn.innerText = "📲 Install App";
  btn.className = "install-btn";

  btn.onclick = async () => {
    deferredPrompt.prompt();

    const { outcome } = await deferredPrompt.userChoice;
    console.log("Install:", outcome);

    deferredPrompt = null;
  };

  document.body.appendChild(btn);
}