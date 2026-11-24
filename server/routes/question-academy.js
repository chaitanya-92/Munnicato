import crypto from 'node:crypto';
import { firestoreQuestionAcademy } from '../firestore.js';
import { gradeVerifiedQuestion } from '../question-grading.js';
import { BUILTIN_QUESTIONS } from '../../src/config/questionAcademy.js';

export function registerQuestionAcademyRoutes(app, guard) {
  const academyId = (value) =>
    typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{2,79}$/i.test(value);
  const academyString = (value, max = 400) =>
    String(value ?? '')
      .trim()
      .slice(0, max);
  const academyTypes = new Set(['communication', 'multiple-choice', 'fill-blank', 'expression']);
  const academyDifficulty = new Set(['Foundation', 'Intermediate', 'Advanced']);
  function cleanAcademyImport(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input))
      throw new Error('Question must be an object.');
    const text = academyString(input.text, 650);
    const title = academyString(input.title, 110) || text.slice(0, 90);
    if (text.length < 9) throw new Error('Question text must contain at least nine characters.');
    const type = academyTypes.has(input.type) ? input.type : 'communication';
    const source = academyString(input.source, 90) || 'Manual import';
    const options = Array.isArray(input.options)
      ? [
          ...new Set(
            input.options
              .slice(0, 6)
              .map((choice) => academyString(choice, 180))
              .filter(Boolean),
          ),
        ]
      : [];
    if (type === 'multiple-choice' && options.length < 2)
      throw new Error('Multiple-choice questions require at least two options.');
    const topic = academyString(input.topic, 95) || 'Imported questions';
    const category = academyString(input.category, 65) || 'Communication';
    const difficulty = academyDifficulty.has(input.difficulty) ? input.difficulty : 'Foundation';
    // Content-based IDs prevent duplicate imports even when the file name or
    // source label changes. User-supplied answer metadata is retained but never
    // treated as an official answer key without explicit verification metadata.
    const normalized = [type, text.toLowerCase().replace(/\s+/g, ' ')].join('|');
    const id =
      'import-' + crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 32);
    const sourceType =
      input.sourceType === 'ai'
        ? 'ai'
        : input.sourceType === 'grammar-book'
          ? 'grammar-book'
          : 'import';
    const answerKey =
      typeof input.answerKey === 'string' ? academyString(input.answerKey, 180) || null : null;
    const verificationSource = academyString(input.verificationSource, 150) || null;
    const keyVerified = Boolean(answerKey && input.keyVerified === true && verificationSource);
    const collections = ['Question Library'];
    if (sourceType === 'grammar-book') collections.push('Grammar Book');
    if (sourceType === 'ai') collections.push('AI-Generated Questions');
    return {
      id,
      title,
      text,
      type,
      topic,
      category,
      difficulty,
      source,
      sourceType,
      options,
      date: null,
      answerKey,
      keyVerified,
      verificationSource: keyVerified ? verificationSource : null,
      explanation: academyString(input.explanation, 1200) || null,
      relatedMaterial: academyString(input.relatedMaterial, 200) || null,
      collections,
    };
  }
  app.get('/api/question-academy', guard, async (req, res, next) => {
    try {
      res
        .set('Cache-Control', 'no-store')
        .json(await firestoreQuestionAcademy.list(req.session.user.id));
    } catch (error) {
      next(error);
    }
  });
  app.patch('/api/question-academy/:id', guard, async (req, res, next) => {
    if (!academyId(req.params.id)) return res.status(400).json({ error: 'Invalid question ID.' });
    const { bookmarked, draft } = req.body || {};
    if (bookmarked !== undefined && typeof bookmarked !== 'boolean')
      return res.status(400).json({ error: 'Bookmark must be boolean.' });
    if (draft !== undefined && (typeof draft !== 'string' || draft.length > 2500))
      return res.status(400).json({ error: 'Draft exceeds 2,500 characters.' });
    if (bookmarked === undefined && draft === undefined)
      return res.status(400).json({ error: 'No supported question preference.' });
    try {
      const changes = {};
      if (bookmarked !== undefined) changes.bookmarked = bookmarked;
      if (draft !== undefined) changes.draft = draft;
      res
        .set('Cache-Control', 'no-store')
        .json(
          await firestoreQuestionAcademy.savePreference(
            req.session.user.id,
            req.params.id,
            changes,
          ),
        );
    } catch (error) {
      next(error);
    }
  });
  app.post('/api/question-academy/:id/attempts', guard, async (req, res, next) => {
    if (!academyId(req.params.id)) return res.status(400).json({ error: 'Invalid question ID.' });
    const response = req.body?.response;
    if (typeof response !== 'string' || !response.trim() || response.length > 2500)
      return res.status(400).json({ error: 'Provide a response of at most 2,500 characters.' });
    try {
      const question =
        BUILTIN_QUESTIONS.find((item) => item.id === req.params.id) ||
        (await firestoreQuestionAcademy.question(req.session.user.id, req.params.id));
      if (!question) return res.status(404).json({ error: 'Question not found in your library.' });
      const result = gradeVerifiedQuestion(question, response);
      res
        .status(201)
        .set('Cache-Control', 'no-store')
        .json(
          await firestoreQuestionAcademy.addAttempt(
            req.session.user.id,
            req.params.id,
            response.trim(),
            result,
          ),
        );
    } catch (error) {
      next(error);
    }
  });
  app.get('/api/question-academy/:id/attempts', guard, async (req, res, next) => {
    if (!academyId(req.params.id)) return res.status(400).json({ error: 'Invalid question ID.' });
    try {
      res
        .set('Cache-Control', 'no-store')
        .json(await firestoreQuestionAcademy.attempts(req.session.user.id, req.params.id));
    } catch (error) {
      next(error);
    }
  });
  app.post('/api/question-academy/import', guard, async (req, res, next) => {
    const rows = req.body?.questions;
    if (!Array.isArray(rows) || rows.length < 1 || rows.length > 35)
      return res.status(400).json({ error: 'Import between one and 35 questions at a time.' });
    let clean;
    try {
      clean = [
        ...new Map(
          rows.map((question) => {
            const parsed = cleanAcademyImport(question);
            return [parsed.id, parsed];
          }),
        ).values(),
      ];
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
    try {
      res
        .status(201)
        .set('Cache-Control', 'no-store')
        .json(await firestoreQuestionAcademy.import(req.session.user.id, clean));
    } catch (error) {
      next(error);
    }
  });
}
