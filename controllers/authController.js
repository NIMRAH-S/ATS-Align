// import User from '../models/User.js';
// import bcrypt from 'bcryptjs';
// import jwt from 'jsonwebtoken';
// import crypto from 'crypto';
// import { OAuth2Client } from 'google-auth-library';
// import { sendEmail, isEmailTransportConfigured } from '../config/mailer.js';

// console.log('GOOGLE_CLIENT_ID loaded:', !!process.env.GOOGLE_CLIENT_ID);

// const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// const generateToken = (id, role) => {
//   return jwt.sign({ id, role }, process.env.JWT_SECRET || 'fallback_secret', {
//     expiresIn: '30d',
//   });
// };

// const getAppBaseUrl = () => process.env.APP_URL || 'http://localhost:3000';

// const createToken = () => crypto.randomBytes(32).toString('hex');

// const sendVerificationEmail = async (user, token) => {
//   const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${token}`;
//   return sendEmail({
//     to: user.email,
//     subject: 'Verify your email',
//     html: `<p>Hi ${user.name || 'there'},</p><p>Please verify your email by clicking the link below:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>This link expires in 24 hours.</p>`,
//   });
// };

// const sendPasswordResetEmail = async (user, token) => {
//   const resetUrl = `${getAppBaseUrl()}/reset-password?token=${token}`;
//   await sendEmail({
//     to: user.email,
//     subject: 'Reset your password',
//     html: `<p>Hi ${user.name || 'there'},</p><p>Use the link below to reset your password:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>This link expires in 1 hour.</p>`,
//   });
// };

// // @desc    Register a new user
// // @route   POST /api/auth/register
// // @access  Public
// export const registerUser = async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     if (!name || !email || !password) {
//       return res.status(400).json({ message: 'Please add all fields' });
//     }

//     const salt = await bcrypt.genSalt(10);
//     const hashedPassword = await bcrypt.hash(password, salt);

//     const userExists = await User.findOne({ email });

//     if (userExists) {
//       return res.status(400).json({ message: 'User already exists' });
//     }

//     const emailVerificationEnabled = process.env.EMAIL_VERIFICATION_REQUIRED !== 'false';
//     const requiresVerification = emailVerificationEnabled;

//     const user = await User.create({
//       name,
//       email,
//       password: hashedPassword,
//       isEmailVerified: !requiresVerification,
//       emailVerificationToken: requiresVerification ? createToken() : undefined,
//       emailVerificationExpires: requiresVerification ? Date.now() + 24 * 60 * 60 * 1000 : undefined,
//     });

//     if (user) {
//       if (requiresVerification) {
//         const emailSent = await sendVerificationEmail(user, user.emailVerificationToken);
//         if (!emailSent) {
//           await User.findByIdAndDelete(user._id);
//           return res.status(500).json({ message: 'Unable to send verification email. Please configure SMTP settings before registering.' });
//         }
//       }

//       res.status(201).json({
//         _id: user.id,
//         name: user.name,
//         email: user.email,
//         picture: user.picture,
//         isEmailVerified: user.isEmailVerified,
//         role: user.role,
//         token: generateToken(user._id, user.role),
//       });
//     } else {
//       res.status(400).json({ message: 'Invalid user data' });
//     }
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Authenticate a user
// // @route   POST /api/auth/login
// // @access  Public
// export const loginUser = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const user = await User.findOne({ email });

//     if (user && (await bcrypt.compare(password, user.password || ''))) {
//       if (!user.isEmailVerified) {
//         return res.status(403).json({ message: 'Please verify your email before logging in.' });
//       }

//       if (user.isRestricted) {
//         return res.status(403).json({ message: 'Your account has been restricted. Please contact support.' });
//       }
//       res.json({
//         _id: user.id,
//         name: user.name,
//         email: user.email,
//         picture: user.picture,
//         isEmailVerified: user.isEmailVerified,
//         role: user.role,
//         token: generateToken(user._id, user.role),
//       });
//     } else {
//       res.status(401).json({ message: 'Invalid credentials' });
//     }
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Authenticate with Google
// // @route   POST /api/auth/google
// // @access  Public
// export const googleLogin = async (req, res) => {
//   try {
//     const { credential } = req.body;
    
//     // Check if configuration exists
//     if (!process.env.GOOGLE_CLIENT_ID) {
//       return res.status(400).json({ message: 'Google Login is not configured on the server.' });
//     }

//     const ticket = await client.verifyIdToken({
//       idToken: credential,
//       audience: process.env.GOOGLE_CLIENT_ID,
//     });
    
//     const payload = ticket.getPayload();
//     const { sub: googleId, email, name, picture } = payload;

