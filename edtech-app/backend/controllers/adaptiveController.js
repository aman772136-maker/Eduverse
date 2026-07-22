const OpenAI = require('openai');
const StudentProfile = require('../models/StudentProfile');
const LearningSession = require('../models/LearningSession');
const CognitiveAssessment = require('../models/CognitiveAssessment');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const PHYSICS_TOPICS = {
  'Classical Mechanics': [
    'Newton\'s Laws of Motion',
    'Work, Energy and Power',
    'Rotational Motion',
    'Gravitation',
    'Oscillations and Waves',
    'Friction and Elasticity'
  ],
  'Thermodynamics': [
    'Heat and Temperature',
    'Laws of Thermodynamics',
    'Kinetic Theory of Gases',
    'Entropy and Heat Engines'
  ],
  'Electromagnetism': [
    'Electrostatics',
    'Current Electricity',
    'Magnetic Effects of Current',
    'Electromagnetic Induction',
    'Alternating Current'
  ],
  'Optics': [
    'Ray Optics',
    'Wave Optics',
    'Reflection and Refraction',
    'Lenses and Mirrors'
  ],
  'Modern Physics': [
    'Dual Nature of Matter',
    'Atoms and Nuclei',
    'Semiconductor Electronics',
    'Nuclear Physics'
  ]
};

const DIFFICULTY_LEVELS = {
  Beginner: { timeWeight: 1.5, concepts: 1, options: true },
  Intermediate: { timeWeight: 1.0, concepts: 2, options: true },
  Advanced: { timeWeight: 0.7, concepts: 3, options: true }
};

function analyzeCognitiveGaps(profile, sessionAnswers) {
  const gapMap = {};

  sessionAnswers.forEach(answer => {
    const key = `${answer.topic}::${answer.subtopic}`;
    if (!gapMap[key]) {
      gapMap[key] = { topic: answer.topic, subtopic: answer.subtopic, attempts: 0, correct: 0, totalTime: 0 };
    }
    gapMap[key].attempts++;
    if (answer.isCorrect) gapMap[key].correct++;
    gapMap[key].totalTime += answer.timeTaken || 0;
  });

  const gaps = [];
  Object.values(gapMap).forEach(gap => {
    const accuracy = gap.correct / gap.attempts;
    const avgTime = gap.totalTime / gap.attempts;
    let severity = 'none';

    if (accuracy < 0.3) severity = 'severe';
    else if (accuracy < 0.5) severity = 'moderate';
    else if (accuracy < 0.7) severity = 'mild';

    if (avgTime > 60) severity = severity === 'none' ? 'mild' : severity;

    gaps.push({
      topic: gap.topic,
      subtopic: gap.subtopic,
      confidence: accuracy,
      attempts: gap.attempts,
      correct: gap.correct,
      lastPracticed: new Date(),
      gapSeverity: severity
    });
  });

  return gaps;
}

function determineAdaptiveDifficulty(profile, recentPerformance) {
  if (recentPerformance.length < 3) return profile.currentDifficulty;

  const recentAccuracy = recentPerformance.slice(-5).filter(a => a.isCorrect).length / Math.min(recentPerformance.length, 5);

  if (recentAccuracy >= 0.85 && profile.currentDifficulty !== 'Advanced') {
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    const idx = levels.indexOf(profile.currentDifficulty);
    return levels[Math.min(idx + 1, 2)];
  }

  if (recentAccuracy <= 0.4 && profile.currentDifficulty !== 'Beginner') {
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    const idx = levels.indexOf(profile.currentDifficulty);
    return levels[Math.max(idx - 1, 0)];
  }

  return profile.currentDifficulty;
}

