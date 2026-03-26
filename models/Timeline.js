const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  week: { type: Number, required: true },
  skill: { type: String, required: true },
  description: { type: String },
  resources: [{ title: String, url: String }],
  timeNeeded: { type: String, default: '10 hours' },
  completed: { type: Boolean, default: false }
});

const timelineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetRole: { type: String, required: true },
  duration: { type: String, enum: ['3 months', '6 months', '1 year', '2 years'], required: true },
  milestones: [milestoneSchema],
  progress: { type: Number, default: 0, min: 0, max: 100 }
}, { timestamps: true });

module.exports = mongoose.model('Timeline', timelineSchema);
