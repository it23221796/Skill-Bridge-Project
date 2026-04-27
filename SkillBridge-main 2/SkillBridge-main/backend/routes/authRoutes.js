import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { getDb } from '../config/db.js';
import { getPermissionsForRole, PERMISSIONS, ROLES } from '../config/accessControl.js';
import authMiddleware, { authorizePermissions } from '../middleware/authMiddleware.js';

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const gmailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const allowedGenders = ['male', 'female', 'other', 'prefer_not_to_say'];
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const maxProfileImageSizeBytes = 1_500_000;

const isValidDataUrlImage = (value) => {
  if (typeof value !== 'string') {
    return false;
  }

  const matches = value.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);

  if (!matches) {
    return false;
  }

  const mimeType = matches[1];

  if (!allowedImageTypes.includes(mimeType)) {
    return false;
  }

  const bytes = Buffer.byteLength(matches[2], 'base64');
  return bytes <= maxProfileImageSizeBytes;
};

const isValidDateOfBirth = (value) => {
  if (!datePattern.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(parsedDate.getTime())) {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return parsedDate <= today;
};

// Small helper to format users before sending them to the client.
const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name || user.fullName || '',
  email: user.email,
  role: user.role || ROLES.USER,
  permissions: user.permissions || getPermissionsForRole(user.role || ROLES.USER),
  specialization: user.specialization || '',
  profilePicture: user.profilePicture || '',
  dateOfBirth: user.dateOfBirth || '',
  gender: user.gender || '',
  createdAt: user.createdAt,
  updatedAt: user.updatedAt || null
});

// POST /api/auth/register
// Create a new user after validating input and hashing the password.
router.post('/register', async (req, res) => {
  try {
    const { name, fullName, email, password, specialization } = req.body;

    const cleanName = (name || fullName)?.trim();
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({
        message: 'Name, email, and password are required.'
      });
    }

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.'
      });
    }

    if (!gmailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please use a valid Gmail address like abc@gmail.com.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.'
      });
    }

    const db = getDb();
    const usersCollection = db.collection('users');

    const existingUser = await usersCollection.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({
        message: 'A user with this email already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: ROLES.USER,
      permissions: getPermissionsForRole(ROLES.USER),
      specialization: specialization?.trim() || '',
      createdAt: new Date()
    };

    const result = await usersCollection.insertOne(newUser);

    const createdUser = {
      _id: result.insertedId,
      ...newUser
    };

    const token = jwt.sign(
      {
        userId: result.insertedId.toString(),
        email: cleanEmail,
        role: ROLES.USER,
        permissions: getPermissionsForRole(ROLES.USER)
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
      }
    );

    return res.status(201).json({
      message: 'User registered successfully.',
      token,
      user: formatUser(createdUser)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A user with this email already exists.'
      });
    }

    return res.status(500).json({
      message: 'Something went wrong while registering the user.',
      error: error.message
    });
  }
});

// POST /api/auth/login
// Validate the user, compare passwords, and return a JWT token.
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return res.status(400).json({
        message: 'Email and password are required.'
      });
    }

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.'
      });
    }

    const db = getDb();
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role || ROLES.USER,
        permissions: user.permissions || getPermissionsForRole(user.role || ROLES.USER)
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
      }
    );

    return res.status(200).json({
      message: 'Login successful.',
      token,
      user: formatUser(user)
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Something went wrong while logging in.',
      error: error.message
    });
  }
});

// GET /api/auth/profile
// Return the currently logged-in user's details.
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const usersCollection = db.collection('users');

    const user = await usersCollection.findOne(
      { _id: new ObjectId(req.user.userId) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      user: formatUser(user)
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Something went wrong while fetching the profile.',
      error: error.message
    });
  }
});

