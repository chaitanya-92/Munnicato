import { firestoreLearning } from '../firestore.js';

export function registerDailyLearningRoutes(app, guard) {
  const validDate = (date) =>
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(new Date(date + 'T12:00:00Z').getTime()) &&
    new Date(date + 'T12:00:00Z').toISOString().startsWith(date);

  app.get('/api/daily-learning/:date', guard, async (req, res, next) => {
    if (!validDate(req.params.date))
      return res.status(400).json({ error: 'Invalid practice date' });
    try {
      res.json(await firestoreLearning.get(req.session.user.id, req.params.date));
    } catch (error) {
      next(error);
    }
  });
  app.put('/api/daily-learning/:date', guard, async (req, res, next) => {
    if (!validDate(req.params.date))
      return res.status(400).json({ error: 'Invalid practice date' });
    const words = req.body?.practicedWords;
    if (
      !Array.isArray(words) ||
      words.length > 200 ||
      words.some((word) => typeof word !== 'string' || word.length > 40) ||
      typeof req.body?.questionPracticed !== 'boolean'
    ) {
      return res.status(400).json({ error: 'Invalid daily practice status' });
    }
    try {
      const clean = {
        practicedWords: [...new Set(words.map((word) => word.trim().toLowerCase()))],
        questionPracticed: req.body.questionPracticed,
      };
      await firestoreLearning.save(req.session.user.id, req.params.date, clean);
      res.json({ date: req.params.date, ...clean });
    } catch (error) {
      next(error);
    }
  });

  // Question Academy: source-of-truth is the existing daily skills + these
  // account-scoped imports and submissions. Auth, size and ownership enforced.
  // Reuse the existing dailyLearning document for account-wide stable selection.
  // A transaction preserves the first selection for an entire calendar day.
  app.post('/api/daily-learning/:date/academy-queue', guard, async (req, res, next) => {
    if (!validDate(req.params.date))
      return res.status(400).json({ error: 'Invalid practice date.' });
    const ids = req.body?.questionIds;
    if (
      !Array.isArray(ids) ||
      ids.length < 1 ||
      ids.length > 6 ||
      ids.some((id) => typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{2,79}$/i.test(id)) ||
      new Set(ids).size !== ids.length
    )
      return res.status(400).json({ error: 'Provide one to six unique question IDs.' });
    try {
      const questionIds = await firestoreLearning.pinAcademyQueue(
        req.session.user.id,
        req.params.date,
        ids,
      );
      res.set('Cache-Control', 'no-store').json({ date: req.params.date, questionIds });
    } catch (error) {
      next(error);
    }
  });
}
