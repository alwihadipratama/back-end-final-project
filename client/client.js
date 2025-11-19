// client.js - four methods demonstrating different async patterns using axios
const axios = require('axios');
const API = 'http://localhost:3000';

// =====================================================
// Tugas 10 : Dapatkan semua buku – Menggunakan Callback async
// =====================================================
async function getAllBooksCallback(callback) {
  try {
    const res = await axios.get(`${API}/books`);
    callback(null, res.data);
  } catch (err) {
    callback(err);
  }
}

// =====================================================
// Tugas 11 : Pencarian berdasarkan ISBN – Menggunakan Promises
// =====================================================
function getBookByISBNPromise(isbn) {
  return axios
    .get(`${API}/books/isbn/${isbn}`)
    .then((res) => res.data)
    .catch((err) => {
      throw err.response ? err.response.data : err;
    });
}

// =====================================================
// Tugas 12 : Pencarian Berdasarkan Penulis (async/await)
// =====================================================
async function getBooksByAuthor(author) {
  const res = await axios.get(
    `${API}/books/author/${encodeURIComponent(author)}`
  );
  return res.data;
}

// =====================================================
// Tugas 13 : Pencarian Berdasarkan Judul (async/await)
// =====================================================
async function getBooksByTitle(title) {
  const res = await axios.get(
    `${API}/books/title/${encodeURIComponent(title)}`
  );
  return res.data;
}

// =====================================================
// Export functions (optional jika dipakai module lain)
// =====================================================
module.exports = {
  getAllBooksCallback,
  getBookByISBNPromise,
  getBooksByAuthor,
  getBooksByTitle,
};

// =====================================================
// PEMANGGILAN OTOMATIS TUGAS 10–13
// =====================================================

console.log("=== Tugas 10: Get All Books (Callback) ===");
getAllBooksCallback((err, data) => {
  if (err) {
    console.log("Error:", err);
  } else {
    console.log(data);
  }
});

console.log("\n=== Tugas 11: Get Book by ISBN (Promise) ===");
getBookByISBNPromise("9781234567890")
  .then((data) => console.log(data))
  .catch((err) => console.log("Error:", err));

(async () => {
  console.log("\n=== Tugas 12: Get Books by Author ===");
  const byAuthor = await getBooksByAuthor("Andi Nugroho");
  console.log(byAuthor);

  console.log("\n=== Tugas 13: Get Books by Title ===");
  const byTitle = await getBooksByTitle("Node");
  console.log(byTitle);
})();