//     let user = await User.findOne({ email });

//     if (!user) {
//       // Create new user if they don't exist
//       user = await User.create({
//         name,
//         email,
//         googleId,
//         picture,
//       });
//     } else if (!user.googleId) {
//       // Link Google account to existing email user
//       user.googleId = googleId;
//       user.picture = user.picture || picture;
//       await user.save();
//     }

//     if (user.isRestricted) {
//       return res.status(403).json({ message: 'Your account has been restricted. Please contact support.' });
//     }

//     res.json({
//       _id: user.id,
//       name: user.name,
//       email: user.email,
//       picture: user.picture,
//       isEmailVerified: user.isEmailVerified,
//       role: user.role,
//       token: generateToken(user._id, user.role),
//     });
//   } catch (error) {
//     console.error('Google verification error:', error);
//     res.status(401).json({ message: 'Google authentication failed' });
//   }
// };

// // @desc    Get user data
// // @route   GET /api/auth/me
// // @access  Private
// export const getMe = async (req, res) => {
//   try {
//     const user = await User.findById(req.user.id).select('-password');
//     res.json(user);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Update user profile name
// // @route   PUT /api/auth/me
// // @access  Private
// export const updateMe = async (req, res) => {
//   try {
//     const user = await User.findById(req.user.id);
//     if (!user) return res.status(404).json({ message: 'User not found' });
    
//     user.name = req.body.name || user.name;
//     await user.save();
    
//     res.json(user);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Verify email with token
// // @route   POST /api/auth/verify-email
// // @access  Public
// export const verifyEmail = async (req, res) => {
//   try {
//     const { token } = req.body;
//     if (!token) {
//       return res.status(400).json({ message: 'Verification token is required' });
//     }

//     const user = await User.findOne({
//       emailVerificationToken: token,
//       emailVerificationExpires: { $gt: new Date() },
//     });

//     if (!user) {
//       return res.status(400).json({ message: 'Invalid or expired verification token' });
//     }

//     user.isEmailVerified = true;
//     user.emailVerificationToken = undefined;
//     user.emailVerificationExpires = undefined;
//     await user.save();

//     res.json({ message: 'Email verified successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Resend verification email
// // @route   POST /api/auth/resend-verification
// // @access  Public
// export const resendVerificationEmail = async (req, res) => {
//   try {
//     const { email } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.json({ message: 'If that email exists, a verification link has been sent.' });
//     }
//     if (user.isEmailVerified) {
//       return res.status(400).json({ message: 'Email is already verified.' });
//     }

//     user.emailVerificationToken = createToken();
//     user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000;
//     await user.save();
//     await sendVerificationEmail(user, user.emailVerificationToken);

//     res.json({ message: 'Verification email sent.' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Request password reset email
// // @route   POST /api/auth/forgot-password
// // @access  Public
// export const forgotPassword = async (req, res) => {
//   try {
//     const { email } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) {
//       return res.json({ message: 'If that email exists, a reset link has been sent.' });
//     }

//     user.passwordResetToken = createToken();
//     user.passwordResetExpires = Date.now() + 60 * 60 * 1000;
//     await user.save();

//     await sendPasswordResetEmail(user, user.passwordResetToken);
//     res.json({ message: 'If that email exists, a reset link has been sent.' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // @desc    Reset password using token
// // @route   POST /api/auth/reset-password
// // @access  Public
// export const resetPassword = async (req, res) => {
//   try {
//     const { token, password } = req.body;
//     if (!token || !password) {
//       return res.status(400).json({ message: 'Token and password are required' });
//     }

//     const user = await User.findOne({
//       passwordResetToken: token,
//       passwordResetExpires: { $gt: new Date() },
//     });
//     if (!user) {
//       return res.status(400).json({ message: 'Invalid or expired reset token' });
//     }

//     const salt = await bcrypt.genSalt(10);
//     user.password = await bcrypt.hash(password, salt);
//     user.passwordResetToken = undefined;
//     user.passwordResetExpires = undefined;
//     await user.save();

//     res.json({ message: 'Password has been reset successfully' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };




import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { sendEmail, isEmailTransportConfigured } from '../config/mailer.js';

console.log('GOOGLE_CLIENT_ID loaded:', !!process.env.GOOGLE_CLIENT_ID);

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '30d',
  });
};

