const router = require('express').Router();
const { getAllCareers, getCareerGraph, findPath } = require('../controllers/careerController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getAllCareers);
router.get('/graph', auth, getCareerGraph);
router.get('/path/:targetId', auth, findPath);

module.exports = router;
