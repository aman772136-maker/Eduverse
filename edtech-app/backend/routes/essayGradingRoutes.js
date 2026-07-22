const express = require('express');
const router = express.Router();
const {
  createRubric,
  getRubrics,
  getRubric,
  updateRubric,
  deleteRubric,
  submitAndGrade,
  getSubmissions,
  getSubmission,
  deleteSubmission
} = require('../controllers/essayGradingController');

// Rubric CRUD
router.post('/rubrics', createRubric);
router.get('/rubrics', getRubrics);
router.get('/rubrics/:id', getRubric);
router.put('/rubrics/:id', updateRubric);
router.delete('/rubrics/:id', deleteRubric);

// Essay grading
router.post('/grade', submitAndGrade);
router.get('/submissions', getSubmissions);
router.get('/submissions/:id', getSubmission);
router.delete('/submissions/:id', deleteSubmission);

module.exports = router;
