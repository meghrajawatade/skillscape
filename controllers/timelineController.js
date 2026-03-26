const Timeline = require('../models/Timeline');
const CareerPath = require('../models/CareerPath');
const Skill = require('../models/Skill');

exports.generateTimeline = async (req, res) => {
  try {
    const { targetRole, duration } = req.body;
    const userId = req.user.id;

    const career = await CareerPath.findOne({ title: { $regex: targetRole, $options: 'i' } });
    if (!career) return res.status(404).json({ error: 'Career role not found.' });

    const userSkills = await Skill.find({ userId });
    const userSkillNames = userSkills.map(s => s.name.toLowerCase());
    const missingSkills = career.requiredSkills.filter(s => !userSkillNames.includes(s.toLowerCase()));

    const durationWeeks = {
      '3 months': 12,
      '6 months': 24,
      '1 year': 52,
      '2 years': 104
    };
    const totalWeeks = durationWeeks[duration] || 24;
    const weeksPerSkill = Math.max(1, Math.floor(totalWeeks / Math.max(missingSkills.length, 1)));

    const milestones = missingSkills.map((skill, idx) => ({
      week: (idx * weeksPerSkill) + 1,
      skill,
      description: `Learn and practice ${skill} through hands-on projects and tutorials.`,
      resources: [
        { title: `${skill} Tutorial — freeCodeCamp`, url: 'https://freecodecamp.org' },
        { title: `${skill} Crash Course — YouTube`, url: 'https://youtube.com' },
        { title: `${skill} Documentation`, url: 'https://devdocs.io' }
      ],
      timeNeeded: `${Math.min(weeksPerSkill * 10, 40)} hours`,
      completed: false
    }));

    // Delete existing timeline for same target role
    await Timeline.deleteOne({ userId, targetRole: career.title });

    const timeline = new Timeline({
      userId,
      targetRole: career.title,
      duration,
      milestones,
      progress: 0
    });
    await timeline.save();

    res.status(201).json(timeline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTimelines = async (req, res) => {
  try {
    const timelines = await Timeline.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(timelines);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateMilestone = async (req, res) => {
  try {
    const { timelineId, milestoneIndex } = req.params;
    const timeline = await Timeline.findOne({ _id: timelineId, userId: req.user.id });
    if (!timeline) return res.status(404).json({ error: 'Timeline not found.' });

    timeline.milestones[milestoneIndex].completed = true;
    const completed = timeline.milestones.filter(m => m.completed).length;
    timeline.progress = Math.round((completed / timeline.milestones.length) * 100);
    await timeline.save();

    res.json(timeline);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
