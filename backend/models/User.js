const mongoose = require('mongoose');

const bcrypt = require('bcryptjs');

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

      type: String,

      required: true,

      minlength: 6,

    },

    role: {

      type: String,

      enum: [
        'superadmin',
        'admin',
        'teacher',
        'student',
        'parent',
      ],

      default: 'student',

    },

    phone: {

      type: String,

      default: '',

    },

    address: {

      type: String,

      default: '',

    },

    profileImage: {

      type: String,

      default: '',

    },

    isActive: {

      type: Boolean,

      default: true,

    },

    // Password Reset Fields

    resetPasswordToken: {

      type: String,

      default: undefined,

    },

    resetPasswordExpires: {

      type: Date,

      default: undefined,

    },

  },

  {

    timestamps: true,

  }

);

// NO pre-save hook!
// Password should be hashed in controllers only.

// Compare password method

userSchema.methods.comparePassword =
  function (candidatePassword) {

    return bcrypt.compareSync(
      candidatePassword,
      this.password
    );
  };

module.exports = mongoose.model(
  'User',
  userSchema
);