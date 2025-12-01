require("dotenv").config();
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// read connection string from env
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/contactsdb";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

app.use(cors());
app.use(express.json());

// Serve your static files (index.html, script.js, style.css)
app.use(express.static(path.join(__dirname)));

const contactSchema = new mongoose.Schema({
  name: String,
  email: String,
  imageurl: String,
  contactnumber: String,
});


const Contact = mongoose.model("Contact", contactSchema);

// Example API routes
app.get("/api/contacts", async (req, res) => {
  const contacts = await Contact.find().lean();
  res.json(contacts);
});

app.post("/api/contacts", async (req, res) => {
  const contact = await Contact.create(req.body);
  res.status(201).json(contact);
});

app.delete("/api/contacts/:id", async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Failed to delete contact" });
  }
});


// fallback to index.html for root
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
