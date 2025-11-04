import mongoose from 'mongoose';
import crypto from 'crypto';

const timecodeSchema = new mongoose.Schema({
  time: {
    type: String,
    required: true,
    trim: true,
    validate: {
      validator: function(v) {
        return /^[0-9]{1,2}:[0-9]{2}$/.test(v);
      },
      message: 'Time must be in format MM:SS'
    }
  },
  label: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  }
}, {
  timestamps: true
});

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  videoUrl: {
    type: String,
    required: true,
    trim: true
  },
  previewUrl: {
    type: String,
    trim: true
  },
  timecodes: [timecodeSchema],
  isPublic: {
    type: Boolean,
    default: false
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true
  },
  views: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const folderSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  user: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: 'User',
    required: true
  },
  parent: {
    type: mongoose.SchemaTypes.ObjectId,
    ref: 'Folder',
    default: null
  },
  children: [{
    type: mongoose.SchemaTypes.ObjectId,
    ref: 'Folder'
  }],
  lessons: [lessonSchema],
  isPublic: {
    type: Boolean,
    default: false
  },
  shareToken: {
    type: String,
    unique: true,
    sparse: true
  },
  tags: [String]
}, {
  timestamps: true
});

// Generate share token
folderSchema.methods.generateShareToken = function() {
  this.shareToken = crypto.randomBytes(16).toString('hex');
  return this.shareToken;
};

// Indexes for performance
folderSchema.index({ user: 1, parent: 1 });
folderSchema.index({ shareToken: 1 });
folderSchema.index({ user: 1, createdAt: -1 });
folderSchema.index({ 'lessons.shareToken': 1 });

const Folder = mongoose.model('Folder', folderSchema);

export default Folder;