const mongoose = require('mongoose');

const vaultSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  siteName:  { type: String, required: true },
  siteUrl:   { type: String },
  username:  { type: String, required: true },
  password:  { type: String, required: true }, // AES-256 encrypted
  category:  { type: String, default: 'General' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Vault', vaultSchema);
