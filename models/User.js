import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    // Optional because Google OAuth users won't have a password
  },
  googleId: {
    type: String,
  },
  picture: {
    type: String,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationToken: {
    type: String,
  },
  emailVerificationExpires: {
    type: Date,
  },
  passwordResetToken: {
    type: String,
  },
  passwordResetExpires: {
    type: Date,
  },
  plan: {
    type: String,
    enum: ['free', 'pro'],
    default: 'free',
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  isRestricted: {
    type: Boolean,
    default: false,
  },
  usage: {
    aiSuggestionsThisMonth: {
      type: Number,
      default: 0,
    },
    aiUsageResetAt: {
      type: Date,
      default: Date.now,
    },
  }
}, {
  timestamps: true
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;
