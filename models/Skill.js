const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    required: true,
    enum: ['Programming', 'AI/ML', 'Cloud', 'Data', 'Design', 'Soft Skills', 'DevOps', 'Security']
  },
  proficiency: { type: Number, min: 1, max: 5, default: 1 }
}, { timestamps: true });

skillSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Skill', skillSchema);
