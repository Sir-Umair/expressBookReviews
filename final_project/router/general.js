const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Helper to get all books asynchronously via Axios
async function fetchAllBooks() {
  const response = await axios.get(`${BASE_URL}/books-data`);
  return response.data;
}

// Internal data endpoint used by Axios calls so local routes stay async/HTTP-backed
public_users.get('/books-data', function (req, res) {
  return res.status(200).json(books);
});

// Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  const userExists = users.some((user) => user.username === username);
  if (userExists) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(200).json({ message: "Customer successfully registered. Now you can login" });
});

// Task 10 / 1: Get the book list available in the shop using async/await + Axios
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await fetchAllBooks();
    return res.status(200).send(JSON.stringify(allBooks, null, 4));
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books", error: err.message });
  }
});

// Task 11 / 2: Get book details based on ISBN using Promise callbacks + Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios.get(`${BASE_URL}/books-data`)
    .then((response) => {
      const book = response.data[isbn];
      if (book) {
        return res.status(200).json(book);
      }
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    })
    .catch((err) => {
      return res.status(500).json({ message: "Error retrieving book by ISBN", error: err.message });
    });
});

// Task 12 / 3: Get book details based on author using async/await + Axios
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const allBooks = await fetchAllBooks();
    const matchedBooks = Object.values(allBooks).filter(
      (book) => book.author.toLowerCase() === author.toLowerCase()
    );
    if (matchedBooks.length > 0) {
      return res.status(200).json({ booksbyauthor: matchedBooks });
    }
    return res.status(404).json({ message: `No books found for author ${author}` });
  } catch (err) {
    return res.status(500).json({ message: "Error retrieving books by author", error: err.message });
  }
});

// Task 13 / 4: Get all books based on title using Promise callbacks + Axios
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  axios.get(`${BASE_URL}/books-data`)
    .then((response) => {
      const matchedBooks = Object.values(response.data).filter(
        (book) => book.title.toLowerCase() === title.toLowerCase()
      );
      if (matchedBooks.length > 0) {
        return res.status(200).json({ booksbytitle: matchedBooks });
      }
      return res.status(404).json({ message: `No books found with title ${title}` });
    })
    .catch((err) => {
      return res.status(500).json({ message: "Error retrieving books by title", error: err.message });
    });
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }
  return res.status(200).json(books[isbn].reviews);
});

module.exports.general = public_users;