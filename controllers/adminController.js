const User = require('../models/User');
const Skill = require('../models/Skill');
const CareerPath = require('../models/CareerPath');
const Badge = require('../models/Badge');

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}.`, isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const totalSkills = await Skill.countDocuments();
    const totalCareers = await CareerPath.countDocuments();

    // Most popular skills
    const popularSkills = await Skill.aggregate([
      { $group: { _id: '$name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Role distribution
    const roleDistribution = await User.aggregate([
      { $group: { _id: '$currentRole', count: { $sum: 1 } } }
    ]);

    res.json({ totalUsers, activeUsers, totalSkills, totalCareers, popularSkills, roleDistribution });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addCareerPath = async (req, res) => {
  try {
    const career = new CareerPath(req.body);
    await career.save();
    res.status(201).json(career);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteCareerPath = async (req, res) => {
  try {
    await CareerPath.findByIdAndDelete(req.params.id);
    res.json({ message: 'Career path deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
