import { firestorePreferences } from '../firestore.js';
import {
  validateLearningSettings,
  normalizeLearningSettings,
} from '../../src/config/learningNudges.js';

export function registerSettingsRoutes(app, guard) {
  app.get('/api/settings', guard, async (req, res, next) => {
    try {
      res
        .set('Cache-Control', 'no-store')
        .json(
          normalizeLearningSettings(await firestorePreferences.getLearning(req.session.user.id)),
        );
    } catch (error) {
      next(error);
    }
  });
  app.put('/api/settings', guard, async (req, res, next) => {
    let clean;
    try {
      clean = validateLearningSettings(req.body);
    } catch (error) {
      return res.status(400).json({ error: error.message, code: 'INVALID_LEARNING_SETTINGS' });
    }
    try {
      await firestorePreferences.saveLearning(req.session.user.id, clean);
      res.set('Cache-Control', 'no-store').json(clean);
    } catch (error) {
      next(error);
    }
  });
}
