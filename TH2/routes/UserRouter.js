const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const User = require("../db/userModel");

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

// GET /user/list - Only return _id, first_name, last_name
router.get("/list", async (req, res) => {
  try {
    const users = await User.find({}, "_id first_name last_name");
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /user/:id - Return _id, first_name, last_name, location, description, occupation
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Mã người dùng không hợp lệ" });
    }
    const user = await User.findById(
      req.params.id,
      "_id first_name last_name location description occupation login_name"
    );
    if (!user) {
      return res.status(400).json({ error: "Không tìm thấy người dùng" });
    }
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /user - register a new user
router.post("/", async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location = "",
      description = "",
      occupation = "",
    } = req.body;

    if (!isNonEmptyString(login_name)) {
      return res.status(400).send("Tên đăng nhập bắt buộc phải nhập");
    }
    if (!isNonEmptyString(password)) {
      return res.status(400).send("Mật khẩu bắt buộc phải nhập");
    }
    if (!isNonEmptyString(first_name)) {
      return res.status(400).send("Tên bắt buộc phải nhập");
    }
    if (!isNonEmptyString(last_name)) {
      return res.status(400).send("Họ bắt buộc phải nhập");
    }

    const existing = await User.findOne({ login_name: login_name.trim() });
    if (existing) {
      return res.status(400).send("Tên đăng nhập đã tồn tại");
    }

    const created = await User.create({
      login_name: login_name.trim(),
      password,
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      location,
      description,
      occupation,
    });

    res.status(200).json({
      _id: created._id,
      login_name: created.login_name,
      first_name: created.first_name,
      last_name: created.last_name,
    });
  } catch (err) {
    res.status(400).send(err.message);
  }
});

module.exports = router;
