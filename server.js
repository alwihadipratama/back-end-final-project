const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const DATA_FILE = './data.json';

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Simple load/save helpers
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({books:[], users:[], reviews:[]}, null, 2));
  }
  const raw = fs.readFileSync(DATA_FILE);
  return JSON.parse(raw);
}

function saveData(d) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2));
}

// --- Public endpoints (Pengguna umum) ---
// Tugas 1 : Dapatkan daftar buku yang tersedia di toko.
app.get('/books', (req, res) => {
  const d = loadData();
  res.json(d.books);
});

// Tugas 2 : Dapatkan buku berdasarkan ISBN.
app.get('/books/isbn/:isbn', (req, res) => {
  const { isbn } = req.params;
  const d = loadData();
  const b = d.books.find(x => x.isbn === isbn);
  if (!b) return res.status(404).json({error:'Buku tidak ditemukan'});
  res.json(b);
});

// Tugas 3 : Dapatkan semua buku berdasarkan Penulis.
app.get('/books/author/:author', (req, res) => {
  const author = req.params.author.toLowerCase();
  const d = loadData();
  const books = d.books.filter(b => b.author.toLowerCase().includes(author));
  res.json(books);
});

// Tugas 4 : Dapatkan semua buku berdasarkan Judul
app.get('/books/title/:title', (req, res) => {
  const title = req.params.title.toLowerCase();
  const d = loadData();
  const books = d.books.filter(b => b.title.toLowerCase().includes(title));
  res.json(books);
});

// Tugas 5 : Mendapatkan ulasan buku.
app.get('/books/isbn/:isbn/reviews', (req, res) => {
  const { isbn } = req.params;
  const d = loadData();
  const reviews = d.reviews.filter(r => r.isbn === isbn);
  res.json(reviews);
});

// Tugas 6 : Daftarkan Pengguna Baru
app.post('/users/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({error:'username dan password diperlukan'});
  const d = loadData();
  if (d.users.find(u => u.username === username)) return res.status(400).json({error:'username sudah ada'});
  const user = { id: uuidv4(), username, password };
  d.users.push(user);
  saveData(d);
  res.json({message:'terdaftar', userId: user.id});
});

// Tugas 7 : Masuk sebagai pengguna terdaftar (very simple)
app.post('/users/login', (req, res) => {
  const { username, password } = req.body;
  const d = loadData();
  const u = d.users.find(x => x.username === username && x.password === password);
  if (!u) return res.status(401).json({error:'invalid credentials'});
  // Return a simple token (not secure): username as token
  const token = u.username;
  res.json({message:'login sukses', token});
});

// Middleware basic auth for demo: expects header x-user-token with username
function authMiddleware(req, res, next) {
  const token = req.headers['x-user-token'];
  if (!token) return res.status(401).json({error:'missing token header x-user-token'});
  const d = loadData();
  const u = d.users.find(x => x.username === token);
  if (!u) return res.status(401).json({error:'invalid token'});
  req.user = u;
  next();
}

// Pengguna Terdaftar:
// Tugas 8 : Menambahkan/Mengubah ulasan buku.
app.post('/books/isbn/:isbn/review', authMiddleware, (req, res) => {
  const { isbn } = req.params;
  const { rating, comment } = req.body;
  const d = loadData();
  const book = d.books.find(b => b.isbn === isbn);
  if (!book) return res.status(404).json({error:'Buku tidak ditemukan'});
  // If review by same user exists, update
  const existing = d.reviews.find(r => r.isbn === isbn && r.userId === req.user.id);
  if (existing) {
    existing.rating = rating;
    existing.comment = comment;
    existing.updatedAt = new Date().toISOString();
    saveData(d);
    return res.json({message:'ulasan diperbarui', review: existing});
  }
  const review = {
    id: uuidv4(),
    isbn,
    userId: req.user.id,
    username: req.user.username,
    rating,
    comment,
    createdAt: new Date().toISOString()
  };
  d.reviews.push(review);
  saveData(d);
  res.json({message:'ulasan ditambahkan', review});
});

// Tugas 9 : Hapus ulasan buku yang ditambahkan oleh pengguna tertentu
app.delete('/books/isbn/:isbn/review', authMiddleware, (req, res) => {
  const { isbn } = req.params;
  const d = loadData();
  const idx = d.reviews.findIndex(r => r.isbn === isbn && r.userId === req.user.id);
  if (idx === -1) return res.status(404).json({error:'Ulasan tidak ditemukan untuk pengguna'});
  d.reviews.splice(idx,1);
  saveData(d);
  res.json({message:'ulasan dihapus'});
});

// Seed some sample data if empty
const data = loadData();
if (data.books.length === 0) {
  data.books.push(
    { isbn: '9781234567890', title: 'Belajar Node.js', author: 'Andi Nugroho', year: 2021 },
    { isbn: '9781111111111', title: 'Express untuk Pemula', author: 'Siti Aminah', year: 2020 },
    { isbn: '9782222222222', title: 'Pemrograman Asinkron', author: 'Andi Nugroho', year: 2022 }
  );
  saveData(data);
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('Server berjalan di port', PORT);
});
