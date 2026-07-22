const OpenAI = require('openai');
const Rubric = require('../models/Rubric');
const EssaySubmission = require('../models/EssaySubmission');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const GRADING_SYSTEM_PROMPT = `You are an expert academic essay grader and writing coach. Your job is to evaluate student essays against a rubric and provide constructive, line-by-line feedback that helps the student improve.

RULES:
1. Score each rubric criterion fairly based on the essay content.
2. Provide line-by-line feedback for EVERY meaningful sentence or paragraph of the essay.
3. Feedback types must be one of: 'praise', 'suggestion', 'correction', 'question'
4. 'praise' — highlight what the student did well.
5. 'suggestion' — recommend improvements without marking as wrong.
6. 'correction' — point out factual errors, grammar mistakes, or structural issues.
7. 'question' — ask a thought-provoking question to deepen understanding.
8. Be encouraging but honest. Never be harsh — always frame corrections constructively.
9. Reference specific rubric criteria in your feedback where relevant.
10. Output ONLY valid JSON matching the provided schema. No markdown, no code fences.

OUTPUT FORMAT:
{
  "overallScore": number (0 to maxScore),
  "overallFeedback": "A concise 2-3 sentence summary of the essay's strengths and areas for improvement.",
  "criterionScores": [
    {
      "criterionName": "string (must match a provided criterion name)",
      "score": number,
      "maxScore": number,
      "feedback": "string — 1-2 sentence explanation of this criterion's score"
    }
  ],
  "lineFeedbacks": [
    {
      "lineIndex": number (0-indexed, corresponding to the paragraph/line index in the essay),
      "originalText": "string (the exact text snippet from the essay)",
      "feedback": "string",
      "type": "praise | suggestion | correction | question",
      "criterionName": "string (which rubric criterion this relates to, or empty string if general)"
    }
  ]
}`;

// ─── Rubric CRUD ────────────────────────────────────────────────

exports.createRubric = async (req, res) => {
  try {
    const { title, description, subject, className, maxScore, criteria, createdBy } = req.body;

    if (!title || !subject || !className) {
      return res.status(400).json({ success: false, message: 'title, subject, and className are required.' });
    }

    const rubric = await Rubric.create({
      title: title.trim(),
      description: description || '',
      subject: subject.trim(),
      className: className.trim(),
      maxScore: maxScore || 100,
      criteria: Array.isArray(criteria) ? criteria : [],
      createdBy: createdBy || 'admin'
    });

    return res.status(201).json({ success: true, data: rubric });
  } catch (err) {
    console.error('createRubric error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create rubric.' });
  }
};

exports.getRubrics = async (req, res) => {
  try {
    const { subject, className } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (className) filter.className = className;

    const rubrics = await Rubric.find(filter).sort({ updatedAt: -1 });
    return res.status(200).json({ success: true, data: rubrics });
  } catch (err) {
    console.error('getRubrics error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch rubrics.' });
  }
};

exports.getRubric = async (req, res) => {
  try {
    const rubric = await Rubric.findById(req.params.id);
    if (!rubric) {
      return res.status(404).json({ success: false, message: 'Rubric not found.' });
    }
    return res.status(200).json({ success: true, data: rubric });
  } catch (err) {
    console.error('getRubric error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch rubric.' });
  }
};

exports.updateRubric = async (req, res) => {
  try {
    const rubric = await Rubric.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!rubric) {
      return res.status(404).json({ success: false, message: 'Rubric not found.' });
    }
    return res.status(200).json({ success: true, data: rubric });
  } catch (err) {
    console.error('updateRubric error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update rubric.' });
  }
};

exports.deleteRubric = async (req, res) => {
  try {
    const rubric = await Rubric.findByIdAndDelete(req.params.id);
    if (!rubric) {
      return res.status(404).json({ success: false, message: 'Rubric not found.' });
    }
    return res.status(200).json({ success: true, message: 'Rubric deleted.' });
  } catch (err) {
    console.error('deleteRubric error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete rubric.' });
  }
};

// ─── Essay Submission & Grading ─────────────────────────────────

