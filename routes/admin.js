const router = require('express').Router();
const { getUsers, toggleUserStatus, getAnalytics, addCareerPath, deleteCareerPath } = require('../controllers/adminController');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/users', auth, adminOnly, getUsers);
router.put('/users/:id/toggle', auth, adminOnly, toggleUserStatus);
router.get('/analytics', auth, adminOnly, getAnalytics);
router.post('/careers', auth, adminOnly, addCareerPath);
router.delete('/careers/:id', auth, adminOnly, deleteCareerPath);

module.exports = router;
