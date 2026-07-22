const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const VALID_SUBJECTS = ['English', 'Science', 'Maths', 'Social Science'];
const VALID_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

const SYSTEM_PROMPT = `You are an expert academic tutor specializing in creating high-quality assessments for students. Your goal is to generate challenging, accurate, and educational quiz questions based on the provided curriculum content.

RULES:
1. Generate questions strictly based on the provided curriculum context.
2. Each question must have exactly 4 options (A, B, C, D).
3. Exactly one option must be correct.
4. The explanation must briefly explain why the correct option is right and why the others are wrong.
5. Science questions: Focus on conceptual understanding and application, not just rote memorization.
6. English questions: Focus on grammar, vocabulary in context, and literary analysis.
7. Output ONLY a valid JSON object with a "questions" key. No markdown, no code fences, no extra text.

OUTPUT FORMAT:
{
  "questions": [
    {
      "id": 1,
      "question": "String",
      "options": ["A", "B", "C", "D"],
      "correct_option": "A",
      "explanation": "Brief explanation of why A is correct and B, C, D are wrong."
    }
  ]
}`;

exports.generateQuiz = async (req, res) => {
  try {
    const { curriculum_context, subject, difficulty, num_questions } = req.body;

    if (!curriculum_context || !curriculum_context.trim()) {
      return res.status(400).json({ success: false, message: 'curriculum_context is required.' });
    }

    if (!subject || !VALID_SUBJECTS.includes(subject)) {
      return res.status(400).json({
        success: false,
        message: `subject must be one of: ${VALID_SUBJECTS.join(', ')}`
      });
    }

    if (!difficulty || !VALID_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: `difficulty must be one of: ${VALID_DIFFICULTIES.join(', ')}`
      });
    }

    const count = Math.min(Math.max(parseInt(num_questions, 10) || 5, 1), 10);

    const userPrompt = `Subject: ${subject}
Difficulty: ${difficulty}
Number of questions: ${count}

CURRICULUM CONTEXT:
${curriculum_context.trim()}

Generate exactly ${count} quiz questions based on the above context. Return ONLY the JSON object.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4096,
      response_format: { type: 'json_object' }
    });

    const raw = completion.choices[0].message.content.trim();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to parse AI response. Please try again.'
      });
    }

    const questions = Array.isArray(parsed) ? parsed : parsed.questions;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(500).json({
        success: false,
        message: 'AI returned no questions. Please try again.'
      });
    }

    const validated = questions.map((q, idx) => ({
      id: idx + 1,
      question: String(q.question || ''),
      options: Array.isArray(q.options) && q.options.length === 4
        ? q.options.map(String)
        : ['Option A', 'Option B', 'Option C', 'Option D'],
      correct_option: ['A', 'B', 'C', 'D'].includes(q.correct_option) ? q.correct_option : 'A',
      explanation: String(q.explanation || '')
    }));

    return res.status(200).json({ success: true, data: { questions: validated } });
  } catch (error) {
    console.error('generateQuiz error:', error);

    if (error.status === 401) {
      return res.status(500).json({
        success: false,
        message: 'Invalid OpenAI API key. Please set OPENAI_API_KEY in your .env file.'
      });
    }
    if (error.status === 429) {
      return res.status(429).json({
        success: false,
        message: 'OpenAI rate limit exceeded. Please try again later.'
      });
    }

    return res.status(500).json({ success: false, message: 'Server error while generating quiz.' });
  }
};
