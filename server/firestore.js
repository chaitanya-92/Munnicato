import { initializeApp, cert, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function firebaseConfigured() {
  return Boolean(
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS,
  );
}

let cached;
export function database() {
  if (cached) return cached;
  if (!firebaseConfigured())
    throw new Error(
      'Firebase is not configured: set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS',
    );
  const options = {};
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    let serviceAccount;
    try {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON');
    }
    options.credential = cert(serviceAccount);
    options.projectId = process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id;
  } else {
    options.credential = applicationDefault();
    if (process.env.FIREBASE_PROJECT_ID) options.projectId = process.env.FIREBASE_PROJECT_ID;
  }
  const app =
    getApps().find((a) => a.name === 'munnicato-server') ||
    initializeApp(options, 'munnicato-server');
  cached = getFirestore(app);
  return cached;
}

function collection(userId) {
  if (!userId || typeof userId !== 'string') throw Error('Missing user ID');
  return database().collection('users').doc(userId).collection('recordings');
}

function userDocument(userId) {
  if (!userId || typeof userId !== 'string') throw new Error('Missing user ID');
  return database().collection('users').doc(userId);
}

export const firestoreLearning = {
  async get(userId, date) {
    const snapshot = await userDocument(userId).collection('dailyLearning').doc(date).get();
    return snapshot.exists
      ? snapshot.data()
      : { date, practicedWords: [], questionPracticed: false };
  },
  async save(userId, date, data) {
    await userDocument(userId).collection('dailyLearning').doc(date).set(
      {
        date,
        practicedWords: data.practicedWords,
        questionPracticed: data.questionPracticed,
        updatedAt: new Date().toISOString(),
      },
      { merge: true },
    );
  },
  async pinAcademyQueue(userId, date, proposedIds) {
    const ref = userDocument(userId).collection('dailyLearning').doc(date);
    return database().runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      const existing = snapshot.data()?.academyQuestionIds;
      if (Array.isArray(existing) && existing.length) return existing;
      transaction.set(
        ref,
        {
          date,
          academyQuestionIds: proposedIds,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      );
      return proposedIds;
    });
  },
};

/** Account-owned Question Academy records; no unverified answer scoring. */
export const firestoreQuestionAcademy = {
  async list(userId) {
    const base = userDocument(userId);
    const [questions, progress] = await Promise.all([
      base.collection('questionLibrary').limit(400).get(),
      base.collection('questionProgress').limit(500).get(),
    ]);
    return {
      questions: questions.docs.map((doc) => ({ ...doc.data(), id: doc.id })),
      progress: Object.fromEntries(progress.docs.map((doc) => [doc.id, doc.data()])),
    };
  },
  async savePreference(userId, questionId, changes) {
    const ref = userDocument(userId).collection('questionProgress').doc(questionId);
    await ref.set({ ...changes, updatedAt: new Date().toISOString() }, { merge: true });
    const value = await ref.get();
    return { id: questionId, ...value.data() };
  },
  async question(userId, questionId) {
    const snap = await userDocument(userId).collection('questionLibrary').doc(questionId).get();
    return snap.exists ? { id: snap.id, ...snap.data() } : null;
  },
  async addAttempt(userId, questionId, response, result) {
    const base = userDocument(userId).collection('questionProgress').doc(questionId);
    const attempt = base.collection('attempts').doc();
    const createdAt = new Date().toISOString();
    const grading = {
      correctness: result?.correctness ?? null,
      referenceAnswer: result?.referenceAnswer ?? null,
      explanation: result?.explanation ?? null,
      verificationSource: result?.verificationSource ?? null,
    };
    const transaction = database().batch();
    transaction.create(attempt, { response, createdAt, ...grading, feedback: null });
    transaction.set(
      base,
      {
        completed: true,
        attemptCount: FieldValue.increment(1),
        lastAttemptAt: createdAt,
        lastCorrect: grading.correctness,
        updatedAt: createdAt,
        draft: '',
      },
      { merge: true },
    );
    await transaction.commit();
    const progress = await base.get();
    return {
      attempt: { id: attempt.id, response, createdAt, ...grading, feedback: null },
      progress: { id: questionId, ...progress.data() },
    };
  },
  async attempts(userId, questionId) {
    const snapshots = await userDocument(userId)
      .collection('questionProgress')
      .doc(questionId)
      .collection('attempts')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();
    return snapshots.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  },
  async import(userId, questions) {
    const ref = userDocument(userId).collection('questionLibrary');
    const batch = database().batch();
    const entries = [];
    for (const question of questions) {
      const document = ref.doc(question.id);
      const existing = await document.get();
      if (existing.exists) continue;
      batch.create(document, { ...question, createdAt: new Date().toISOString() });
      entries.push(question);
    }
    if (entries.length) await batch.commit();
    return {
      inserted: entries.length,
      duplicates: questions.length - entries.length,
      questions: entries,
    };
  },
};

export const firestoreStories = {
  async list(userId) {
    const snapshot = await userDocument(userId)
      .collection('storyBank')
      .orderBy('updatedAt', 'desc')
      .limit(100)
      .get();
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  },
  async save(userId, id, data) {
    await userDocument(userId)
      .collection('storyBank')
      .doc(id)
      .set({
        ...data,
        updatedAt: new Date().toISOString(),
      });
  },
  async remove(userId, id) {
    await userDocument(userId).collection('storyBank').doc(id).delete();
  },
};

/** Account-scoped app preferences. Originals remain private in their own Drive. */
export const firestorePreferences = {
  async getLearning(userId) {
    const snapshot = await userDocument(userId).collection('preferences').doc('learning').get();
    return snapshot.exists ? snapshot.data() : {};
  },
  async saveLearning(userId, settings) {
    await userDocument(userId)
      .collection('preferences')
      .doc('learning')
      .set({ ...settings, updatedAt: new Date().toISOString() });
  },
};

export const firestoreLibrary = {
  async recordings(userId) {
    const snap = await collection(userId).orderBy('createdAt', 'desc').limit(500).get();
    return snap.docs.map((doc) => doc.data());
  },
  async recording(userId, id) {
    if (!idPattern.test(id)) return null;
    const snap = await collection(userId).doc(id).get();
    return snap.exists ? snap.data() : null;
  },
  async add(userId, record) {
    if (!idPattern.test(record?.id)) throw Error('Invalid recording ID');
    await collection(userId).doc(record.id).create(record);
  },
  async update(userId, id, changes) {
    if (!idPattern.test(id)) return null;
    const ref = collection(userId).doc(id);
    const timestamp = new Date().toISOString();
    return database().runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) return null;
      transaction.update(ref, { ...changes, updatedAt: timestamp });
      return { ...snapshot.data(), ...changes, updatedAt: timestamp };
    });
  },
  async remove(userId, id) {
    if (!idPattern.test(id)) return false;
    await collection(userId).doc(id).delete();
    return true;
  },
};
