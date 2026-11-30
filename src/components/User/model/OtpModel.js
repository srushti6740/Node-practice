const mongoose = require('mongoose');

const { Schema } = mongoose;

const otpSchema = new Schema(
   {
      email: { type: String, required: true, lowercase: true, trim: true, index: true },
      otp: { type: String, required: true }, // hashed
      attempts: { type: Number, default: 0 },
      isVerified: { type: Boolean, default: false },
      expiresAt: { type: Date, required: true, index: { expires: 0 } } // TTL: auto delete after expiry
   },
   { timestamps: true }
);

module.exports = mongoose.model('otp', otpSchema);   
