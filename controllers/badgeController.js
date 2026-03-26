const Badge = require('../models/Badge');
const User = require('../models/User');

exports.getAllBadges = async (req, res) => {
  try {
    const badges = await Badge.find({});
    const user = await User.findById(req.user.id).populate('badges');
    const earnedIds = user.badges.map(b => b._id.toString());

    const result = badges.map(b => ({
      ...b.toObject(),
      earned: earnedIds.includes(b._id.toString())
    }));

    res.json({ badges: result, points: user.points });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
