const router = require('express').Router();
const { generateTimeline, getTimelines, updateMilestone } = require('../controllers/timelineController');
const { auth } = require('../middleware/auth');

router.post('/generate', auth, generateTimeline);
router.get('/', auth, getTimelines);
router.put('/:timelineId/milestone/:milestoneIndex', auth, updateMilestone);

module.exports = router;
