const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Optional for Google users
    salt: { type: String },     // Optional for Google users
    googleId: { type: String }, // For OAuth
    displayName: { type: String }
});

module.exports = mongoose.model('User', UserSchema);