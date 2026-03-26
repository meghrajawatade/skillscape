const router = require('express').Router();
const { getSkills, addSkill, updateSkill, deleteSkill, getSkillTaxonomy } = require('../controllers/skillController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getSkills);
router.get('/taxonomy', auth, getSkillTaxonomy);
router.post('/', auth, addSkill);
router.put('/:id', auth, updateSkill);
router.delete('/:id', auth, deleteSkill);

module.exports = router;
