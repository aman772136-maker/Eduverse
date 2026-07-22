const mongoose = require('mongoose');

const cognitiveGapSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  subtopic: { type: String, required: true },
  confidence: { type: Number, min: 0, max: 1, default: 0.5 },
  attempts: { type: Number, default: 0 },
  correct: { type: Number, default: 0 },
  lastPracticed: { type: Date, default: Date.now },
  gapSeverity: { type: String, enum: ['none', 'mild', 'moderate', 'severe'], default: 'none' }
}, { _id: false });

const studentProfileSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  cognitiveGaps: { type: [cognitiveGapSchema], default: [] },
  totalProblemsAttempted: { type: Number, default: 0 },
  totalCorrect: { type: Number, default: 0 },
  currentStreak: { type: Number, default: 0 },
  bestStreak: { type: Number, default: 0 },
  currentDifficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  sessionHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LearningSession' }],
  strengths: [{ type: String }],
  weakAreas: [{ type: String }],
  lastActivity: { type: Date, default: Date.now }
}, { timestamps: true });

studentProfileSchema.index({ studentId: 1 });
studentProfileSchema.index({ className: 1 });

module.exports = mongoose.model('StudentProfile', studentProfileSchema);
