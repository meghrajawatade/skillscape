const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: { type: String, required: true },
  icon: { type: String, default: '🏆' },
  condition: { type: String, required: true },
  conditionType: { type: String, enum: ['skills_count', 'points', 'login_streak', 'explorer', 'timeline', 'special'], default: 'special' },
  conditionValue: { type: Number, default: 1 },
  pointsRequired: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Badge', badgeSchema);
