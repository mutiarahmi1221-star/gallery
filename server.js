require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const TelegramBot = require('node-telegram-bot-api');

const app = express();
const PORT = 3000;

// ===== CONFIG =====
const TOKEN = process.env.BOT_TOKEN;
const MAX_PHOTO = 100;
const CHAT_ID = 7666702524; // GANTI kalau perlu

const DATA_FILE = path.join(__dirname, 'data/photos.json');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

// ===== INIT =====
const bot = new TelegramBot(TOKEN, { polling: true });

app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static('public'));

// ===== HELPER =====
function getPhotos() {
  try {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE);
    return data.length ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function savePhotos(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function hapusFotoLama(photos) {
  if (photos.length > MAX_PHOTO) {
    const lama = photos.shift();

    const filePath = path.join(UPLOAD_DIR, lama.filename);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("🗑️ Hapus foto lama:", lama.filename);
    }
  }
}

// ===== BOT TERIMA FOTO =====
bot.on('photo', async (msg) => {
  try {
    const photos = getPhotos();

    const photo = msg.photo[msg.photo.length - 1];
    const fileLink = await bot.getFileLink(photo.file_id);

    const fileName = Date.now() + ".jpg";
    const filePath = path.join(UPLOAD_DIR, fileName);

    const response = await axios({
      url: fileLink,
      method: 'GET',
      responseType: 'stream'
    });

    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);

    writer.on('finish', () => {
      photos.push({
        filename: fileName,
        date: new Date()
      });

      hapusFotoLama(photos);
      savePhotos(photos);

      console.log("✅ Foto masuk:", fileName);
    });

    writer.on('error', (err) => {
      console.log("❌ Error simpan file:", err);
    });

  } catch (err) {
    console.log("❌ Error bot:", err.message);
  }
});

// ===== ROUTE FOTO =====
app.get('/photos', (req, res) => {
  try {
    const data = getPhotos();

    // tampilkan terbaru di atas
    const sorted = data.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(sorted);
  } catch {
    res.status(500).json([]);
  }
});

// ===== ROUTE KIRIM LOKASI =====
app.post('/send-location', async (req, res) => {
  const { lat, lon } = req.body || {};

  if (!lat || !lon) {
    return res.status(400).send("Data lokasi tidak valid");
  }

  try {
    // kirim titik
    await bot.sendLocation(CHAT_ID, lat, lon);

    // kirim link maps
    await bot.sendMessage(
      CHAT_ID,
      `📍 Lokasi:\nhttps://maps.google.com/?q=${lat},${lon}`
    );

    console.log("📍 Lokasi terkirim:", lat, lon);

    res.send("OK");
  } catch (err) {
    console.log("❌ Error kirim lokasi:", err);
    res.status(500).send("Error");
  }
});

// ===== DEBUG CHAT ID (optional) =====
bot.on('message', (msg) => {
  console.log("CHAT ID:", msg.chat.id);
});

// ===== SERVER =====
app.listen(PORT, () => {
  console.log(`🚀 Server jalan di http://localhost:${PORT}`);
});