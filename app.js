/**
 * BrainBurst - Core JavaScript Engine
 * Implements App State, Web Audio Synthesizer, Confetti Canvas, Custom Quiz Builder, and LocalStorage Highscores
 */

// ================= PRESET QUIZ DATA =================
const PRESET_QUIZZES = [
  {
    id: 'web-dev',
    title: 'Frontend & Web Dev',
    description: 'HTML5, CSS layout systems, modern JavaScript, scopes, and Web Standards.',
    icon: '💻',
    questions: [
      {
        question: 'Which of the following is true about "const" declarations in JavaScript?',
        options: [
          'The variable cannot be reassigned, but properties of an object it references can be mutated.',
          'The variable is block-scoped and its values are entirely immutable.',
          'It is hoisted and initialized to undefined similar to var.',
          'It can be redeclared within the same scope without error.'
        ],
        answer: 0,
        explanation: 'Variables declared with "const" cannot be reassigned, but the values they reference (such as objects or arrays) are still mutable.'
      },
      {
        question: 'What is the primary purpose of the CSS property "backdrop-filter"?',
        options: [
          'It applies graphical filters to the background of an element behind its padding box.',
          'It applies graphical filters to the area behind an element (e.g., blur, saturation).',
          'It masks the backface visibility of elements when rotated in 3D space.',
          'It forces GPU hardware acceleration for background canvas rendering.'
        ],
        answer: 1,
        explanation: '"backdrop-filter" lets you apply effects (like blur or color shifting) to the content behind an element, forming the basis of glassmorphism.'
      },
      {
        question: 'Which HTML5 element represents self-contained, reusable composition content?',
        options: [
          '<section>',
          '<aside>',
          '<article>',
          '<main>'
        ],
        answer: 2,
        explanation: 'The <article> element is intended to represent self-contained, independent compositions (e.g., forum posts, newspaper articles).'
      },
      {
        question: 'What does the "defer" attribute do when loading an external script element?',
        options: [
          'Executes the script immediately while pausing HTML parser parsing.',
          'Downloads the script in parallel and executes it as soon as it finishes downloading.',
          'Downloads the script in parallel and executes it only after the HTML document is fully parsed.',
          'Delays download of the script until the user triggers an interactive input event.'
        ],
        answer: 2,
        explanation: 'The "defer" attribute tells the browser to download the script in the background and run it after HTML parsing is fully done, preserving order.'
      },
      {
        question: 'What is the purpose of the "key" prop in React lists?',
        options: [
          'It binds keyboard event listeners directly to the DOM nodes.',
          'It encrypts state updates for transmission to server logs.',
          'It helps React identify which items have changed, been added, or been removed.',
          'It accesses the underlying DOM node element of a component directly.'
        ],
        answer: 2,
        explanation: 'React uses keys to track which list elements are modified, inserted, or deleted, avoiding redundant renders and preserving state.'
      }
    ]
  },
  {
    id: 'space-science',
    title: 'Science & Cosmos',
    description: 'Astronomical mysteries, physics constants, and chemical elements.',
    icon: '🚀',
    questions: [
      {
        question: 'Which planet in our solar system has the most confirmed natural satellites (moons)?',
        options: [
          'Jupiter',
          'Saturn',
          'Uranus',
          'Neptune'
        ],
        answer: 1,
        explanation: 'Saturn leads with over 140 confirmed moons, surpassing Jupiter.'
      },
      {
        question: 'What is the approximate speed of light in a vacuum?',
        options: [
          '343 m/s',
          '150,000 km/s',
          '299,792 km/s',
          '1,080,000 km/s'
        ],
        answer: 2,
        explanation: 'Light travels at approximately 299,792 kilometers per second (about 186,282 miles per second) in a vacuum.'
      },
      {
        question: 'What is the most abundant chemical element in the universe?',
        options: [
          'Oxygen',
          'Hydrogen',
          'Helium',
          'Carbon'
        ],
        answer: 1,
        explanation: 'Hydrogen makes up about 75% of the baryonic mass of the universe, with helium accounting for most of the remaining 25%.'
      },
      {
        question: 'Which subatomic particle is not composed of smaller fundamental components?',
        options: [
          'Proton',
          'Neutron',
          'Electron',
          'Alpha Particle'
        ],
        answer: 2,
        explanation: 'Electrons are leptons, which are fundamental particles. Protons and neutrons are composite particles made of quarks.'
      }
    ]
  },
  {
    id: 'pop-culture',
    title: 'Pop Culture Trivia',
    description: 'Bestselling video games, iconic cinematic records, and music stars.',
    icon: '🎮',
    questions: [
      {
        question: 'Which of these is the bestselling video game of all time as of 2026?',
        options: [
          'Grand Theft Auto V',
          'Tetris',
          'Minecraft',
          'Wii Sports'
        ],
        answer: 2,
        explanation: 'Minecraft leads with over 300 million copies sold across platforms.'
      },
      {
        question: 'Who directed the cinematic masterpiece "Spirited Away"?',
        options: [
          'Mamoru Hosoda',
          'Hayao Miyazaki',
          'Makoto Shinkai',
          'Satoshi Kon'
        ],
        answer: 1,
        explanation: 'Hayao Miyazaki co-founded Studio Ghibli and directed the Oscar-winning film "Spirited Away" (2001).'
      },
      {
        question: 'Which band released the historically influential studio album "The Dark Side of the Moon"?',
        options: [
          'The Beatles',
          'Led Zeppelin',
          'Pink Floyd',
          'Queen'
        ],
        answer: 2,
        explanation: 'Pink Floyd released "The Dark Side of the Moon" in 1973. It remained on billboard charts for a record-breaking 741 weeks.'
      }
    ]
  }
];

