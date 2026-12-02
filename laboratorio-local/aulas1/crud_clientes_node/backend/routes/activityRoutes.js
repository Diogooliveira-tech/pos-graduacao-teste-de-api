const express = require('express');
const router = express.Router();
const activityController = require('../controller/activityController');
const { validateBody, validateId } = require('../middleware/validation');
router.param('id', validateId);

router.get('/', activityController.getAllActivities);
router.get('/:id', activityController.getActivitiesById);
router.post('/', validateBody(['titulo', 'descricao']), activityController.createActivity);
router.delete('/:id', activityController.deleteActivity);
router.put('/:id', validateBody(['titulo', 'descricao']), activityController.updateActivity);

module.exports = router;
