// ================= ELEMENT =================
const gallery = document.getElementById('gallery');

const preview = document.getElementById('preview');
const previewImg = document.getElementById('previewImg');
const closeBtn = document.getElementById('closeBtn');

const sawerBtn = document.getElementById('sawerBtn');
const sawerModal = document.getElementById('sawerModal');
const closeSawer = document.getElementById('closeSawer');

// ================= LOAD FOTO =================
function loadPhotos() {
  fetch('/photos')
    .then(res => res.json())
    .then(data => {
      gallery.innerHTML = ""; // reset biar tidak double

      data.forEach(item => {
        const img = document.createElement('img');

        img.src = '/uploads/' + item.filename;
        img.alt = "Foto";
        img.loading = "lazy";

        // klik foto → preview
        img.onclick = () => {
          preview.style.display = "flex";
          previewImg.src = img.src;
        };

        gallery.appendChild(img);
      });
    })
    .catch(err => console.log("❌ Error load photos:", err));
}

// ================= PREVIEW =================

// tombol X
closeBtn.onclick = () => {
  preview.style.display = "none";
};

// klik luar
preview.onclick = (e) => {
  if (e.target === preview) {
    preview.style.display = "none";
  }
};

// ================= SAWER =================

// buka modal
sawerBtn.onclick = () => {
  sawerModal.style.display = "flex";
};

// tombol X sawer
closeSawer.onclick = () => {
  sawerModal.style.display = "none";
};

// klik luar sawer
sawerModal.onclick = (e) => {
  if (e.target === sawerModal) {
    sawerModal.style.display = "none";
  }
};

// ================= AUTO REFRESH (OPSIONAL) =================
setInterval(loadPhotos, 5000); // refresh tiap 5 detik

// ================= INIT =================
loadPhotos();