const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String, // ✅ Should be String, not "password"
      required: true,
    },

    courseEnrolled: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],

    devices: [
      {
        deviceId: String,
        lastLogin: Date,
      },
    ],
    maxDevices: { type: Number, default: 2 },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

module.exports = User;
