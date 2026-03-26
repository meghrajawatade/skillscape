const mongoose = require('mongoose');

const careerPathSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true, trim: true },
  requiredSkills: [{ type: String }],
  avgSalary: { type: Number, required: true },
  growthPercent: { type: Number, required: true },
  description: { type: String, required: true },
  category: { type: String, default: 'Technology' }
}, { timestamps: true });

module.exports = mongoose.model('CareerPath', careerPathSchema);
