const mongoose = require('mongoose');

const rubricCriterionSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  weight: { type: Number, min: 0, max: 100, default: 10 },
  levels: [{
    label: { type: String, required: true },
    score: { type: Number, required: true },
    description: { type: String, default: '' }
  }]
}, { _id: true });

const rubricSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  subject: { type: String, required: true, trim: true },
  className: { type: String, required: true, trim: true },
  maxScore: { type: Number, default: 100 },
  criteria: { type: [rubricCriterionSchema], default: [] },
  createdBy: { type: String, default: 'admin' }
}, { timestamps: true });

rubricSchema.index({ subject: 1, className: 1 });

module.exports = mongoose.model('Rubric', rubricSchema);