// ================= CUSTOM AUDIO SYNTHESIZER =================
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playClick() {
    if (this.muted) return;
    this.init();
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.06);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.06);
  }

  playCorrect() {
    if (this.muted) return;
    this.init();

    const now = this.ctx.currentTime;
    const playTone = (freq, start, duration) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.start(start);
      osc.stop(start + duration);
    };

    // Arpeggio chord root, third, fifth
    playTone(523.25, now, 0.15); // C5
    playTone(659.25, now + 0.08, 0.15); // E5
    playTone(783.99, now + 0.16, 0.25); // G5
  }

  playIncorrect() {
    if (this.muted) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.linearRampToValueAtTime(130, now + 0.45);
    
    // Low pass filter for retro sound
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    
    osc.disconnect(gain);
    osc.connect(filter);
    filter.connect(gain);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    
    osc.start();
    osc.stop(now + 0.5);
  }

  playTicking() {
    if (this.muted) return;
    this.init();
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }

  playTimesUp() {
    if (this.muted) return;
    this.init();

    const now = this.ctx.currentTime;
    const playBuzz = (freq, start) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.setValueAtTime(0, start + 0.2);
      osc.start(start);
      osc.stop(start + 0.25);
    };

    playBuzz(110, now);
    playBuzz(110, now + 0.1);
  }

  playVictory() {
    if (this.muted) return;
    this.init();

    const now = this.ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50]; // C Major scale
    
    scale.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + (idx * 0.08));
      
      gain.gain.setValueAtTime(0.12, now + (idx * 0.08));
      gain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.08) + 0.25);
      
      osc.start(now + (idx * 0.08));
      osc.stop(now + (idx * 0.08) + 0.25);
    });
  }
}

const sounds = new SoundEffects();

// ================= CONFETTI CANVAS EFFECT =================
class ConfettiEffect {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.animationId = null;
    this.colors = ['#8b5cf6', '#d946ef', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
    
    // Resize listener
    window.addEventListener('resize', () => {
      if (this.canvas.width > 0) this.resizeCanvas();
    });
  }

  resizeCanvas() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = box.width;
    this.canvas.height = box.height;
  }

  init() {
    this.resizeCanvas();
    this.particles = [];
    const particleCount = 140;
    
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * -100 - 20,
        size: Math.random() * 6 + 4,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        speedX: Math.random() * 4 - 2,
        speedY: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 10 - 5
      });
    }
  }

  start() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    this.init();
    this.animate();
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    let activeParticles = 0;
    
    this.particles.forEach(p => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;
      
      // Wind drift drift
      p.speedX += Math.sin(p.y / 20) * 0.05;

      if (p.y < this.canvas.height) {
        activeParticles++;
        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        this.ctx.restore();
      }
    });

    if (activeParticles > 0) {
      this.animationId = requestAnimationFrame(() => this.animate());
    } else {
      this.stop();
    }
  }
}

let confetti = null;

