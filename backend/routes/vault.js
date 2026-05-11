const express = require('express');
const router  = express.Router();
const CryptoJS = require('crypto-js');
const auth    = require('../middleware/auth');
const Vault   = require('../models/Vault');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

const encrypt = (text) => CryptoJS.AES.encrypt(text, ENCRYPTION_KEY).toString();
const decrypt = (cipher) => CryptoJS.AES.decrypt(cipher, ENCRYPTION_KEY).toString(CryptoJS.enc.Utf8);

// GET /api/vault — get all entries for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const entries = await Vault.find({ userId: req.userId }).sort({ createdAt: -1 });
    const decrypted = entries.map(e => ({
      _id:      e._id,
      siteName: e.siteName,
      siteUrl:  e.siteUrl,
      username: e.username,
      password: decrypt(e.password),
      category: e.category,
      createdAt:e.createdAt
    }));
    res.json(decrypted);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /api/vault — add new password entry
router.post('/', auth, async (req, res) => {
  try {
    const { siteName, siteUrl, username, password, category } = req.body;
    if (!siteName || !username || !password)
      return res.status(400).json({ message: 'siteName, username and password are required' });

    const entry = await Vault.create({
      userId: req.userId,
      siteName,
      siteUrl,
      username,
      password: encrypt(password),
      category: category || 'General'
    });
    res.status(201).json({ message: 'Password saved', id: entry._id });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /api/vault/:id — delete a password entry
router.delete('/:id', auth, async (req, res) => {
  try {
    const entry = await Vault.findOne({ _id: req.params.id, userId: req.userId });
    if (!entry) return res.status(404).json({ message: 'Entry not found' });
    await entry.deleteOne();
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
