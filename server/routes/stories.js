import { firestoreStories } from '../firestore.js';

export function registerStoryRoutes(app, guard) {
  const storyId = (value) => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value);
  const cleanStory = (body = {}) => ({
    title: String(body.title || '')
      .trim()
      .slice(0, 100),
    who: String(body.who || '').slice(0, 500),
    what: String(body.what || '').slice(0, 2000),
    where: String(body.where || '').slice(0, 500),
    when: String(body.when || '').slice(0, 300),
    meaning: String(body.meaning || '').slice(0, 2000),
    tags: Array.isArray(body.tags)
      ? body.tags
          .filter((tag) => typeof tag === 'string')
          .slice(0, 8)
          .map((tag) => tag.slice(0, 35))
      : [],
  });
  app.get('/api/stories', guard, async (req, res, next) => {
    try {
      res.json(await firestoreStories.list(req.session.user.id));
    } catch (error) {
      next(error);
    }
  });
  app.put('/api/stories/:id', guard, async (req, res, next) => {
    if (!storyId(req.params.id)) return res.status(400).json({ error: 'Invalid story ID' });
    const data = cleanStory(req.body);
    if (!data.title) return res.status(400).json({ error: 'Story title required' });
    try {
      await firestoreStories.save(req.session.user.id, req.params.id, data);
      res.json({ id: req.params.id, ...data });
    } catch (error) {
      next(error);
    }
  });
  app.delete('/api/stories/:id', guard, async (req, res, next) => {
    if (!storyId(req.params.id)) return res.status(400).json({ error: 'Invalid story ID' });
    try {
      await firestoreStories.remove(req.session.user.id, req.params.id);
      res.json({ ok: true });
    } catch (error) {
      next(error);
    }
  });

}