function generateProblemSetPrompt(profile, topic, difficulty, count, gaps) {
  const weakTopics = gaps.filter(g => g.gapSeverity === 'severe' || g.gapSeverity === 'moderate')
    .map(g => `${g.topic} - ${g.subtopic} (confidence: ${(g.confidence * 100).toFixed(0)}%)`);

  const topicList = PHYSICS_TOPICS[topic] || [];
  const focusSubtopics = weakTopics.length > 0
    ? weakTopics.slice(0, 3).join(', ')
    : topicList.join(', ');

  return `You are an expert physics tutor creating adaptive problem sets for a student.

STUDENT PROFILE:
- Current difficulty level: ${difficulty}
- Total problems attempted: ${profile.totalProblemsAttempted}
- Overall accuracy: ${profile.totalProblemsAttempted > 0 ? ((profile.totalCorrect / profile.totalProblemsAttempted) * 100).toFixed(1) : 50}%
- Weak areas requiring focus: ${focusSubtopics || 'None identified yet'}

TOPIC: ${topic}
DIFFICULTY: ${difficulty}
NUMBER OF PROBLEMS: ${count}

RULES:
1. Generate physics problems appropriate for the ${difficulty} level.
2. Focus on conceptual understanding, not just formula application.
3. Include real-world scenarios where possible.
4. Each problem must have exactly 4 options (A, B, C, D) with one correct answer.
5. Provide detailed step-by-step solutions.
6. Include the physics concept/subtopic each problem tests.
7. Assign a visualization type to each problem (projectile, force, circuit, wave, spring).
8. Assign a difficulty score from 0.1 to 1.0.
9. Output ONLY valid JSON.

OUTPUT FORMAT:
{
  "problems": [
    {
      "id": 1,
      "question": "String - problem statement",
      "options": ["A", "B", "C", "D"],
      "correct_option": "A",
      "explanation": "Step-by-step solution",
      "concept": "String - physics concept tested",
      "subtopic": "String - specific subtopic",
      "visualization_type": "projectile|force|circuit|wave|spring",
      "difficulty_score": 0.5,
      "formula_hint": "String - relevant formula",
      "real_world_application": "String - real-world context"
    }
  ]
}`;
}

exports.getOrCreateProfile = async (req, res) => {
  try {
    const { studentId, name, className } = req.body;

    if (!studentId || !name || !className) {
      return res.status(400).json({ success: false, message: 'studentId, name, and className are required.' });
    }

    let profile = await StudentProfile.findOne({ studentId });
    if (!profile) {
      profile = await StudentProfile.create({ studentId, name, className });
    }

    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error('getOrCreateProfile error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.generateAdaptiveProblems = async (req, res) => {
  try {
    const { studentId, topic, numProblems } = req.body;

    if (!studentId || !topic) {
      return res.status(400).json({ success: false, message: 'studentId and topic are required.' });
    }

    const profile = await StudentProfile.findOne({ studentId });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const count = Math.min(Math.max(parseInt(numProblems, 10) || 5, 1), 10);

    const recentSession = await LearningSession.findOne({ studentId }).sort({ startedAt: -1 });
    const recentAnswers = recentSession ? recentSession.answers : [];

    const difficulty = determineAdaptiveDifficulty(profile, recentAnswers);
    const gaps = profile.cognitiveGaps || [];

    const userPrompt = generateProblemSetPrompt(profile, topic, difficulty, count, gaps);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: 'You are an expert physics tutor. Output ONLY valid JSON. No markdown, no code fences.' },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 4096,
      response_format: { type: 'json_object' }
    });

    const raw = completion.choices[0].message.content.trim();
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return res.status(500).json({ success: false, message: 'Failed to parse AI response.' });
    }

    const problems = Array.isArray(parsed) ? parsed : parsed.problems;
    if (!Array.isArray(problems) || problems.length === 0) {
      return res.status(500).json({ success: false, message: 'AI returned no problems.' });
    }

    const validated = problems.map((p, idx) => ({
      id: idx + 1,
      question: String(p.question || ''),
      options: Array.isArray(p.options) && p.options.length === 4 ? p.options.map(String) : ['A', 'B', 'C', 'D'],
      correct_option: ['A', 'B', 'C', 'D'].includes(p.correct_option) ? p.correct_option : 'A',
      explanation: String(p.explanation || ''),
      concept: String(p.concept || topic),
      subtopic: String(p.subtopic || 'General'),
      visualization_type: ['projectile', 'force', 'circuit', 'wave', 'spring'].includes(p.visualization_type) ? p.visualization_type : 'projectile',
      difficulty_score: typeof p.difficulty_score === 'number' ? Math.min(Math.max(p.difficulty_score, 0.1), 1.0) : 0.5,
      formula_hint: String(p.formula_hint || ''),
      real_world_application: String(p.real_world_application || '')
    }));

    const session = await LearningSession.create({
      studentId,
      topicFocus: topic,
      difficultyRange: [difficulty],
      totalQuestions: validated.length
    });

    return res.status(200).json({
      success: true,
      data: {
        problems: validated,
        sessionId: session._id,
        adaptedDifficulty: difficulty,
        gapAnalysis: gaps.filter(g => g.gapSeverity !== 'none').slice(0, 5)
      }
    });
  } catch (error) {
    console.error('generateAdaptiveProblems error:', error);
    if (error.status === 401) {
      return res.status(500).json({ success: false, message: 'Invalid OpenAI API key.' });
    }
    if (error.status === 429) {
      return res.status(429).json({ success: false, message: 'Rate limit exceeded. Try again later.' });
    }
    return res.status(500).json({ success: false, message: 'Server error generating adaptive problems.' });
  }
};

