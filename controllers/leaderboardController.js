const User = require('../models/User');

exports.getLeaderboard = async (req, res) => {
  try {
    const { filter } = req.query; // 'all', role name, or year
    let query = { isActive: true };

    if (filter && filter !== 'all') {
      if (['Student', 'Professional', 'Job Seeker'].includes(filter)) {
        query.currentRole = filter;
      }
    }

    const users = await User.find(query)
      .select('name points currentRole createdAt')
      .sort({ points: -1 })
      .limit(100);

    const leaderboard = users.map((u, idx) => ({
      rank: idx + 1,
      id: u._id,
      name: u.name,
      points: u.points,
      currentRole: u.currentRole,
      joinedAt: u.createdAt
    }));

    // Find current user's rank
    const currentUser = leaderboard.find(u => u.id.toString() === req.user.id);

    res.json({ leaderboard, currentUser: currentUser || null });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
