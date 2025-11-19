// demo.js - run after server is started. Demonstrates the four methods.
const { getAllBooksCallback, getBookByISBNPromise, getBooksByAuthor, getBooksByTitle } = require('./client');
const axios = require('axios');

async function runDemo() {
  console.log('\n== Demo: getAllBooksCallback ==');
  getAllBooksCallback((err, books) => {
    if (err) return console.error('Error:', err.message || err);
    console.log('Books (callback):', books);
  });

  console.log('\n== Demo: getBookByISBNPromise ==');
  getBookByISBNPromise('9781234567890')
    .then(b => console.log('Book by ISBN (promise):', b))
    .catch(e => console.error('Error:', e));

  console.log('\n== Demo: getBooksByAuthor ==');
  try {
    const byAuthor = await getBooksByAuthor('Andi Nugroho');
    console.log('Books by author:', byAuthor);
  } catch (e) {
    console.error('Error:', e);
  }

  console.log('\n== Demo: getBooksByTitle ==');
  try {
    const byTitle = await getBooksByTitle('Express');
    console.log('Books by title:', byTitle);
  } catch (e) {
    console.error('Error:', e);
  }

  // Quick demo of user registration/login and posting a review
  console.log('\n== Demo: register/login/post review ==');
  try {
    await axios.post('http://localhost:3000/users/register', { username: 'demo', password: 'demo' });
  } catch(_) {}
  const login = await axios.post('http://localhost:3000/users/login', { username: 'demo', password: 'demo' });
  const token = login.data.token;
  const reviewRes = await axios.post('http://localhost:3000/books/isbn/9781234567890/review', { rating: 5, comment: 'Bagus!' }, { headers: { 'x-user-token': token } });
  console.log('Posted review:', reviewRes.data);
  const reviews = await axios.get('http://localhost:3000/books/isbn/9781234567890/reviews');
  console.log('Reviews for book:', reviews.data);
}

runDemo().catch(e => console.error(e));