exports.submitAnswers = async (req, res) => {
  try {
    const { studentId, sessionId, answers } = req.body;

    if (!studentId || !sessionId || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'studentId, sessionId, and answers array are required.' });
    }

    const profile = await StudentProfile.findOne({ studentId });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const session = await LearningSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    session.answers = answers.map(a => ({
      problemId: String(a.problemId),
      topic: a.topic || session.topicFocus,
      subtopic: a.subtopic || 'General',
      difficulty: a.difficulty || 'Intermediate',
      selectedOption: a.selectedOption,
      correctOption: a.correctOption,
      isCorrect: a.selectedOption === a.correctOption,
      timeTaken: a.timeTaken || 0,
      hintsUsed: a.hintsUsed || 0
    }));

    session.correctAnswers = session.answers.filter(a => a.isCorrect).length;
    session.totalQuestions = session.answers.length;
    session.sessionScore = session.totalQuestions > 0 ? (session.correctAnswers / session.totalQuestions) * 100 : 0;
    session.endedAt = new Date();

    const newGaps = analyzeCognitiveGaps(profile, session.answers);
    session.cognitiveGapsIdentified = newGaps.filter(g => g.gapSeverity !== 'none');

    const existingGapMap = {};
    (profile.cognitiveGaps || []).forEach(g => {
      existingGapMap[`${g.topic}::${g.subtopic}`] = g;
    });

    newGaps.forEach(ng => {
      const key = `${ng.topic}::${ng.subtopic}`;
      if (existingGapMap[key]) {
        const existing = existingGapMap[key];
        existing.attempts += ng.attempts;
        existing.correct += ng.correct;
        existing.confidence = existing.attempts > 0 ? existing.correct / existing.attempts : 0;
        existing.lastPracticed = new Date();
        existing.gapSeverity = existing.confidence < 0.3 ? 'severe' : existing.confidence < 0.5 ? 'moderate' : existing.confidence < 0.7 ? 'mild' : 'none';
      } else {
        existingGapMap[key] = ng;
      }
    });

    profile.cognitiveGaps = Object.values(existingGapMap);
    profile.totalProblemsAttempted += session.answers.length;
    profile.totalCorrect += session.correctAnswers;

    const allRecentAnswers = session.answers;
    profile.currentDifficulty = determineAdaptiveDifficulty(profile, allRecentAnswers);

    const weakAreas = profile.cognitiveGaps.filter(g => g.gapSeverity === 'severe' || g.gapSeverity === 'moderate');
    const strongAreas = profile.cognitiveGaps.filter(g => g.confidence >= 0.8);
    profile.weakAreas = [...new Set(weakAreas.map(g => g.subtopic))];
    profile.strengths = [...new Set(strongAreas.map(g => g.subtopic))];

    const recentSessions = await LearningSession.find({ studentId }).sort({ startedAt: -1 }).limit(10);
    let currentStreak = 0;
    for (const s of recentSessions) {
      if (s.sessionScore >= 70) currentStreak++;
      else break;
    }
    profile.currentStreak = currentStreak;
    profile.bestStreak = Math.max(profile.bestStreak, currentStreak);

    profile.lastActivity = new Date();
    profile.sessionHistory.push(session._id);

    await Promise.all([profile.save(), session.save()]);

    const assessment = await CognitiveAssessment.create({
      studentId,
      overallScore: session.sessionScore,
      topicScores: newGaps.map(g => ({
        topic: g.topic,
        subtopic: g.subtopic,
        score: g.confidence * 100,
        confidence: g.confidence,
        attempts: g.attempts,
        trend: 'stable'
      })),
      identifiedGaps: session.cognitiveGapsIdentified.map(g => ({
        topic: g.topic,
        subtopic: g.subtopic,
        severity: g.gapSeverity,
        recommendation: g.gapSeverity === 'severe' ? 'Practice basic concepts' : g.gapSeverity === 'moderate' ? 'Review fundamentals' : 'Continue practicing'
      })),
      recommendedDifficulty: profile.currentDifficulty,
      sessionCount: profile.sessionHistory.length
    });

    const feedback = generatePersonalizedFeedback(session, profile, newGaps);

    return res.status(200).json({
      success: true,
      data: {
        sessionScore: session.sessionScore,
        correctAnswers: session.correctAnswers,
        totalQuestions: session.totalQuestions,
        newDifficulty: profile.currentDifficulty,
        cognitiveGaps: profile.cognitiveGaps.filter(g => g.gapSeverity !== 'none'),
        feedback,
        assessment: {
          overallScore: assessment.overallScore,
          identifiedGaps: assessment.identifiedGaps,
          recommendedDifficulty: assessment.recommendedDifficulty
        },
        profile: {
          totalAttempted: profile.totalProblemsAttempted,
          totalCorrect: profile.totalCorrect,
          currentStreak: profile.currentStreak,
          bestStreak: profile.bestStreak,
          strengths: profile.strengths,
          weakAreas: profile.weakAreas
        }
      }
    });
  } catch (error) {
    console.error('submitAnswers error:', error);
    return res.status(500).json({ success: false, message: 'Server error submitting answers.' });
  }
};

