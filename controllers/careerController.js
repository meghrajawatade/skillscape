const CareerPath = require('../models/CareerPath');
const Skill = require('../models/Skill');

exports.getAllCareers = async (req, res) => {
  try {
    const careers = await CareerPath.find({});
    res.json(careers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCareerGraph = async (req, res) => {
  try {
    const careers = await CareerPath.find({});
    const userSkills = await Skill.find({ userId: req.user.id });
    const userSkillNames = userSkills.map(s => s.name.toLowerCase());

    // Build adjacency: two careers are connected if they share at least 2 skills
    const nodes = careers.map(c => {
      const required = c.requiredSkills.map(s => s.toLowerCase());
      const matched = required.filter(s => userSkillNames.includes(s));
      const matchPercent = required.length > 0 ? Math.round((matched.length / required.length) * 100) : 0;
      return {
        id: c._id,
        title: c.title,
        requiredSkills: c.requiredSkills,
        avgSalary: c.avgSalary,
        growthPercent: c.growthPercent,
        description: c.description,
        matchPercent,
        matchedSkills: matched,
        missingSkills: required.filter(s => !userSkillNames.includes(s))
      };
    });

    const edges = [];
    for (let i = 0; i < careers.length; i++) {
      for (let j = i + 1; j < careers.length; j++) {
        const shared = careers[i].requiredSkills.filter(s =>
          careers[j].requiredSkills.map(x => x.toLowerCase()).includes(s.toLowerCase())
        );
        if (shared.length >= 2) {
          edges.push({ source: careers[i]._id, target: careers[j]._id, sharedSkills: shared });
        }
      }
    }

    res.json({ nodes, edges });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.findPath = async (req, res) => {
  try {
    const { targetId } = req.params;
    const careers = await CareerPath.find({});
    const userSkills = await Skill.find({ userId: req.user.id });
    const userSkillNames = userSkills.map(s => s.name.toLowerCase());

    // Build adjacency map
    const adjMap = {};
    careers.forEach(c => { adjMap[c._id.toString()] = []; });

    for (let i = 0; i < careers.length; i++) {
      for (let j = i + 1; j < careers.length; j++) {
        const shared = careers[i].requiredSkills.filter(s =>
          careers[j].requiredSkills.map(x => x.toLowerCase()).includes(s.toLowerCase())
        );
        if (shared.length >= 1) {
          adjMap[careers[i]._id.toString()].push(careers[j]._id.toString());
          adjMap[careers[j]._id.toString()].push(careers[i]._id.toString());
        }
      }
    }

    // Find the career with highest match as starting node
    let bestMatch = null;
    let bestScore = -1;
    careers.forEach(c => {
      const matched = c.requiredSkills.filter(s => userSkillNames.includes(s.toLowerCase())).length;
      const score = c.requiredSkills.length > 0 ? matched / c.requiredSkills.length : 0;
      if (score > bestScore) { bestScore = score; bestMatch = c._id.toString(); }
    });

    // BFS from bestMatch to targetId
    const path = bfs(adjMap, bestMatch, targetId);

    const pathCareers = path.map(id => {
      const c = careers.find(x => x._id.toString() === id);
      return {
        id: c._id,
        title: c.title,
        requiredSkills: c.requiredSkills,
        matchedSkills: c.requiredSkills.filter(s => userSkillNames.includes(s.toLowerCase())),
        missingSkills: c.requiredSkills.filter(s => !userSkillNames.includes(s.toLowerCase()))
      };
    });

    res.json({ path: pathCareers, startNode: bestMatch, targetNode: targetId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

function bfs(adjMap, start, end) {
  if (start === end) return [start];
  const visited = new Set();
  const queue = [[start]];
  visited.add(start);

  while (queue.length > 0) {
    const path = queue.shift();
    const node = path[path.length - 1];

    for (const neighbor of (adjMap[node] || [])) {
      if (visited.has(neighbor)) continue;
      const newPath = [...path, neighbor];
      if (neighbor === end) return newPath;
      visited.add(neighbor);
      queue.push(newPath);
    }
  }
  return [start, end];
}
