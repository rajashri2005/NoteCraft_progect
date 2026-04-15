require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI)
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/notecraft')
  .then(() => console.log('✅ MongoDB Connected successfully'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));


const noteSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, default: 'personal', required: true },
  pinned: { type: Boolean, default: false },
  color: { type: String, default: '#c9c324' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const Note = mongoose.model('Note', noteSchema);

// GET all notes - pinned first, then by date
app.get('/api/notes', async (req, res) => {
  try {
    const notes = await Note.find().sort({ pinned: -1, createdAt: -1 });
    res.json({ success: true, data: notes });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single note
app.get('/api/notes/:id', async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ success: false, error: 'Note not found' });
    res.json({ success: true, data: note });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// POST create note
app.post('/api/notes', async (req, res) => {
  try {
    const { title, content, category, pinned, color } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, error: 'Title and content are required' });
    }
    const note = new Note({
      title: title.trim(),
      content: content.trim(),
      category: category || 'personal',
      pinned: pinned || false,
      color: color || '#6366f1',
      createdAt: new Date(),
      updatedAt: new Date()
    });
    const savedNote = await note.save();
    res.status(201).json({ success: true, data: savedNote });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PUT update note
app.put('/api/notes/:id', async (req, res) => {
  try {
    const { title, content, category, color } = req.body;
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content, category, color, updatedAt: new Date() },
      { new: true }
    );
    if (!updatedNote) return res.status(404).json({ success: false, error: 'Note not found' });
    res.json({ success: true, data: updatedNote });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// PATCH toggle pin
app.patch('/api/notes/:id', async (req, res) => {
  try {
    const { pinned } = req.body;
    const updatedNote = await Note.findByIdAndUpdate(
      req.params.id,
      { pinned, updatedAt: new Date() },
      { new: true }
    );
    if (!updatedNote) return res.status(404).json({ success: false, error: 'Note not found' });
    res.json({ success: true, data: updatedNote });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// DELETE note
app.delete('/api/notes/:id', async (req, res) => {
  try {
    const deletedNote = await Note.findByIdAndDelete(req.params.id);
    if (!deletedNote) return res.status(404).json({ success: false, error: 'Note not found' });
    res.json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET stats
app.get('/api/stats', async (req, res) => {
  try {
    const total = await Note.countDocuments();
    const pinned = await Note.countDocuments({ pinned: true });
    const byCategory = await Note.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);
    res.json({ success: true, data: { total, pinned, byCategory } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

const PORT = 5001;
app.listen(PORT, () => {
  console.log(`\n🚀 NoteCraft Server running on http://localhost:${PORT}`);
  console.log(`📝 API: http://localhost:${PORT}/api/notes\n`);
});
