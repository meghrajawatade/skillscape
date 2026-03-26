const Skill = require('../models/Skill');
const User = require('../models/User');
const CareerPath = require('../models/CareerPath');
const Badge = require('../models/Badge');

exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate('badges');
    const skills = await Skill.find({ userId });

    // Skill Summary
    const totalSkills = skills.length;
    const avgProficiency = totalSkills > 0
      ? (skills.reduce((sum, s) => sum + s.proficiency, 0) / totalSkills).toFixed(1)
      : 0;
    const topSkill = skills.length > 0
      ? skills.reduce((a, b) => a.proficiency > b.proficiency ? a : b)
      : null;

    // AI Recommendation (rule-based)
    const recommendation = generateRecommendation(skills);

    // Career Match
    const careerMatches = await calculateCareerMatches(skills);

    // Weekly Progress (mock data based on skills added per week)
    const weeklyProgress = generateWeeklyProgress(skills);

    // Recent Badges
    const recentBadges = user.badges.slice(-5);

    res.json({
      skillSummary: {
        totalSkills,
        avgProficiency,
        topSkill: topSkill ? { name: topSkill.name, proficiency: topSkill.proficiency } : null
      },
      recommendation,
      careerMatches,
      weeklyProgress,
      recentBadges,
      points: user.points
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

function generateRecommendation(skills) {
  const skillNames = skills.map(s => s.name.toLowerCase());
  const categories = skills.map(s => s.category);

  const recommendations = [
    {
      condition: () => !skillNames.includes('python'),
      skill: 'Python',
      reason: 'Python is the most versatile programming language, essential for AI, data science, and backend development.'
    },
    {
      condition: () => !skillNames.includes('react') && skillNames.some(s => ['javascript', 'html', 'css'].includes(s)),
      skill: 'React',
      reason: 'You already have web fundamentals. React will supercharge your frontend development career.'
    },
    {
      condition: () => !skillNames.includes('docker') && categories.includes('DevOps'),
      skill: 'Docker',
      reason: 'Docker is essential for modern DevOps workflows. It pairs perfectly with your existing skills.'
    },
    {
      condition: () => !skillNames.includes('machine learning') && skillNames.includes('python'),
      skill: 'Machine Learning',
      reason: 'With Python in your toolkit, Machine Learning is the natural next step for high-growth career paths.'
    },
    {
      condition: () => !skillNames.includes('aws') && !skillNames.includes('azure') && !skillNames.includes('google cloud'),
      skill: 'AWS',
      reason: 'Cloud skills are in high demand. AWS alone accounts for 33% of the cloud market.'
    },
    {
      condition: () => !skillNames.includes('git'),
      skill: 'Git',
      reason: 'Version control is fundamental. Every development team uses Git for collaboration.'
    },
    {
      condition: () => !skillNames.includes('sql') && !skillNames.includes('mongodb'),
      skill: 'SQL',
      reason: 'Database skills are critical for any developer role. SQL is the universal language of data.'
    },
    {
      condition: () => skills.length === 0,
      skill: 'JavaScript',
      reason: 'JavaScript is the language of the web and a great starting point for any tech career.'
    }
  ];

  for (const rec of recommendations) {
    if (rec.condition()) {
      return { skill: rec.skill, reason: rec.reason };
    }
  }

  return { skill: 'System Design', reason: 'You have a strong foundation. System Design will help you advance to senior engineering roles.' };
}

async function calculateCareerMatches(skills) {
  const userSkillNames = skills.map(s => s.name.toLowerCase());
  const careers = await CareerPath.find({}).limit(50);

  const matches = careers.map(career => {
    const required = career.requiredSkills.map(s => s.toLowerCase());
    const matched = required.filter(s => userSkillNames.includes(s));
    const percentage = required.length > 0 ? Math.round((matched.length / required.length) * 100) : 0;
    return { title: career.title, percentage, matched: matched.length, total: required.length };
  });

  return matches.sort((a, b) => b.percentage - a.percentage).slice(0, 3);
}

function generateWeeklyProgress(skills) {
  const now = new Date();
  const weeks = [];
  for (let i = 6; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (i * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    
    const count = skills.filter(s => {
      const created = new Date(s.createdAt);
      return created >= weekStart && created < weekEnd;
    }).length;

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    weeks.push({ label: `Week ${7 - i}`, skills: count + Math.floor(Math.random() * 3) });
  }
  return weeks;
}
