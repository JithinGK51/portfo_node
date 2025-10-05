const mongoose = require('mongoose');

const cursorConfigSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
  },
  type: {
    type: String,
    enum: ['circle', 'glow', '3d', 'trail', 'custom'],
    required: true
  },
  settings: {
    size: {
      type: Number,
      default: 20,
      min: 5,
      max: 100
    },
    color: {
      light: {
        type: String,
        default: '#000000',
        validate: {
          validator: function(v) {
            return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
          },
          message: 'Color must be a valid hex color'
        }
      },
      dark: {
        type: String,
        default: '#ffffff',
        validate: {
          validator: function(v) {
            return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
          },
          message: 'Color must be a valid hex color'
        }
      }
    },
    speed: {
      type: Number,
      default: 1,
      min: 0.1,
      max: 5
    },
    trail: {
      length: {
        type: Number,
        default: 10,
        min: 0,
        max: 50
      },
      fade: {
        type: Number,
        default: 0.1,
        min: 0.01,
        max: 1
      }
    },
    glow: {
      intensity: {
        type: Number,
        default: 0.5,
        min: 0,
        max: 2
      },
      blur: {
        type: Number,
        default: 10,
        min: 0,
        max: 50
      }
    },
    custom: {
      svg: {
        type: String,
        maxlength: 10000
      },
      model: {
        url: {
          type: String
        },
        scale: {
          type: Number,
          default: 1,
          min: 0.1,
          max: 5
        }
      }
    }
  },
  accessibility: {
    reducedMotion: {
      type: Boolean,
      default: false
    },
    highContrast: {
      type: Boolean,
      default: false
    },
    largeSize: {
      type: Boolean,
      default: false
    }
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Ensure only one default cursor config
cursorConfigSchema.pre('save', async function(next) {
  if (this.isDefault) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

module.exports = mongoose.model('CursorConfig', cursorConfigSchema);
