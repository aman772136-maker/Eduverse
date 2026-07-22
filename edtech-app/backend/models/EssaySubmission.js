const mongoose = require('mongoose');

const lineFeedbackSchema = new mongoose.Schema({
  lineIndex: { type: Number, required: true },
  originalText: { type: String, required: true },
  feedback: { type: String, required: true },
  type: { type: String, enum: ['praise', 'suggestion', 'correction', 'question'], default: 'suggestion' },
  criterionName: { type: String, default: '' }
}, { _id: false });

const criterionScoreSchema = new mongoose.Schema({
  criterionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  criterionName: { type: String, required: true },
  score: { type: Number, required: true },
  maxScore: { type: Number, required: true },
  feedback: { type: String, default: '' },
  weight: { type: Number, default: 10 }
}, { _id: false });

const essaySubmissionSchema = new mongoose.Schema({
  essayText: { type: String, required: true },
  studentName: { type: String, default: 'Anonymous' },
  className: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  chapterTitle: { type: String, default: '' },
  rubricId: { type: mongoose.Schema.Types.ObjectId, ref: 'Rubric', required: true },
  rubricTitle: { type: String, required: true },
  overallScore: { type: Number, default: 0 },
  maxScore: { type: Number, default: 100 },
  criterionScores: { type: [criterionScoreSchema], default: [] },
  lineFeedbacks: { type: [lineFeedbackSchema], default: [] },
  overallFeedback: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'graded', 'error'], default: 'pending' },
  gradedAt: { type: Date },
  timeSpentSeconds: { type: Number, default: 0 }
}, { timestamps: true });

essaySubmissionSchema.index({ class: 1, subject: 1 });
essaySubmissionSchema.index({ rubricId: 1 });
essaySubmissionSchema.index({ createdAt: -1 });

module.exports = mongoose.model('EssaySubmission', essaySubmissionSchema);
