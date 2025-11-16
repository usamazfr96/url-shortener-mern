// backend/src/index.js

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { nanoid } = require('nanoid');
const validUrl = require('valid-url');

const Url = require('./models/Url'); // MongoDB URL model

const app = express();
app.use(express.json());
app.use(cors());

// Test route
app.get('/', (req, res) => {
  res.send('Backend is running');
});

// POST /api/shorten — create short URL
app.post('/api/shorten', async (req, res) => {
  try {
    let { url, customAlias } = req.body;
    if (!url.startsWith('http')) url = 'http://' + url;

    if (!validUrl.isUri(url)) return res.status(400).json({ error: 'Invalid URL' });

    const shortId = customAlias || nanoid(6);

    // Check if alias already exists
    const exists = await Url.findOne({ shortId });
    if (exists) return res.status(400).json({ error: 'Alias already in use' });

    const newUrl = new Url({ longUrl: url, shortId });
    await newUrl.save();

    const shortUrl = `${req.protocol}://${req.get('host')}/${shortId}`;
    res.json({ shortUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /:alias — redirect to long URL
app.get('/:alias', async (req, res) => {
  try {
    const url = await Url.findOne({ shortId: req.params.alias });
    if (url) res.redirect(url.longUrl);
    else res.status(404).send('Not found');
  } catch (err) {
    res.status(500).send('Server error');
  }
});

// Get recent URLs
app.get('/api/recent', async (req, res) => {
  try {
    const urls = await Url.find().sort({ date: -1 }).limit(10); // latest 10
    const formatted = urls.map(u => ({
      shortUrl: `${req.protocol}://${req.get('host')}/${u.shortId}`,
      longUrl: u.longUrl,
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});


// MongoDB connection & start server
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/shortly';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error('DB connection error', err));