// FIX: APP_URL must be set in Vercel env vars to your production domain
// e.g. https://ats-align.vercel.app
// Without this, verification emails contain localhost links that don't work in production
const getAppBaseUrl = () => {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, ''); // strip trailing slash
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`; // Vercel auto-injects this
  return 'http://localhost:3000';
};

const createToken = () => crypto.randomBytes(32).toString('hex');

const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${getAppBaseUrl()}/verify-email?token=${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Verify your ATS Align email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #ffffff; padding: 40px; border-radius: 12px;">
        <h2 style="color: #3b82f6; margin-bottom: 8px;">ATS Align</h2>
        <h3 style="margin-bottom: 16px;">Verify your email address</h3>
        <p style="color: #94a3b8; margin-bottom: 24px;">Hi ${user.name || 'there'}, click the button below to verify your email. This link expires in 24 hours.</p>
        <a href="${verifyUrl}" style="display: inline-block; background: linear-gradient(to right, #3b82f6, #8b5cf6); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-bottom: 24px;">
          Verify Email
        </a>
        <p style="color: #64748b; font-size: 12px;">Or copy this link: ${verifyUrl}</p>
        <p style="color: #64748b; font-size: 12px;">If you didn't create an account, ignore this email.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = `${getAppBaseUrl()}/reset-password?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your ATS Align password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #ffffff; padding: 40px; border-radius: 12px;">
        <h2 style="color: #3b82f6; margin-bottom: 8px;">ATS Align</h2>
        <h3 style="margin-bottom: 16px;">Reset your password</h3>
        <p style="color: #94a3b8; margin-bottom: 24px;">Hi ${user.name || 'there'}, click below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(to right, #3b82f6, #8b5cf6); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-bottom: 24px;">
          Reset Password
        </a>
        <p style="color: #64748b; font-size: 12px;">Or copy this link: ${resetUrl}</p>
        <p style="color: #64748b; font-size: 12px;">If you didn't request this, ignore this email.</p>
      </div>
    `,
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please add all fields' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const emailVerificationEnabled = process.env.EMAIL_VERIFICATION_REQUIRED !== 'false';

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      isEmailVerified: !emailVerificationEnabled,
      emailVerificationToken: emailVerificationEnabled ? createToken() : undefined,
      emailVerificationExpires: emailVerificationEnabled ? Date.now() + 24 * 60 * 60 * 1000 : undefined,
    });

    if (user) {
      if (emailVerificationEnabled) {
        const emailSent = await sendVerificationEmail(user, user.emailVerificationToken);
        if (!emailSent) {
          await User.findByIdAndDelete(user._id);
          return res.status(500).json({ message: 'Unable to send verification email. Please configure SMTP settings.' });
        }
      }

      res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        isEmailVerified: user.isEmailVerified,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password || ''))) {
      if (!user.isEmailVerified) {
        return res.status(403).json({ message: 'Please verify your email before logging in.' });
      }
      if (user.isRestricted) {
        return res.status(403).json({ message: 'Your account has been restricted. Please contact support.' });
      }
      res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        picture: user.picture,
        isEmailVerified: user.isEmailVerified,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Authenticate with Google
// @route   POST /api/auth/google
// @access  Public
export const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(400).json({ message: 'Google Login is not configured on the server.' });
    }

    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        googleId,
        picture,
        isEmailVerified: true, // Google accounts are pre-verified
      });
    } else if (!user.googleId) {
      user.googleId = googleId;
      user.picture = user.picture || picture;
      user.isEmailVerified = true; // Mark verified since Google confirmed the email
      await user.save();
    }

    if (user.isRestricted) {
      return res.status(403).json({ message: 'Your account has been restricted. Please contact support.' });
    }

    res.json({
      _id: user.id,
      name: user.name,
      email: user.email,
      picture: user.picture,
      isEmailVerified: user.isEmailVerified,
      role: user.role,
      token: generateToken(user._id, user.role),
    });
  } catch (error) {
    console.error('Google verification error:', error);
    res.status(401).json({ message: 'Google authentication failed' });
  }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile name
// @route   PUT /api/auth/me
// @access  Private
export const updateMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.name = req.body.name || user.name;
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify email with token
// @route   POST /api/auth/verify-email
// @access  Public
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: 'Verification token is required' });
    }

    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification token' });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully! You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Resend verification email
// @route   POST /api/auth/resend-verification
// @access  Public
export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: 'If that email exists, a verification link has been sent.' });
    }
    if (user.isEmailVerified) {
      return res.status(400).json({ message: 'Email is already verified.' });
    }

    user.emailVerificationToken = createToken();
    user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();
    await sendVerificationEmail(user, user.emailVerificationToken);

    res.json({ message: 'Verification email sent.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Request password reset email
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    user.passwordResetToken = createToken();
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000;
    await user.save();

    await sendPasswordResetEmail(user, user.passwordResetToken);
    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Reset password using token
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: 'Token and password are required' });
    }

    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    });
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};