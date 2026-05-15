const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    otp: { type: String },
    otpExpires: { type: Date },
    isActivated: { type: Boolean, default: false },
    role: { type: String, default: "USER" }
});

module.exports = mongoose.model('User', UserSchema);