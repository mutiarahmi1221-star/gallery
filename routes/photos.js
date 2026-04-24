const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

const DATA_FILE = path.join(__dirname, '../data/photos.json');

// ambil semua foto
router.get('/', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE));
    res.json(data.reverse()); // terbaru di atas
  } catch (err) {
    res.status(500).json({ error: 'Gagal ambil data' });
  }
});

module.exports = router;