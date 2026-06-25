/* Storage layer: localStorage-backed "database" for the demo. */
const DB_KEYS = {
  users: 'cm_users',
  questions: 'cm_questions',
  quizzes: 'cm_quizzes',
  attempts: 'cm_attempts',
  session: 'cm_session',
  seeded: 'cm_seeded_v1'
};

function uid(prefix) {
  return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function readDb(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function writeDb(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

const DB = {
  getUsers() { return readDb(DB_KEYS.users); },
  saveUsers(v) { writeDb(DB_KEYS.users, v); },
  getQuestions() { return readDb(DB_KEYS.questions); },
  saveQuestions(v) { writeDb(DB_KEYS.questions, v); },
  getQuizzes() { return readDb(DB_KEYS.quizzes); },
  saveQuizzes(v) { writeDb(DB_KEYS.quizzes, v); },
  getAttempts() { return readDb(DB_KEYS.attempts); },
  saveAttempts(v) { writeDb(DB_KEYS.attempts, v); },

  findUserByEmail(email) {
    return this.getUsers().find(u => u.email.toLowerCase() === String(email).toLowerCase());
  },
  addUser(user) {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
    return user;
  },

  addQuestion(q) {
    const list = this.getQuestions();
    list.push(q);
    this.saveQuestions(list);
    return q;
  },
  updateQuestion(q) {
    const list = this.getQuestions().map(x => x.id === q.id ? q : x);
    this.saveQuestions(list);
  },
  deleteQuestion(id) {
    this.saveQuestions(this.getQuestions().filter(x => x.id !== id));
  },
  getQuestion(id) {
    return this.getQuestions().find(x => x.id === id);
  },

  addQuiz(quiz) {
    const list = this.getQuizzes();
    list.push(quiz);
    this.saveQuizzes(list);
    return quiz;
  },
  updateQuiz(quiz) {
    const list = this.getQuizzes().map(x => x.id === quiz.id ? quiz : x);
    this.saveQuizzes(list);
  },
  deleteQuiz(id) {
    this.saveQuizzes(this.getQuizzes().filter(x => x.id !== id));
  },
  getQuiz(id) {
    return this.getQuizzes().find(x => x.id === id);
  },

  addAttempt(att) {
    const list = this.getAttempts();
    list.push(att);
    this.saveAttempts(list);
    return att;
  },
  updateAttempt(att) {
    const list = this.getAttempts().map(x => x.id === att.id ? att : x);
    this.saveAttempts(list);
  },
  getAttempt(id) {
    return this.getAttempts().find(x => x.id === id);
  },
  getAttemptsForQuiz(quizId) {
    return this.getAttempts().filter(a => a.quizId === quizId);
  },
  getAttemptsForUser(userId) {
    return this.getAttempts().filter(a => a.userId === userId);
  }
};

function seedIfNeeded() {
  if (localStorage.getItem(DB_KEYS.seeded)) return;

  const users = [
    { id: uid('u'), name: 'Admin', email: 'admin@demo.com', password: 'admin123', role: 'admin' },
    { id: uid('u'), name: 'Alice Johnson', email: 'alice@demo.com', password: 'student123', role: 'student' },
    { id: uid('u'), name: 'Bob Smith', email: 'bob@demo.com', password: 'student123', role: 'student' }
  ];
  DB.saveUsers(users);

  const q1 = { id: uid('q'), type: 'mc', text: 'What is the capital of France?', points: 1, category: 'Geography',
    options: [{ id: 'a', text: 'Paris' }, { id: 'b', text: 'Berlin' }, { id: 'c', text: 'Rome' }, { id: 'd', text: 'Madrid' }],
    correctOptionIds: ['a'], media: null };
  const q2 = { id: uid('q'), type: 'tf', text: 'The sun rises in the west.', points: 1, category: 'General',
    options: [{ id: 'a', text: 'True' }, { id: 'b', text: 'False' }], correctOptionIds: ['b'], media: null };
  const q3 = { id: uid('q'), type: 'mr', text: 'Which of these are prime numbers?', points: 2, category: 'Math',
    options: [{ id: 'a', text: '2' }, { id: 'b', text: '4' }, { id: 'c', text: '7' }, { id: 'd', text: '9' }],
    correctOptionIds: ['a', 'c'], media: null };
  const q4 = { id: uid('q'), type: 'short', text: 'What does "HTTP" stand for (abbreviation only)?', points: 1, category: 'Tech',
    acceptableAnswers: ['HyperText Transfer Protocol'], media: null };
  const q5 = { id: uid('q'), type: 'essay', text: 'Explain the importance of unit testing in software development.', points: 5, category: 'Tech', media: null };
  const q6 = { id: uid('q'), type: 'matching', text: 'Match the country to its capital.', points: 3, category: 'Geography',
    pairs: [{ left: 'Japan', right: 'Tokyo' }, { left: 'Italy', right: 'Rome' }, { left: 'Egypt', right: 'Cairo' }], media: null };

  DB.saveQuestions([q1, q2, q3, q4, q5, q6]);

  const quiz = {
    id: uid('quiz'),
    name: 'General Knowledge Sample Quiz',
    description: 'A short sample quiz covering general topics.',
    questionIds: [q1.id, q2.id, q3.id, q4.id],
    settings: {
      passMark: 60,
      timeLimitMinutes: 10,
      availableFrom: '',
      availableTo: '',
      maxAttempts: 2,
      randomQuestionOrder: false,
      randomAnswerOrder: false,
      certificateEnabled: true
    },
    accessType: 'all',
    linkPassword: '',
    published: true,
    createdBy: users[0].id,
    createdAt: new Date().toISOString()
  };
  DB.saveQuizzes([quiz]);
  DB.saveAttempts([]);

  localStorage.setItem(DB_KEYS.seeded, '1');
}

/* Additive seed: adds the MC-only mock quiz even for browsers that were
   seeded by an earlier version of this app, so it always shows up. */
function seedMockMcQuizIfNeeded() {
  const MOCK_QUIZ_NAME = 'Multiple Choice Practice Quiz';
  if (DB.getQuizzes().some(q => q.name === MOCK_QUIZ_NAME)) return;

  const users = DB.getUsers();
  const admin = users.find(u => u.role === 'admin') || users[0];

  const mq1 = { id: uid('q'), type: 'mc', text: 'Which planet is known as the Red Planet?', points: 1, category: 'Science',
    options: [{ id: 'a', text: 'Venus' }, { id: 'b', text: 'Mars' }, { id: 'c', text: 'Jupiter' }, { id: 'd', text: 'Saturn' }],
    correctOptionIds: ['b'], media: null };
  const mq2 = { id: uid('q'), type: 'mc', text: 'What is 7 x 8?', points: 1, category: 'Math',
    options: [{ id: 'a', text: '54' }, { id: 'b', text: '56' }, { id: 'c', text: '58' }, { id: 'd', text: '64' }],
    correctOptionIds: ['b'], media: null };
  const mq3 = { id: uid('q'), type: 'mc', text: 'Which language runs natively in a web browser?', points: 1, category: 'Tech',
    options: [{ id: 'a', text: 'Python' }, { id: 'b', text: 'JavaScript' }, { id: 'c', text: 'C++' }, { id: 'd', text: 'Java' }],
    correctOptionIds: ['b'], media: null };
  const mq4 = { id: uid('q'), type: 'mc', text: 'What is the largest ocean on Earth?', points: 1, category: 'Geography',
    options: [{ id: 'a', text: 'Atlantic' }, { id: 'b', text: 'Indian' }, { id: 'c', text: 'Pacific' }, { id: 'd', text: 'Arctic' }],
    correctOptionIds: ['c'], media: null };
  const mq5 = { id: uid('q'), type: 'mc', text: 'How many continents are there?', points: 1, category: 'Geography',
    options: [{ id: 'a', text: '5' }, { id: 'b', text: '6' }, { id: 'c', text: '7' }, { id: 'd', text: '8' }],
    correctOptionIds: ['c'], media: null };

  const newQuestions = [mq1, mq2, mq3, mq4, mq5];
  DB.saveQuestions(DB.getQuestions().concat(newQuestions));

  const mockQuiz = {
    id: uid('quiz'),
    name: MOCK_QUIZ_NAME,
    description: 'A straightforward multiple-choice quiz for quick testing. Unlimited attempts, no time limit.',
    questionIds: newQuestions.map(q => q.id),
    settings: {
      passMark: 60,
      timeLimitMinutes: 0,
      availableFrom: '',
      availableTo: '',
      maxAttempts: 0,
      randomQuestionOrder: false,
      randomAnswerOrder: false,
      certificateEnabled: true
    },
    accessType: 'all',
    linkPassword: '',
    published: true,
    createdBy: admin ? admin.id : 'system',
    createdAt: new Date().toISOString()
  };
  DB.saveQuizzes(DB.getQuizzes().concat([mockQuiz]));
}

seedIfNeeded();
seedMockMcQuizIfNeeded();