// POST /api/auth/admins
// Allow an existing admin to create another admin account.
router.post(
  '/admins',
  authMiddleware,
  authorizePermissions(PERMISSIONS.MANAGE_USERS),
  async (req, res) => {
    try {
      const { name, fullName, email, password, notes } = req.body;

      const cleanName = (name || fullName)?.trim();
      const cleanEmail = email?.trim().toLowerCase();
      const cleanNotes = typeof notes === 'string' ? notes.trim() : '';

      if (!cleanName || !cleanEmail || !password) {
        return res.status(400).json({
          message: 'Name, email, and password are required to add an admin.'
        });
      }

      if (!emailPattern.test(cleanEmail)) {
        return res.status(400).json({
          message: 'Please provide a valid email address.'
        });
      }

      if (!gmailPattern.test(cleanEmail)) {
        return res.status(400).json({
          message: 'Please use a valid Gmail address like abc@gmail.com.'
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          message: 'Password must be at least 6 characters long.'
        });
      }

      const db = getDb();
      const usersCollection = db.collection('users');

      const existingUser = await usersCollection.findOne({ email: cleanEmail });

      if (existingUser) {
        return res.status(409).json({
          message: 'A user with this email already exists.'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newAdmin = {
        name: cleanName,
        email: cleanEmail,
        password: hashedPassword,
        role: ROLES.ADMIN,
        permissions: getPermissionsForRole(ROLES.ADMIN),
        adminNotes: cleanNotes,
        createdAt: new Date()
      };

      const result = await usersCollection.insertOne(newAdmin);

      return res.status(201).json({
        message: 'Admin account created successfully.',
        user: formatUser({
          _id: result.insertedId,
          ...newAdmin
        })
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          message: 'A user with this email already exists.'
        });
      }

      return res.status(500).json({
        message: 'Something went wrong while creating the admin account.',
        error: error.message
      });
    }
  }
);

// PUT /api/auth/profile
// Update the logged-in user's name, email, and optional password.
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const {
      name,
      fullName,
      email,
      specialization,
      dateOfBirth,
      gender,
      profilePicture,
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    const cleanName = (name || fullName)?.trim();
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      return res.status(400).json({
        message: 'Name and email are required.'
      });
    }

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.'
      });
    }

    const isChangingPassword = Boolean(currentPassword || newPassword || confirmPassword);

    if (isChangingPassword) {
      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({
          message: 'Current password, new password, and confirm password are required.'
        });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          message: 'New password and confirm password do not match.'
        });
      }
    }

    if (newPassword && newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters long.'
      });
    }

    if (typeof dateOfBirth === 'string' && dateOfBirth.trim() && !isValidDateOfBirth(dateOfBirth.trim())) {
      return res.status(400).json({
        message: 'Please provide a valid date of birth.'
      });
    }

    if (typeof gender === 'string' && gender.trim() && !allowedGenders.includes(gender.trim())) {
      return res.status(400).json({
        message: 'Please select a valid gender option.'
      });
    }

    if (
      typeof profilePicture === 'string' &&
      profilePicture.trim() &&
      !isValidDataUrlImage(profilePicture.trim())
    ) {
      return res.status(400).json({
        message: 'Please upload a valid image under 1.5MB.'
      });
    }

    const db = getDb();
    const usersCollection = db.collection('users');
    const userId = new ObjectId(req.user.userId);

    const currentUser = await usersCollection.findOne({ _id: userId });

    if (!currentUser) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    if (cleanEmail !== currentUser.email) {
      const existingUser = await usersCollection.findOne({ email: cleanEmail });

      if (existingUser) {
        return res.status(409).json({
          message: 'A user with this email already exists.'
        });
      }
    }

    const updateData = {
      name: cleanName,
      email: cleanEmail,
      updatedAt: new Date()
    };

    if (typeof specialization === 'string') {
      updateData.specialization = specialization.trim();
    }

    if (typeof dateOfBirth === 'string') {
      updateData.dateOfBirth = dateOfBirth.trim();
    }

    if (typeof gender === 'string') {
      updateData.gender = gender.trim();
    }

    if (typeof profilePicture === 'string') {
      updateData.profilePicture = profilePicture.trim();
    }

    if (isChangingPassword) {
      const isCurrentPasswordCorrect = await bcrypt.compare(currentPassword, currentUser.password);

      if (!isCurrentPasswordCorrect) {
        return res.status(401).json({
          message: 'Current password is incorrect.'
        });
      }

      updateData.password = await bcrypt.hash(newPassword, 10);
    }

    await usersCollection.updateOne(
      { _id: userId },
      { $set: updateData }
    );

    const updatedUser = await usersCollection.findOne(
      { _id: userId },
      { projection: { password: 0 } }
    );

    return res.status(200).json({
      message: 'Profile updated successfully.',
      user: formatUser(updatedUser)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A user with this email already exists.'
      });
    }

    return res.status(500).json({
      message: 'Something went wrong while updating the profile.',
      error: error.message
    });
  }
});

// DELETE /api/auth/profile
// Delete the logged-in user's account.
router.delete('/profile', authMiddleware, async (req, res) => {
  try {
    const db = getDb();
    const usersCollection = db.collection('users');

    const result = await usersCollection.deleteOne({
      _id: new ObjectId(req.user.userId)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      message: 'Profile deleted successfully.'
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Something went wrong while deleting the profile.',
      error: error.message
    });
  }
});

export default router;
