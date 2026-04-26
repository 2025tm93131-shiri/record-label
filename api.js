const express = require("express");
const router = express.Router();

const { graphqlHTTP } = require("express-graphql");
const { buildSchema } = require("graphql");

// Sample data
const books = [
  { id: 1, title: "Surrounded by Idiots", author: " Thomas Erikso " },
  { id: 2, title: "Lighter", author: "yung pueblor" },
{ id: 3, title: "Ikigai", author: "Hector Garcia" }
];


// ================= REST =================

// GET all books
router.get("/books", (req, res) => {
  res.json(books);
});

// GET book by ID
router.get("/books/:id", (req, res) => {
  const book = books.find(b => b.id == req.params.id);
  if (!book) return res.status(404).send("Not found");
  res.json(book);
});


// ================= RPC =================

// Get book
router.post("/getBook", (req, res) => {
  const { id } = req.body;
  const book = books.find(b => b.id == id);
  res.json(book);
});

// Create book
router.post("/createBook", (req, res) => {
  const newBook = req.body;
  books.push(newBook);
  res.json({ message: "Book created", book: newBook });
});


// ================= GraphQL =================

const schema = buildSchema(`
  type Book {
    id: Int
    title: String
    author: String
  }

  type Query {
    book(id: Int): Book
    books: [Book]
  }
`);

const root = {
  book: ({ id }) => books.find(b => b.id === id),
  books: () => books
};

router.use("/graphql", graphqlHTTP({
  schema: schema,
  rootValue: root,
  graphiql: true
}));


module.exports = router;