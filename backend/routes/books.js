const express = require('express');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();
const dataFile = path.join(__dirname, '../data.json');

// Helper function to read data
function readData() {
  try {
    const data = fs.readFileSync(dataFile, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    return { books: [] };
  }
}

// Helper function to write data
function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8');
}

// GET all books
router.get('/', (req, res) => {
  try {
    const data = readData();
    res.json(data.books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single book
router.get('/:id', (req, res) => {
  try {
    const data = readData();
    const book = data.books.find(b => b._id === req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create book
router.post('/', (req, res) => {
  try {
    const { title, author, genre, year, description } = req.body;

    // Validation
    if (!title || !author || !genre || !year) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const data = readData();
    const newBook = {
      _id: uuidv4(),
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim(),
      year: parseInt(year),
      description: description ? description.trim() : '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.books.push(newBook);
    writeData(data);
    res.status(201).json(newBook);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update book
router.put('/:id', (req, res) => {
  try {
    const data = readData();
    const bookIndex = data.books.findIndex(b => b._id === req.params.id);
    
    if (bookIndex === -1) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const { title, author, genre, year, description } = req.body;

    // Update book
    if (title) data.books[bookIndex].title = title.trim();
    if (author) data.books[bookIndex].author = author.trim();
    if (genre) data.books[bookIndex].genre = genre.trim();
    if (year) data.books[bookIndex].year = parseInt(year);
    if (description !== undefined) data.books[bookIndex].description = description.trim();
    data.books[bookIndex].updatedAt = new Date().toISOString();

    writeData(data);
    res.json(data.books[bookIndex]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE book
router.delete('/:id', (req, res) => {
  try {
    const data = readData();
    const bookIndex = data.books.findIndex(b => b._id === req.params.id);

    if (bookIndex === -1) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const deletedBook = data.books.splice(bookIndex, 1);
    writeData(data);
    res.json({ message: 'Book deleted', book: deletedBook[0] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
