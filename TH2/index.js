const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const session = require("express-session");
const fs = require("fs");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const PostRouter = require("./routes/PostRouter");
const User = require("./db/userModel");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "photo-sharing-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true },
  })
);

const imagesDir = path.join(__dirname, "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}
app.use("/images", express.static(imagesDir));

const legacyImagesDir = path.join(__dirname, "..", "TH1", "public", "images");
if (fs.existsSync(legacyImagesDir)) {
  app.use("/images", express.static(legacyImagesDir));
}

// Connect to MongoDB
dbConnect();

// Auth endpoints
app.post("/admin/login", async (req, res) => {
  try {
    const { login_name, password } = req.body;
    if (!login_name || !password) {
      return res.status(400).json({ error: "Cần nhập tên đăng nhập và mật khẩu" });
    }

    const user = await User.findOne({ login_name }).lean();
    if (!user || user.password !== password) {
      return res.status(400).json({ error: "Tên đăng nhập hoặc mật khẩu không đúng" });
    }

    req.session.user = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    return res.status(200).json(req.session.user);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post("/admin/logout", (req, res) => {
  if (!req.session.user) {
    return res.status(400).json({ error: "Hiện tại chưa có người dùng đăng nhập" });
  }

  req.session.destroy((err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.clearCookie("connect.sid");
    return res.status(200).json({ message: "Đăng xuất thành công" });
  });
});

app.get("/admin/current", (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: "Chưa đăng nhập" });
  }
  return res.status(200).json(req.session.user);
});

// Require authentication for all remaining APIs except registration.
app.use((req, res, next) => {
  if (req.method === "POST" && req.path === "/user") {
    return next();
  }
  if (!req.session.user) {
    return res.status(401).json({ error: "Chưa đăng nhập" });
  }
  return next();
});

// Routes
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/", PhotoRouter);
app.use("/posts", PostRouter);

// GET /test/info
const SchemaInfo = require("./db/schemaInfo");
app.get("/test/info", async (req, res) => {
  try {
    const info = await SchemaInfo.findOne({});
    if (!info) {
      return res.status(404).json({ error: "Không tìm thấy thông tin schema" });
    }
    res.json(info);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
