Bookstore API + Client Demo
===========================

What this contains
- server.js         : Express API implementing tasks 1-9
- client.js         : Four methods using Axios demonstrating different async patterns:
    * getAllBooksCallback(callback) - async + callback (Tugas 10)
    * getBookByISBNPromise(isbn)   - returns a Promise (Tugas 11)
    * getBooksByAuthor(author)     - async/await (Tugas 12)
    * getBooksByTitle(title)       - async/await (Tugas 13)
- demo.js           : Runs the four methods and a short demo of register/login/review.
- data.json         : initial data (books + empty users/reviews)
- package.json

Quick start
1. Extract the zip.
2. In project folder, run: npm install
3. Start server: npm start
4. In another terminal run demo: npm run demo
Notes
- Authentication is simplified for demo: the login returns username as token to use in header 'x-user-token'.
- Passwords are stored in plaintext in data.json for simplicity; do NOT use this in production.
