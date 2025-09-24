import express from "express";
import path from "path";
import bodyParser from "body-parser";
import session from "express-session";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// static assets
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// session (demo; in production use secure store)
app.use(
  session({
    secret: "digimenu-demo-secret",
    resave: false,
    saveUninitialized: true,
  })
);

// Load menu data
let menuData;
try {
  menuData = JSON.parse(
    fs.readFileSync(path.join(__dirname, "data", "menu.json"))
  );
} catch (e) {
  menuData = [
    { id: 1, name: "Masala Dosa", price: 3.5, desc: "Crispy dosa with potato masala" },
    { id: 2, name: "Paneer Butter Masala", price: 5.5, desc: "Creamy paneer curry" },
    { id: 3, name: "Veg Biryani", price: 4.75, desc: "Fragrant basmati rice with veggies" },
  ];
}

// Routes
app.get("/", (req, res) => {
  console.log("Entered index.ejs file");
  res.render("index", { user: req.session.user || null, msg: req.query.msg || null });
});

app.get("/scan", (req, res) => {
  console.log("Entered scan.ejs file");
  res.render("scan", { user: req.session.user || null });
});

app.get("/menu", (req, res) => {
  const code = req.query.code;
  if (req.session.user || code) {
    return res.render("menu", {
      user: req.session.user || null,
      code: code || null,
      menu: menuData,
    });
  }
  res.redirect("/?msg=access_denied");
});

// API Endpoints
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const mockUser = { email: "user@example.com", password: "pass123", name: "Demo User" };

  if (email === mockUser.email && password === mockUser.password) {
    req.session.user = { email: mockUser.email, name: mockUser.name };
    return res.json({ success: true, user: req.session.user });
  }
  return res.status(401).json({ success: false, message: "Invalid credentials" });
});

app.get("/api/session", (req, res) => {
  res.json({ user: req.session.user || null });
});

app.get("/api/menu", (req, res) => {
  res.json(menuData);
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

// Start server
app.listen(PORT, () => console.log(`DigiMenu demo server running at http://localhost:${PORT}`));