exports.submitAndGrade = async (req, res) => {
  try {
    const { essayText, studentName, className, subject, chapterTitle, rubricId } = req.body;

    if (!essayText || !essayText.trim()) {
      return res.status(400).json({ success: false, message: 'essayText is required.' });
    }
    if (!className || !subject || !rubricId) {
      return res.status(400).json({ success: false, message: 'className, subject, and rubricId are required.' });
    }

    const rubric = await Rubric.findById(rubricId);
    if (!rubric) {
      return res.status(404).json({ success: false, message: 'Rubric not found.' });
    }

    // Create pending submission
    const submission = await EssaySubmission.create({
      essayText: essayText.trim(),
      studentName: studentName || 'Anonymous',
      className: className.trim(),
      subject: subject.trim(),
      chapterTitle: chapterTitle || '',
      rubricId: rubric._id,
      rubricTitle: rubric.title,
      maxScore: rubric.maxScore,
      status: 'pending'
    });

    // Build the rubric description for the prompt
    const rubricDescription = rubric.criteria.map((c, i) => {
      const levels = c.levels.map(l => `    - ${l.label} (${l.score} pts): ${l.description}`).join('\n');
      return `${i + 1}. ${c.name} (weight: ${c.weight}%)\n   ${c.description}\n   Scoring levels:\n${levels}`;
    }).join('\n\n');

    const paragraphs = essayText.trim().split('\n').filter(p => p.trim().length > 0);
    const numberedEssay = paragraphs.map((p, i) => `[${i}] ${p}`).join('\n');

    const userPrompt = `ESSAY TO GRADE:
${numberedEssay}

RUBRIC: ${rubric.title} (Max Score: ${rubric.maxScore})
${rubricDescription}

Please grade this essay using the rubric above. Score each criterion, provide line-by-line feedback for all paragraphs, and give an overall summary. Return ONLY the JSON object.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: GRADING_SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.4,
      max_tokens: 8192,
      response_format: { type: 'json_object' }
    });

    const raw = completion.choices[0].message.content.trim();
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (parseErr) {
      submission.status = 'error';
      await submission.save();
      return res.status(500).json({ success: false, message: 'Failed to parse AI grading response.', submissionId: submission._id });
    }

    // Map criterion scores
    const criterionScores = (parsed.criterionScores || []).map(cs => {
      const matchedCriterion = rubric.criteria.find(c => c.name === cs.criterionName);
      return {
        criterionId: matchedCriterion ? matchedCriterion._id : null,
        criterionName: cs.criterionName || 'Unknown',
        score: Math.min(Math.max(Number(cs.score) || 0, 0), Number(cs.maxScore) || 10),
        maxScore: Number(cs.maxScore) || (matchedCriterion ? matchedCriterion.weight : 10),
        feedback: cs.feedback || '',
        weight: matchedCriterion ? matchedCriterion.weight : 10
      };
    });

    // Update submission with results
    submission.overallScore = Math.min(Math.max(Number(parsed.overallScore) || 0, 0), rubric.maxScore);
    submission.criterionScores = criterionScores;
    submission.lineFeedbacks = (parsed.lineFeedbacks || []).map(lf => ({
      lineIndex: Number(lf.lineIndex) || 0,
      originalText: String(lf.originalText || '').slice(0, 500),
      feedback: String(lf.feedback || ''),
      type: ['praise', 'suggestion', 'correction', 'question'].includes(lf.type) ? lf.type : 'suggestion',
      criterionName: lf.criterionName || ''
    }));
    submission.overallFeedback = parsed.overallFeedback || '';
    submission.status = 'graded';
    submission.gradedAt = new Date();
    await submission.save();

    return res.status(200).json({ success: true, data: submission });
  } catch (error) {
    console.error('submitAndGrade error:', error);

    if (error.status === 401) {
      return res.status(500).json({ success: false, message: 'Invalid OpenAI API key.' });
    }
    if (error.status === 429) {
      return res.status(429).json({ success: false, message: 'OpenAI rate limit exceeded. Please try again later.' });
    }

    return res.status(500).json({ success: false, message: 'Server error while grading essay.' });
  }
};

exports.getSubmissions = async (req, res) => {
  try {
    const { className, subject, rubricId } = req.query;
    const filter = {};
    if (className) filter.className = className;
    if (subject) filter.subject = subject;
    if (rubricId) filter.rubricId = rubricId;

    const submissions = await EssaySubmission.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);
    return res.status(200).json({ success: true, data: submissions });
  } catch (err) {
    console.error('getSubmissions error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch submissions.' });
  }
};

exports.getSubmission = async (req, res) => {
  try {
    const submission = await EssaySubmission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }
    return res.status(200).json({ success: true, data: submission });
  } catch (err) {
    console.error('getSubmission error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch submission.' });
  }
};

exports.deleteSubmission = async (req, res) => {
  try {
    const submission = await EssaySubmission.findByIdAndDelete(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }
    return res.status(200).json({ success: true, message: 'Submission deleted.' });
  } catch (err) {
    console.error('deleteSubmission error:', err);
    return res.status(500).json({ success: false, message: 'Failed to delete submission.' });
  }
};
