const Skill = require('../models/Skill');
const User = require('../models/User');
const Badge = require('../models/Badge');

exports.getSkills = async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.user.id }).sort({ category: 1, name: 1 });
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addSkill = async (req, res) => {
  try {
    const { name, category, proficiency } = req.body;
    const skill = new Skill({ userId: req.user.id, name, category, proficiency: proficiency || 1 });
    await skill.save();

    // Update user points and skills array
    const user = await User.findById(req.user.id);
    user.skills.push(skill._id);
    user.points += 10;
    await user.save();

    // Check badge conditions
    await checkBadges(req.user.id);

    res.status(201).json(skill);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'You already have this skill.' });
    res.status(500).json({ error: err.message });
  }
};

exports.updateSkill = async (req, res) => {
  try {
    const skill = await Skill.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { proficiency: req.body.proficiency, category: req.body.category },
      { new: true }
    );
    if (!skill) return res.status(404).json({ error: 'Skill not found.' });

    // Bonus points for leveling up
    const user = await User.findById(req.user.id);
    user.points += 5;
    await user.save();

    res.json(skill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteSkill = async (req, res) => {
  try {
    const skill = await Skill.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!skill) return res.status(404).json({ error: 'Skill not found.' });

    await User.findByIdAndUpdate(req.user.id, { $pull: { skills: skill._id } });
    res.json({ message: 'Skill deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSkillTaxonomy = async (req, res) => {
  try {
    const skills = await Skill.distinct('name');
    const CareerPath = require('../models/CareerPath');
    const careers = await CareerPath.find({});
    const allSkills = new Set(skills);
    careers.forEach(c => c.requiredSkills.forEach(s => allSkills.add(s)));
    res.json([...allSkills].sort());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

async function checkBadges(userId) {
  try {
    const user = await User.findById(userId).populate('badges');
    const skillCount = await Skill.countDocuments({ userId });
    const earnedNames = user.badges.map(b => b.name);
    const allBadges = await Badge.find({});

    for (const badge of allBadges) {
      if (earnedNames.includes(badge.name)) continue;

      let earned = false;
      switch (badge.conditionType) {
        case 'skills_count':
          earned = skillCount >= badge.conditionValue;
          break;
        case 'points':
          earned = user.points >= badge.conditionValue;
          break;
        default:
          break;
      }

      if (earned) {
        user.badges.push(badge._id);
        user.points += badge.pointsRequired || 0;
      }
    }
    await user.save();
  } catch (err) {
    console.error('Badge check error:', err);
  }
}
