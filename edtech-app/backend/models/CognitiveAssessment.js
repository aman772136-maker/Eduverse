const mongoose = require('mongoose');

const topicScoreSchema = new mongoose.Schema({
  topic: { type: String, required: true },
  subtopic: { type: String, required: true },
  score: { type: Number, min: 0, max: 100, default: 50 },
  confidence: { type: Number, min: 0, max: 1, default: 0.5 },
  attempts: { type: Number, default: 0 },
  trend: { type: String, enum: ['improving', 'declining', 'stable'], default: 'stable' }
}, { _id: false });

const cognitiveAssessmentSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  assessmentDate: { type: Date, default: Date.now },
  overallScore: { type: Number, min: 0, max: 100, default: 50 },
  topicScores: { type: [topicScoreSchema], default: [] },
  identifiedGaps: [{
    topic: String,
    subtopic: String,
    severity: String,
    recommendation: String
  }],
  recommendedDifficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  learningStyle: { type: String, enum: ['visual', 'analytical', 'kinesthetic', 'mixed'], default: 'mixed' },
  sessionCount: { type: Number, default: 0 }
}, { timestamps: true });

cognitiveAssessmentSchema.index({ studentId: 1, assessmentDate: -1 });

module.exports = mongoose.model('CognitiveAssessment', cognitiveAssessmentSchema);
