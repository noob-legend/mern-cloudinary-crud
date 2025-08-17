import express from "express";
import multer from "multer";
import path from "path";
import cloudinary from "../config/cloudinary.mjs";
import Image from "../models/Image.mjs";

const router = express.Router();

// ✅ Setup multer dengan diskStorage supaya nama file unik
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // simpan sementara di folder uploads
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // beri nama unik
  },
});

const upload = multer({ storage });

// ==================== ROUTES ====================

// Create (Upload)
router.post("/upload", upload.single("image"), async (req, res) => {
  try {
    console.log("File received:", req.file); // 👈 debug
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "crud", // simpan di folder "crud" di Cloudinary
    });

    const newImage = await Image.create({
      title: req.body.title,
      imageUrl: result.secure_url,
      publicId: result.public_id,
    });

    res.json(newImage);
  } catch (err) {
    console.error("Upload Error:", err); // 👈 biar jelas di terminal
    res.status(500).json({ error: err.message });
  }
});

// Read (Get All)
router.get("/", async (req, res) => {
  try {
    const images = await Image.find();
    res.json(images);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update (Replace Image)
router.put("/:id", upload.single("image"), async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);

    // hapus dulu di cloudinary
    await cloudinary.uploader.destroy(image.publicId);

    // upload baru
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "crud",
    });

    image.title = req.body.title;
    image.imageUrl = result.secure_url;
    image.publicId = result.public_id;
    await image.save();

    res.json(image);
  } catch (err) {
    console.error("Update Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Delete
router.delete("/:id", async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);

    // hapus dari cloudinary
    await cloudinary.uploader.destroy(image.publicId);

    // hapus dari MongoDB
    await image.deleteOne();

    res.json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
