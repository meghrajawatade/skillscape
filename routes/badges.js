const router = require('express').Router();
const { getAllBadges } = require('../controllers/badgeController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getAllBadges);

module.exports = router;