function generatePersonalizedFeedback(session, profile, gaps) {
  const accuracy = session.totalQuestions > 0 ? (session.correctAnswers / session.totalQuestions) * 100 : 0;
  const severeGaps = gaps.filter(g => g.gapSeverity === 'severe');
  const moderateGaps = gaps.filter(g => g.gapSeverity === 'moderate');
  const avgTime = session.answers.reduce((sum, a) => sum + (a.timeTaken || 0), 0) / Math.max(session.answers.length, 1);

  let overall = '';
  if (accuracy >= 90) overall = 'Outstanding performance! You demonstrate strong conceptual understanding.';
  else if (accuracy >= 75) overall = 'Great work! You\'re building solid foundations.';
  else if (accuracy >= 50) overall = 'Good effort! Focus on the areas highlighted below to improve.';
  else overall = 'Don\'t worry! Every expert was once a beginner. Let\'s focus on building your fundamentals.';

  const recommendations = [];
  if (severeGaps.length > 0) {
    recommendations.push(`Priority: Focus on ${severeGaps[0].topic} - ${severeGaps[0].subtopic}. Consider reviewing basic concepts before attempting more problems.`);
  }
  if (moderateGaps.length > 0) {
    recommendations.push(`Improve: ${moderateGaps.map(g => g.subtopic).join(', ')}. Practice more problems in these areas.`);
  }
  if (avgTime > 45) {
    recommendations.push('Time Management: You\'re taking longer than average. Try to identify formulas and concepts more quickly with practice.');
  }
  if (profile.currentStreak >= 3) {
    recommendations.push(`Streak Bonus: You\'re on a ${profile.currentStreak}-question streak! Keep the momentum going.`);
  }

  return { overall, recommendations, accuracy, severeGaps: severeGaps.length, moderateGaps: moderateGaps.length };
}

exports.getStudentProfile = async (req, res) => {
  try {
    const { studentId } = req.params;
    const profile = await StudentProfile.findOne({ studentId });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const recentSessions = await LearningSession.find({ studentId })
      .sort({ startedAt: -1 })
      .limit(10)
      .select('topicFocus sessionScore totalQuestions correctAnswers startedAt cognitiveGapsIdentified');

    const recentAssessments = await CognitiveAssessment.find({ studentId })
      .sort({ assessmentDate: -1 })
      .limit(5)
      .select('overallScore topicScores identifiedGaps recommendedDifficulty assessmentDate');

    return res.status(200).json({
      success: true,
      data: {
        profile,
        recentSessions,
        recentAssessments
      }
    });
  } catch (error) {
    console.error('getStudentProfile error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};

exports.getPhysicsTopics = async (req, res) => {
  return res.status(200).json({ success: true, data: PHYSICS_TOPICS });
};

exports.getCognitiveGaps = async (req, res) => {
  try {
    const { studentId } = req.params;
    const profile = await StudentProfile.findOne({ studentId });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found.' });
    }

    const gaps = (profile.cognitiveGaps || [])
      .sort((a, b) => {
        const severityOrder = { severe: 0, moderate: 1, mild: 2, none: 3 };
        return severityOrder[a.gapSeverity] - severityOrder[b.gapSeverity];
      });

    return res.status(200).json({
      success: true,
      data: {
        gaps,
        totalAttempted: profile.totalProblemsAttempted,
        overallAccuracy: profile.totalProblemsAttempted > 0
          ? ((profile.totalCorrect / profile.totalProblemsAttempted) * 100).toFixed(1)
          : 50
      }
    });
  } catch (error) {
    console.error('getCognitiveGaps error:', error);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
};
