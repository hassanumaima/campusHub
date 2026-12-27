import mongoose from 'mongoose';
import { isWebLink } from '../utils/isWebLink.js';

export const SOCIETY_CATEGORIES = ['Technology', 'Arts and Culture', 'Sports', 'Academic', 'Community'];

const societySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    logoUrl: {
      type: String,
      cast: 'Logo link must be text',
      trim: true,
      maxlength: [500, 'Logo link cannot exceed 500 characters'],
      validate: { validator: isWebLink, message: 'Logo link must start with http:// or https://' },
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: { values: SOCIETY_CATEGORIES, message: '{VALUE} is not a valid category' },
    },
  },
  { timestamps: true }
);

// The collation ignores upper and lower case, so "Sports Society" and "sports society" are the same name.
societySchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });

export const Society = mongoose.model('Society', societySchema);
