require("dotenv").config();

const express = require("express");
const basicAuth = require("basic-auth");
const db = require("./db");
const apiRoutes = require("./api");


const app = express();
app.use(express.json());
app.use("/api", apiRoutes);

const PORT = process.env.PORT || 3000;

// Basic Auth Middleware
function auth(req, res, next) {
  const user = basicAuth(req);
  if (!user || user.name !== "admin" || user.pass !== "password") {
    res.set("WWW-Authenticate", "Basic realm=Authorization Required");
    return res.status(401).send("Unauthorized");
  }
  next();
}


// GET Artists (with pagination)

app.get("/artists", auth, (req, res) => {
  const offset = parseInt(req.query.offset) || 0;
  const limit = parseInt(req.query.limit) || 10;

  const query = "SELECT * FROM artists LIMIT ? OFFSET ?";
  db.query(query, [limit, offset], (err, results) => {
    if (err) return res.status(500).send(err);
    res.json(results);
  });
});


// POST Artist

app.post("/artists", auth, (req, res) => {
  const { name, genre, albumCount, username } = req.body;

  if (!name || !genre || !albumCount || !username) {
    return res.status(400).send("Missing fields");
  }

  const query = "INSERT INTO artists (name, genre, albumCount, username) VALUES (?, ?, ?, ?)";
  db.query(query, [name, genre, albumCount, username], (err) => {
    if (err) return res.status(500).send(err);
    res.status(201).send("Artist created");
  });
});


// GET Artist by name

app.get("/artists/:name", auth, (req, res) => {
  const query = "SELECT * FROM artists WHERE name = ?";
  db.query(query, [req.params.name], (err, results) => {
    if (err) return res.status(500).send(err);
    if (results.length === 0) return res.status(404).send("Not found");
    res.json(results[0]);
  });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});