// Helper to escape HTML tags to prevent XSS and rendering breakages
function escapeHTML(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
}

// ================= STATE MANAGEMENT AND ORCHESTRATION =================
const app = {
  // Config state configs
  categories: [...PRESET_QUIZZES],
  currentQuiz: null,
  currentQuestions: [],
  currentIndex: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  answers: [], // Stores user answers: { questionIdx, selectedIdx, correctIdx, timeTaken }
  
  // Timer configs
  timerLimit: 15,
  timeRemaining: 15,
  timerInterval: null,
  questionStartTime: null,
  totalTimeTaken: 0,

  // Customizer Question Tracker
  customizerQuestions: [],

  init() {
    confetti = new ConfettiEffect('confetti-canvas');
    
    // Load local custom quizzes
    this.loadCustomQuizzes();
    this.renderCategoryGrid();
    this.setupListeners();
    this.loadLeaderboard();
    this.initTheme();
  },

  initTheme() {
    const savedTheme = localStorage.getItem('bb_selected_theme') || 'default';
    this.setTheme(savedTheme);
  },

  setTheme(themeName) {
    // Remove old classes
    document.body.classList.remove('theme-amber', 'theme-aurora', 'theme-light');
    
    // Add new class if needed
    if (themeName !== 'default') {
      document.body.classList.add(`theme-${themeName}`);
    }
    
    // Save selection
    localStorage.setItem('bb_selected_theme', themeName);
    
    // Update active state visual indicators on buttons
    const btns = document.querySelectorAll('.theme-btn');
    btns.forEach(btn => {
      if (btn.dataset.theme === themeName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  },

  loadCustomQuizzes() {
    const list = localStorage.getItem('bb_custom_quizzes');
    if (list) {
      try {
        const parsed = JSON.parse(list);
        // Append unique custom quizzes to dynamic category list
        parsed.forEach(q => {
          this.categories.push(q);
        });
      } catch (e) {
        console.error('Failed parsing custom quizzes from local storage', e);
      }
    }
  },

  saveCustomQuiz(quiz) {
    const list = localStorage.getItem('bb_custom_quizzes');
    let quizzes = [];
    if (list) {
      try {
        quizzes = JSON.parse(list);
      } catch(e) {}
    }
    quizzes.push(quiz);
    localStorage.setItem('bb_custom_quizzes', JSON.stringify(quizzes));
    
    // Push updates to primary list
    this.categories.push(quiz);
    this.renderCategoryGrid();
  },

  renderCategoryGrid() {
    const grid = document.getElementById('categories-grid');
    grid.innerHTML = '';

    this.categories.forEach(cat => {
      const card = document.createElement('div');
      card.className = 'category-card';
      card.dataset.id = cat.id;

      card.innerHTML = `
        <span class="q-count">${cat.questions.length} Qs</span>
        <div class="category-icon">${cat.icon || '💡'}</div>
        <h3>${cat.title}</h3>
        <p>${cat.description || 'Custom trivia created by you.'}</p>
      `;

      card.addEventListener('click', () => {
        sounds.playClick();
        this.selectCategory(cat.id);
      });

      grid.appendChild(card);
    });
  },

  selectCategory(catId) {
    const cat = this.categories.find(c => c.id === catId);
    if (!cat) return;

    this.currentQuiz = cat;
    // Deep copy questions so we can randomize options or maintain state safely
    this.currentQuestions = JSON.parse(JSON.stringify(cat.questions));
    
    // Start Quiz
    this.startQuiz();
  },

  setupListeners() {
    // Sound Toggle
    const soundBtn = document.getElementById('btn-toggle-sound');
    soundBtn.addEventListener('click', () => {
      sounds.muted = !sounds.muted;
      document.querySelector('.icon-sound-on').classList.toggle('hidden', sounds.muted);
      document.querySelector('.icon-sound-off').classList.toggle('hidden', !sounds.muted);
      
      // Initialize Context if turned on
      if (!sounds.muted) sounds.init();
      sounds.playClick();
    });

    // Customizer Navigation controls
    const customizeTriggerBtn = document.getElementById('btn-customizer-trigger');
    customizeTriggerBtn.addEventListener('click', () => {
      sounds.playClick();
      this.openCustomizer();
    });

    document.getElementById('btn-cancel-customizer').addEventListener('click', () => {
      sounds.playClick();
      this.showScreen('screen-welcome');
    });

    document.getElementById('btn-add-custom-question').addEventListener('click', () => {
      sounds.playClick();
      this.addCustomizerQuestionCard();
    });

    document.getElementById('btn-save-custom-quiz').addEventListener('click', () => {
      this.handleSaveCustomQuiz();
    });

    // Leaderboard HUD controls
    document.getElementById('btn-show-scores').addEventListener('click', () => {
      sounds.playClick();
      this.openLeaderboardModal();
    });

    document.getElementById('btn-close-leaderboard').addEventListener('click', () => {
      sounds.playClick();
      this.closeLeaderboardModal();
    });

    document.getElementById('btn-close-leaderboard-foot').addEventListener('click', () => {
      sounds.playClick();
      this.closeLeaderboardModal();
    });

    document.getElementById('btn-clear-leaderboard').addEventListener('click', () => {
      if (confirm('Are you sure you want to clear all leaderboard entries?')) {
        sounds.playClick();
        localStorage.removeItem('bb_leaderboard');
        this.loadLeaderboard();
      }
    });

    // Quiz Navigation Controls
    document.getElementById('btn-skip').addEventListener('click', () => {
      sounds.playClick();
      this.handleSkipQuestion();
    });

    const nextBtn = document.getElementById('btn-next');
    nextBtn.addEventListener('click', () => {
      sounds.playClick();
      this.handleNextQuestion();
    });

    // Results Actions Actions
    document.getElementById('btn-retry').addEventListener('click', () => {
      sounds.playClick();
      this.selectCategory(this.currentQuiz.id);
    });

    document.getElementById('btn-review').addEventListener('click', () => {
      sounds.playClick();
      this.renderReviewScreen();
    });

    document.getElementById('btn-results-home').addEventListener('click', () => {
      sounds.playClick();
      confetti.stop();
      this.showScreen('screen-welcome');
    });

    document.getElementById('btn-review-back').addEventListener('click', () => {
      sounds.playClick();
      this.showScreen('screen-results');
    });

    // Submit leaderboard form
    document.getElementById('btn-save-score').addEventListener('click', () => {
      sounds.playClick();
      this.submitScoreToLeaderboard();
    });

    // Theme Switchers
    const themeBtns = document.querySelectorAll('.theme-btn');
    themeBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        sounds.playClick();
        const selectedTheme = e.currentTarget.dataset.theme;
        this.setTheme(selectedTheme);
      });
    });
  },

  showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(s => s.classList.remove('active'));
    
    const activeScreen = document.getElementById(screenId);
    activeScreen.classList.add('active');
  },

  // ================= QUIZ PLAY ENGINE =================
  startQuiz() {
    // Reset configurations variables
    this.currentIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.answers = [];
    this.totalTimeTaken = 0;
    
    // Tag title update
    document.getElementById('quiz-category-tag').textContent = this.currentQuiz.title;
    document.getElementById('score-live-hud').textContent = 'Score: 0';
    
    this.showScreen('screen-quiz');
    this.loadQuestion(0);
  },

  loadQuestion(index) {
    clearInterval(this.timerInterval);
    
    const q = this.currentQuestions[index];
    
    // Update tracker
    document.getElementById('current-question-num').textContent = index + 1;
    document.getElementById('total-questions-num').textContent = this.currentQuestions.length;
    
    // Render text
    document.getElementById('question-text').textContent = q.question;
    
    // Render choice options
    const container = document.getElementById('options-container');
    container.innerHTML = '';

    // Clear feedback state
    const feedback = document.getElementById('feedback-panel');
    feedback.classList.add('hidden');
    feedback.classList.remove('correct-theme', 'incorrect-theme');

    // Controls reset
    document.getElementById('btn-skip').style.display = 'block';
    const nextBtn = document.getElementById('btn-next');
    nextBtn.disabled = true;
    nextBtn.classList.add('disabled');

    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `
        <span class="option-letter">${letters[idx]}</span>
        <span class="option-content"></span>
      `;
      btn.querySelector('.option-content').textContent = opt;
      
      btn.addEventListener('click', () => {
        sounds.playClick();
        this.selectOption(idx);
      });

      container.appendChild(btn);
    });

    // Start Timer engine clock
    this.timeRemaining = this.timerLimit;
    this.questionStartTime = Date.now();
    this.updateTimerUI();
    
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      this.updateTimerUI();

      if (this.timeRemaining <= 5 && this.timeRemaining > 0) {
        sounds.playTicking();
      }

      if (this.timeRemaining <= 0) {
        clearInterval(this.timerInterval);
        sounds.playTimesUp();
        this.handleTimeout();
      }
    }, 1000);
  },

  updateTimerUI() {
    const bar = document.getElementById('timer-bar');
    const text = document.getElementById('timer-text');

    const percent = (this.timeRemaining / this.timerLimit) * 100;
    bar.style.width = `${percent}%`;
    text.textContent = `${this.timeRemaining}s`;

    // Colors shifts alert
    bar.className = 'timer-bar';
    if (this.timeRemaining <= 5) {
      bar.classList.add('critical');
    } else if (this.timeRemaining <= 9) {
      bar.classList.add('warning');
    }
  },

  selectOption(idx) {
    clearInterval(this.timerInterval);
    
    // Disable selection options
    const options = document.querySelectorAll('.option-btn');
    options.forEach(o => o.disabled = true);

    const q = this.currentQuestions[this.currentIndex];
    const isCorrect = (idx === q.answer);
    const timeTaken = Math.round((Date.now() - this.questionStartTime) / 1000);
    this.totalTimeTaken += timeTaken;

    // Track score bonus
    let points = 0;
    if (isCorrect) {
      points = 100;
      // Time speed bonus up to 50 points
      const speedBonus = Math.max(0, (this.timerLimit - timeTaken) * 3);
      points += speedBonus;
      this.score += Math.round(points);
      
      this.streak++;
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }
      sounds.playCorrect();
      
      options[idx].classList.add('correct');
    } else {
      this.streak = 0;
      sounds.playIncorrect();
      
      options[idx].classList.add('incorrect');
      options[q.answer].classList.add('correct'); // Highlight answer correct option
    }

    // Save user answers history
    this.answers.push({
      questionIdx: this.currentIndex,
      selectedIdx: idx,
      correctIdx: q.answer,
      timeTaken: timeTaken,
      points: points
    });

    // Update Live Score hud
    document.getElementById('score-live-hud').textContent = `Score: ${this.score}`;

    // Display feedback description block
    this.showFeedbackPanel(isCorrect, q.explanation);

    // Swap Next Buttons
    document.getElementById('btn-skip').style.display = 'none';
    const nextBtn = document.getElementById('btn-next');
    nextBtn.disabled = false;
    nextBtn.classList.remove('disabled');
  },

  handleTimeout() {
    const options = document.querySelectorAll('.option-btn');
    options.forEach(o => o.disabled = true);

    const q = this.currentQuestions[this.currentIndex];
    
    // Highlight answer correct option
    options[q.answer].classList.add('correct');
    this.streak = 0;

    // Save timeout record
    this.answers.push({
      questionIdx: this.currentIndex,
      selectedIdx: -1, // Skipped/timeout
      correctIdx: q.answer,
      timeTaken: this.timerLimit,
      points: 0
    });

    this.showFeedbackPanel(false, `Time's up! ${q.explanation}`);

    document.getElementById('btn-skip').style.display = 'none';
    const nextBtn = document.getElementById('btn-next');
    nextBtn.disabled = false;
    nextBtn.classList.remove('disabled');
  },

  handleSkipQuestion() {
    clearInterval(this.timerInterval);
    const q = this.currentQuestions[this.currentIndex];
    this.streak = 0;

    this.answers.push({
      questionIdx: this.currentIndex,
      selectedIdx: -2, // Skipped
      correctIdx: q.answer,
      timeTaken: 0,
      points: 0
    });

    // Move directly onwards
    this.showNextOrComplete();
  },

  showFeedbackPanel(isCorrect, explanation) {
    const feedback = document.getElementById('feedback-panel');
    const badge = document.getElementById('feedback-badge');
    const desc = document.getElementById('feedback-explanation');

    feedback.className = 'feedback-panel';
    if (isCorrect) {
      feedback.classList.add('correct-theme');
      badge.textContent = 'Correct!';
    } else {
      feedback.classList.add('incorrect-theme');
      badge.textContent = this.timeRemaining === 0 ? "Time's Up!" : 'Incorrect!';
    }

    desc.textContent = explanation || '';
    feedback.classList.remove('hidden');
  },

  handleNextQuestion() {
    this.currentIndex++;
    this.showNextOrComplete();
  },

  showNextOrComplete() {
    if (this.currentIndex < this.currentQuestions.length) {
      this.loadQuestion(this.currentIndex);
    } else {
      this.finishQuiz();
    }
  },

  // ================= QUIZ COMPLETE =================
  finishQuiz() {
    this.showScreen('screen-results');
    
    // Compute Score Stats
    const correctCount = this.answers.filter(a => a.selectedIdx === a.correctIdx).length;
    const totalCount = this.currentQuestions.length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
    
    // Set headline statements depending on accuracy levels
    const headline = document.getElementById('results-headline');
    if (accuracy === 100) {
      headline.textContent = 'Brain Genius! ✨';
      sounds.playVictory();
      confetti.start();
    } else if (accuracy >= 80) {
      headline.textContent = 'Outstanding Play! 🏆';
      sounds.playVictory();
      confetti.start();
    } else if (accuracy >= 50) {
      headline.textContent = 'Great Effort!';
      sounds.playVictory();
    } else {
      headline.textContent = 'Nice Try!';
    }

    // Set points stats
    document.getElementById('stat-points').textContent = this.score;
    document.getElementById('stat-correct').textContent = `${correctCount} / ${totalCount}`;
    
    // Average Time speed
    const activeAnswers = this.answers.filter(a => a.selectedIdx >= -1); // excludes skips
    const totalTime = activeAnswers.reduce((sum, item) => sum + item.timeTaken, 0);
    const avgTime = activeAnswers.length > 0 ? (totalTime / activeAnswers.length) : 0;
    document.getElementById('stat-avg-time').textContent = `${avgTime.toFixed(1)}s`;
    
    document.getElementById('stat-streak').textContent = `${this.bestStreak} 🔥`;

    // Render radial percentage score loader circles
    document.getElementById('stat-percentage').textContent = `${accuracy}%`;
    const circle = document.getElementById('radial-progress');
    const radius = circle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (accuracy / 100) * circumference;
    circle.style.strokeDashoffset = offset;

    // Reset default nickname in forms input
    const storedUsername = document.getElementById('input-username').value.trim();
    document.getElementById('nickname-save').value = storedUsername || 'Guest Quizzer';
    
    // Reset submission block availability
    const submitBlock = document.getElementById('leaderboard-submit-form');
    submitBlock.classList.remove('hidden');
    document.getElementById('btn-save-score').textContent = 'Publish Score';
    document.getElementById('btn-save-score').disabled = false;
  },

  // ================= LEADERBOARD SUBMISSION =================
  submitScoreToLeaderboard() {
    const nickInput = document.getElementById('nickname-save');
    const nickname = nickInput.value.trim() || 'Guest';

    const correctCount = this.answers.filter(a => a.selectedIdx === a.correctIdx).length;
    const totalCount = this.currentQuestions.length;
    const accuracy = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const entry = {
      nickname: nickname,
      category: this.currentQuiz.title,
      score: this.score,
      accuracy: accuracy,
      date: new Date().toLocaleDateString()
    };

    let entries = [];
    const saved = localStorage.getItem('bb_leaderboard');
    if (saved) {
      try {
        entries = JSON.parse(saved);
      } catch (e) {}
    }

    entries.push(entry);
    // Sort descending based on points, then accuracy
    entries.sort((a,b) => b.score - a.score || b.accuracy - a.accuracy);
    
    // Restrict list to top 20 rankings to keep performance clean
    entries = entries.slice(0, 20);
    
    localStorage.setItem('bb_leaderboard', JSON.stringify(entries));

    // Show indicator updates
    const saveBtn = document.getElementById('btn-save-score');
    saveBtn.textContent = 'Published! ✓';
    saveBtn.disabled = true;
    
    // Soft delay, open leaderboard modal automatically to trace progress
    setTimeout(() => {
      this.loadLeaderboard();
      this.openLeaderboardModal();
      // Hide submit block inside results
      document.getElementById('leaderboard-submit-form').classList.add('hidden');
    }, 800);
  },

  loadLeaderboard() {
    const body = document.getElementById('leaderboard-body');
    const emptyMsg = document.getElementById('leaderboard-empty');
    body.innerHTML = '';

    const saved = localStorage.getItem('bb_leaderboard');
    let entries = [];
    
    if (saved) {
      try{
        entries = JSON.parse(saved);
      }catch(e){}
    }

    if (entries.length === 0) {
      emptyMsg.classList.remove('hidden');
      return;
    }

    emptyMsg.classList.add('hidden');
    
    entries.forEach((ent, idx) => {
      const tr = document.createElement('tr');
      
      let rankBadge = '';
      if (idx === 0) rankBadge = `<span class="rank-badge rank-1">1</span>`;
      else if (idx === 1) rankBadge = `<span class="rank-badge rank-2">2</span>`;
      else if (idx === 2) rankBadge = `<span class="rank-badge rank-3">3</span>`;
      else rankBadge = `<span class="rank-badge rank-other">${idx + 1}</span>`;

      tr.innerHTML = `
        <td>${rankBadge}</td>
        <td><strong>${ent.nickname}</strong></td>
        <td>${ent.category}</td>
        <td>${ent.score} pts</td>
        <td>${ent.accuracy}%</td>
      `;

      body.appendChild(tr);
    });
  },

  openLeaderboardModal() {
    this.loadLeaderboard();
    document.getElementById('modal-leaderboard').classList.add('active');
  },
  
  closeLeaderboardModal() {
    document.getElementById('modal-leaderboard').classList.remove('active');
  },

  // ================= REVIEW SCREEN CONTROLLER =================
  renderReviewScreen() {
    this.showScreen('screen-review');
    
    const list = document.getElementById('review-list');
    list.innerHTML = '';

    this.answers.forEach((ans, idx) => {
      const q = this.currentQuestions[ans.questionIdx];
      const div = document.createElement('div');
      
      const isCorrect = ans.selectedIdx === ans.correctIdx;
      
      div.className = `review-item ${isCorrect ? 'item-correct' : 'item-incorrect'}`;
      
      // Label selected answer
      let userChoice = 'Skipped / Timeout';
      if (ans.selectedIdx >= 0) {
        userChoice = q.options[ans.selectedIdx];
      }

      const badgeStr = isCorrect 
        ? `<span class="review-badge badge-correct">Correct</span>` 
        : `<span class="review-badge badge-incorrect">Incorrect</span>`;

      div.innerHTML = `
        <div class="review-q-header">
          <span class="review-q-num">Question ${idx + 1}</span>
          ${badgeStr}
        </div>
        <div class="review-q-text"></div>
        <div class="review-answers-compare">
          <div class="review-ans">
            <span class="review-ans-label">Your Choice:</span>
            <span class="review-user-choice"></span>
          </div>
          <div class="review-ans">
            <span class="review-ans-label">Correct Choice:</span>
            <span class="review-correct-choice"></span>
          </div>
        </div>
        <div class="review-explanation">
          <span>Explanation: </span> <span class="review-explain-content"></span>
        </div>
      `;
      div.querySelector('.review-q-text').textContent = q.question;
      div.querySelector('.review-user-choice').textContent = userChoice;
      div.querySelector('.review-correct-choice').textContent = q.options[ans.correctIdx];
      div.querySelector('.review-explain-content').textContent = q.explanation || 'No explanation provided.';

      list.appendChild(div);
    });
  },

  // ================= CUSTOM QUIZ MAKER =================
  openCustomizer() {
    this.showScreen('screen-customizer');
    
    // Clear customizer inputs
    document.getElementById('custom-quiz-title').value = '';
    document.getElementById('custom-quiz-icon').selectedIndex = 0;
    
    const container = document.getElementById('custom-questions-container');
    container.innerHTML = '';
    
    this.customizerQuestions = 0;

    // Inject two default blank cards to start with
    this.addCustomizerQuestionCard();
    this.addCustomizerQuestionCard();
  },

  addCustomizerQuestionCard() {
    this.customizerQuestions++;
    const idx = this.customizerQuestions;

    const container = document.getElementById('custom-questions-container');
    
    const card = document.createElement('div');
    card.className = 'custom-question-card';
    card.id = `cq-card-${idx}`;
    card.dataset.num = idx;

    card.innerHTML = `
      <div class="cq-card-header">
        <h4>Question #${idx}</h4>
        ${idx > 1 ? `<button type="button" class="btn-remove-question" onclick="app.removeCustomizerQuestionCard(${idx})">Remove</button>` : ''}
      </div>
      
      <div class="cq-inputs">
        <div class="input-wrapper">
          <input type="text" class="cq-question-text" placeholder="Enter question text here" required>
        </div>

        <div class="cq-option-row">
          <span class="cq-option-label">A</span>
          <input type="text" class="cq-opt-0" placeholder="Option A" required>
        </div>
        <div class="cq-option-row">
          <span class="cq-option-label">B</span>
          <input type="text" class="cq-opt-1" placeholder="Option B" required>
        </div>
        <div class="cq-option-row">
          <span class="cq-option-label">C</span>
          <input type="text" class="cq-opt-2" placeholder="Option C" required>
        </div>
        <div class="cq-option-row">
          <span class="cq-option-label">D</span>
          <input type="text" class="cq-opt-3" placeholder="Option D" required>
        </div>

        <div class="cq-correct-select">
          <div class="input-wrapper">
            <label>Correct Answer</label>
            <select class="cq-correct-idx">
              <option value="0">Option A</option>
              <option value="1">Option B</option>
              <option value="2">Option C</option>
              <option value="3">Option D</option>
            </select>
          </div>
          <div class="input-wrapper">
            <label>Explanation (Optional)</label>
            <input type="text" class="cq-explanation" placeholder="Why is this answer correct?">
          </div>
        </div>
      </div>
    `;

    container.appendChild(card);
    
    // Auto-scroll inside customizer area to new card bottom if overflowing
    document.querySelector('.customizer-scroll-area').scrollTop = 99999;
  },

  removeCustomizerQuestionCard(cardNum) {
    const card = document.getElementById(`cq-card-${cardNum}`);
    if (card) {
      sounds.playClick();
      card.remove();
      this.reindexCustomizerCards();
    }
  },

  reindexCustomizerCards() {
    const cards = document.querySelectorAll('.custom-question-card');
    this.customizerQuestions = cards.length;
    
    cards.forEach((card, ix) => {
      const realNum = ix + 1;
      card.id = `cq-card-${realNum}`;
      card.dataset.num = realNum;
      
      const headerTitle = card.querySelector('.cq-card-header h4');
      headerTitle.textContent = `Question #${realNum}`;
      
      // Update remove button if present
      const removeBtn = card.querySelector('.btn-remove-question');
      if (removeBtn) {
        removeBtn.setAttribute('onclick', `app.removeCustomizerQuestionCard(${realNum})`);
      }
    });
  },

  handleSaveCustomQuiz() {
    const titleVal = document.getElementById('custom-quiz-title').value.trim();
    const iconVal = document.getElementById('custom-quiz-icon').value;

    if (!titleVal) {
      alert('Please provide a title for your custom quiz.');
      return;
    }

    const cards = document.querySelectorAll('.custom-question-card');
    const questionsList = [];

    let hasValidationError = false;

    cards.forEach(card => {
      if (hasValidationError) return;

      const qText = card.querySelector('.cq-question-text').value.trim();
      const oA = card.querySelector('.cq-opt-0').value.trim();
      const oB = card.querySelector('.cq-opt-1').value.trim();
      const oC = card.querySelector('.cq-opt-2').value.trim();
      const oD = card.querySelector('.cq-opt-3').value.trim();
      const correctVal = parseInt(card.querySelector('.cq-correct-idx').value);
      const explanationText = card.querySelector('.cq-explanation').value.trim();

      if (!qText || !oA || !oB || !oC || !oD) {
        hasValidationError = true;
        return;
      }

      const optsArray = [oA, oB, oC, oD];
      questionsList.push({
        question: qText,
        options: optsArray,
        answer: correctVal,
        explanation: explanationText || `"${optsArray[correctVal]}" is the answer.` // fallback
      });
    });

    if (hasValidationError) {
      alert('All questions must contain text and all options (A-D) must be filled.');
      return;
    }

    if (questionsList.length === 0) {
      alert('You must add at least one question to the quiz.');
      return;
    }

    const categoryId = 'custom-' + Date.now();
    const customQuiz = {
      id: categoryId,
      title: titleVal,
      description: `User Custom Quiz with ${questionsList.length} questions.`,
      icon: iconVal,
      questions: questionsList
    };

    // Save and load
    this.saveCustomQuiz(customQuiz);
    
    // Play sound and select
    sounds.playVictory();
    
    // Go home screen or run customization directly
    this.selectCategory(categoryId);
  }
};

// Initialize App on DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
