import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Optional for Google users
    salt: { type: String },     // Optional for Google users
    googleId: { type: String }, // For OAuth
    displayName: { type: String }
});

// Note: We use 'export default' instead of 'module.exports'
export default mongoose.model('User', UserSchema);