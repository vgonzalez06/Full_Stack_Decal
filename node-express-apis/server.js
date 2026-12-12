require('dotenv').config();

const express = require('express');

const app = express();
const PORT = 3000;

app.use(express.json());
app.set('view engine', 'ejs');

let books = [
  { id: 1, title: 'The Great Gatsby' },
  { id: 2, title: '1984' },
];

app.get('/', (req, res) => {
  res.send('Hello World');
});

// Return all books as JSON
app.get('/books', (req, res) => {
  res.json(books);
});

// Render the books with EJS
app.get('/books/view', (req, res) => {
  res.render('books', { books });
});

// Add a new book
app.post('/books', (req, res) => {
  const title = req.body?.title;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  const nextId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;
  books.push({ id: nextId, title });
  res.status(201).json(books);
});

// Update a book's title
app.patch('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find((b) => b.id === id);
  if (!book) {
    return res.status(404).json({ error: 'book not found' });
  }

  const title = req.body?.title;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }

  book.title = title;
  res.json(book);
});

// Delete a book
app.delete('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  books = books.filter((b) => b.id !== id);
  res.json(books);
});

app.get('/secrets', (req, res) => {
  res.send(process.env.SPOTIFY_KEY);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
