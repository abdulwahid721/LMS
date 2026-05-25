const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes require authentication
router.use(authenticateToken);

router.get('/', caseController.getAllCases);
router.get('/my-tasks', caseController.getMyTasks);
router.get('/:id', caseController.getCaseById);
router.post('/', caseController.createCase);
router.put('/:id/status', caseController.updateCaseStatus);

// Tasks
router.post('/tasks', caseController.createTask);
router.put('/tasks/:id/status', caseController.updateTaskStatus);

// Documents
router.post('/documents', upload.single('file'), caseController.uploadDocument);

module.exports = router;
