const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const multer = require("multer");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");

const imagesDir = path.join(__dirname, "..", "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, imagesDir),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname || "");
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});
const upload = multer({ storage });

// GET /photosOfUser/:id
// Returns photos with _id, user_id, comments, file_name, date_time
// Each comment has: comment, date_time, _id, user {_id, first_name, last_name}
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Mã người dùng không hợp lệ" });
    }

    // Verify user exists
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(400).json({ error: "Không tìm thấy người dùng" });
    }

    const photos = await Photo.find(
      { user_id: req.params.id },
      "_id user_id comments file_name date_time"
    );

    const commentUserIds = [];
    for (const photo of photos) {
      for (const c of photo.comments || []) {
        if (c.user_id) {
          commentUserIds.push(String(c.user_id));
        }
      }
    }
    const uniqueCommentUserIds = [...new Set(commentUserIds)];
    const commentUsers = await User.find(
      { _id: { $in: uniqueCommentUserIds } },
      "_id first_name last_name"
    );
    const commentUserMap = new Map(commentUsers.map((u) => [String(u._id), u]));

    // Build response: populate comment user info with only _id, first_name, last_name.
    const result = await Promise.all(
      photos.map(async (photo) => {
        const photoObj = {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments: (photo.comments || []).map((c) => ({
            comment: c.comment,
            date_time: c.date_time,
            _id: c._id,
            user: commentUserMap.get(String(c.user_id)) || null,
          })),
        };
        return photoObj;
      })
    );

    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /commentsOfPhoto/:photo_id - add a comment by currently logged in user
router.post("/commentsOfPhoto/:photo_id", async (req, res) => {
  try {
    const { photo_id } = req.params;
    const commentText = (req.body.comment || "").trim();

    if (!mongoose.Types.ObjectId.isValid(photo_id)) {
      return res.status(400).json({ error: "Mã ảnh không hợp lệ" });
    }
    if (!commentText) {
      return res.status(400).json({ error: "Bình luận không được để trống" });
    }

    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(400).json({ error: "Không tìm thấy ảnh" });
    }

    photo.comments.push({
      comment: commentText,
      user_id: req.session.user._id,
      date_time: new Date(),
    });
    await photo.save();

    res.status(200).json({ message: "Thêm bình luận thành công" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /photos/new - upload a photo for currently logged in user
router.post("/photos/new", upload.single("photo"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Chưa chọn tệp ảnh để tải lên" });
    }

    const created = await Photo.create({
      file_name: req.file.filename,
      date_time: new Date(),
      user_id: req.session.user._id,
      comments: [],
    });

    res.status(200).json({
      _id: created._id,
      file_name: created.file_name,
      user_id: created.user_id,
      date_time: created.date_time,
      comments: [],
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
