const mongoose = require('mongoose');

const answerRecordSchema = new mongoose.Schema({
  problemId: { type: String, required: true },
  topic: { type: String, required: true },
  subtopic: { type: String, required: true },
  difficulty: { type: String, required: true },
  selectedOption: { type: String },
  correctOption: { type: String, required: true },
  isCorrect: { type: Boolean, required: true },
  timeTaken: { type: Number, default: 0 },
  hintsUsed: { type: Number, default: 0 }
}, { _id: false });

const learningSessionSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
  answers: { type: [answerRecordSchema], default: [] },
  topicFocus: { type: String, required: true },
  difficultyRange: { type: [String], default: ['Beginner'] },
  totalQuestions: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 },
  averageTime: { type: Number, default: 0 },
  cognitiveGapsIdentified: [{
    topic: String,
    subtopic: String,
    severity: String
  }],
  sessionScore: { type: Number, default: 0 },
  adaptiveAdjustments: { type: Number, default: 0 }
}, { timestamps: true });

learningSessionSchema.index({ studentId: 1, startedAt: -1 });

module.exports = mongoose.model('LearningSession', learningSessionSchema);
