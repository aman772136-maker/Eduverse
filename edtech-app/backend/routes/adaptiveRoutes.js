const express = require('express');
const router = express.Router();
const {
  getOrCreateProfile,
  generateAdaptiveProblems,
  submitAnswers,
  getStudentProfile,
  getPhysicsTopics,
  getCognitiveGaps
} = require('../controllers/adaptiveController');

router.post('/profile', getOrCreateProfile);
router.get('/profile/:studentId', getStudentProfile);
router.post('/generate', generateAdaptiveProblems);
router.post('/submit', submitAnswers);
router.get('/topics', getPhysicsTopics);
router.get('/gaps/:studentId', getCognitiveGaps);

module.exports = router;
