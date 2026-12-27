import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const USER_ROLES = ['student', 'organizer', 'admin'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [60, 'Name cannot exceed 60 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      validate: {
        // bcrypt ignores everything after 72 bytes
        validator: (value) => Buffer.byteLength(value) <= 72,
        message: 'Password is too long',
      },
      select: false, // left out of query results unless asked for with .select('+password')
    },
    role: {
      type: String,
      enum: { values: USER_ROLES, message: '{VALUE} is not a valid role' },
      default: 'student',
    },
    rollNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [30, 'Roll number cannot exceed 30 characters'],
      required: [
        function () {
          return this.role === 'student';
        },
        'Roll number is required for students',
      ],
    },
    society: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Society',
      required: [
        function () {
          return this.role === 'organizer';
        },
        'Society is required for organizers',
      ],
    },
    // Only used for students.
    followedSocieties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Society' }],
  },
  {
    timestamps: true,
    toJSON: {
      // select: false does not cover a newly created document, so remove it here too.
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

// Hash only when the password changed, otherwise a profile update would hash the hash.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

export const User = mongoose.model('User', userSchema);
