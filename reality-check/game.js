/* REALITY CHECK: all game rules and level-specific surprises live here. */
const LEVELS = [
  { name: "A room you know.", kicker: "NIGHT 01  ·  THE FAMILIAR", story: "Everything seems to be where it should be.\nAlmost everything.", whisper: "The room is holding\nits breath with you.", targets: ["shadow", "moon"], score: 100, found: "Good eye. The quiet has changed.", lines: ["A little out of place.", "You trust your eyes. Good."], title: "You noticed.", copy: "The room settles around you." },
  { name: "Things drift a little.", kicker: "NIGHT 02  ·  THE IN-BETWEEN", story: "The familiar gets a little less certain.\nLook between the lines.", whisper: "Did that chair just\nget a little lighter?", targets: ["floating-chair", "long-flower", "backwards-clock"], score: 150, found: "There it is. Was it always there?", lines: ["The edges are getting softer.", "A good thing to notice.", "The room keeps a few secrets."], title: "You stayed curious.", copy: "The strange things blink, then settle." },
  { name: "Shapes turn strange.", kicker: "NIGHT 03  ·  THE UNCERTAIN", story: "A familiar outline can hide an unfamiliar thought.\nNotice what has shifted.", whisper: "The corners do not always\nmeet where they should.", targets: ["floating-bedside", "impossible-vase", "window-eye", "spiral-shadow", "bent-frame"], score: 200, found: "The room cannot fool you for long.", lines: ["A shape is starting to wander.", "Look twice at the ordinary.", "That reflection feels a little late.", "A shadow has lost its place.", "A frame bends where it should be straight."], title: "You saw the shift.", copy: "The room finds its shape again." },
  { name: "The walls remember.", kicker: "NIGHT 04  ·  THE REMEMBERING", story: "The room is keeping more than one version of itself.\nFind the seams.", whisper: "The wallpaper has\na memory of its own.", targets: ["upside-mirror", "walking-plant", "melting-clock", "sky-water", "floating-pillow", "eye-mirror", "levitating-book"], score: 250, found: "You found the room behind the room.", lines: ["The reflection turned around.", "Roots rarely take a walk.", "Time is getting soft.", "The rain is falling the wrong way.", "That pillow has left the bed.", "Something looked back.", "That book forgot the shelf."], title: "You found the seams.", copy: "The hidden room folds itself away.", placements: { "upside-mirror": [115, 108], "walking-plant": [785, 120], "melting-clock": [395, 178], "sky-water": [700, 270], "floating-pillow": [170, 330], "eye-mirror": [525, 375], "levitating-book": [365, 465] } },
  { name: "The furniture wanders.", kicker: "NIGHT 05  ·  THE WANDERING", story: "One room, ten small impossibilities.\nTrust your patient eyes.", whisper: "This is the room\nthat dreamed the others.", targets: ["two-headed-lamp", "mirror-within-mirror", "falling-ceiling", "extra-window", "tangled-clock", "shadow-ladder", "impossible-vase", "little-door", "spiral-shadow", "moon-clock"], score: 300, found: "You found every last impossible thing.", lines: ["Two flames, one lamp.", "A room inside a reflection.", "The ceiling is falling upward.", "A window opened onto itself.", "Time has tangled.", "The ladder climbs into its shadow.", "A vase shaped by impossible hands.", "A door to somewhere very small.", "The shadow is still spiraling.", "The moon keeps the final hour."], title: "You found every dream.", copy: "Five rooms wake up around you.", placements: { "two-headed-lamp": [95, 100], "mirror-within-mirror": [400, 95], "falling-ceiling": [800, 105], "extra-window": [190, 215], "tangled-clock": [525, 225], "shadow-ladder": [835, 290], "impossible-vase": [105, 385], "little-door": [350, 400], "spiral-shadow": [675, 430], "moon-clock": [455, 475] } }
];
const $ = (selector) => document.querySelector(selector);
const screens = { start: $('#start-screen'), select: $('#level-select-screen'), play: $('#play-screen'), end: $('#end-screen') };
const els = {
  start: $('#start-button'), back: $('#back-button'), next: $('#next-level-button'), restart: $('#replay-button'), playAgain: $('#play-again-button'),
  selectionBack: $('#selection-back-button'), selectionMessage: $('#selection-message'), selectionScore: $('#selection-score'), finishGame: $('#finish-game-button'),
  levelKicker: $('#level-kicker'), levelTitle: $('#level-title'), levelStory: $('#level-story'), whisper: $('#whisper-text'),
  score: $('#score-value'), scoreBar: $('#score-bar'), roomScore: $('#room-score'), remaining: $('#remaining-count'), moons: $('#moon-count'), dots: $('#progress-dots'), tapCounter: $('#tap-counter'), toast: $('#toast'), sceneHint: $('#scene-hint'),
  overlay: $('#level-toast'), completeKicker: $('#complete-kicker'), completeTitle: $('#complete-title'), completeCopy: $('#complete-copy'), earned: $('#earned-score'), retryLevel: $('#retry-level-button'), timer: $('#level-timer'), timerCount: $('#timer-count'), finalScore: $('#final-score'), finalTitle: $('#end-title'), finalDescription: $('.end-description'), sound: $('#sound-toggle'), gameMusic: $('#game-music-toggle')
};
let levelIndex = 0;
let totalScore = 0;
let unlockedLevels = Array(LEVELS.length).fill(false);
unlockedLevels[0] = true;
let completedLevels = Array(LEVELS.length).fill(false);
let foundTargetsByLevel = LEVELS.map(() => new Set());
let foundThisLevel = 0;
let wrongClicks = 0;
let levelTimer = null;
let timeRemaining = 15;
let levelDeadline = 0;
let levelActive = false;
let musicEnabled = true;
let soundEnabled = true;
let audioContext = null;
let toastTimer;
const backgroundMusic = $('#background-music');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.27;

function updateMusicButtons() {
  [els.sound, els.gameMusic].forEach(button => {
    button.setAttribute('aria-pressed', String(musicEnabled));
    button.setAttribute('aria-label', `${musicEnabled ? 'Mute' : 'Play'} background music`);
    button.title = `${musicEnabled ? 'Mute' : 'Play'} background music`;
    button.innerHTML = `♫ <span>Music ${musicEnabled ? 'on' : 'off'}</span>`;
  });
}
function startBackgroundMusic() {
  if (!musicEnabled || !backgroundMusic.paused) return;
  backgroundMusic.play().catch(() => {
    // Playback can be blocked if the browser no longer recognizes user activation.
  });
}
function toggleBackgroundMusic() {
  musicEnabled = !musicEnabled;
  soundEnabled = musicEnabled;
  updateMusicButtons();
  if (musicEnabled) startBackgroundMusic();
  else backgroundMusic.pause();
}
updateMusicButtons();

function showScreen(name) {
  if (name !== 'play') stopLevelTimer();
  Object.values(screens).forEach(screen => screen.classList.remove('active'));
  screens[name].classList.add('active');
  document.body.classList.toggle('playing', name === 'play');
}
function startGame() {
  startBackgroundMusic();
  levelIndex = 0;
  totalScore = 0;
  unlockedLevels = Array(LEVELS.length).fill(false);
  unlockedLevels[0] = true;
  completedLevels = Array(LEVELS.length).fill(false);
  foundTargetsByLevel = LEVELS.map(() => new Set());
  updateLevelSelection();
  showScreen('select');
}
function updateLevelSelection(message = 'A quiet room is waiting for you.') {
  els.selectionMessage.textContent = message;
  els.selectionScore.textContent = String(totalScore).padStart(2, '0');
  LEVELS.forEach((level, index) => {
    const button = $(`#level-choice-${index}`);
    const isUnlocked = unlockedLevels[index];
    const isComplete = completedLevels[index];
    button.disabled = !isUnlocked;
    button.classList.toggle('locked', !isUnlocked);
    button.classList.toggle('unlocked', isUnlocked);
    button.classList.toggle('completed', isComplete);
    button.setAttribute('aria-label', isUnlocked ? `Play Level ${index + 1}: ${level.kicker.split('·')[1].trim()}${isComplete ? ', completed' : ''}` : `Level ${index + 1} locked`);
    button.querySelector('.level-card-state').textContent = !isUnlocked ? 'LOCKED · ◌' : isComplete ? 'COMPLETED · ✓' : 'PLAY ↗';
  });
  els.finishGame.hidden = !completedLevels.every(Boolean);
}
function chooseLevel(index) {
  if (!unlockedLevels[index]) return;
  // Re-entering a completed room starts a fresh hunt while keeping the run score.
  if (completedLevels[index]) {
    completedLevels[index] = false;
    foundTargetsByLevel[index].clear();
  }
  levelIndex = index;
  setupLevel();
  showScreen('play');
  startLevelTimer();
}
function updateTimerDisplay() {
  els.timerCount.textContent = String(timeRemaining);
  els.timer.setAttribute('aria-label', `${timeRemaining} seconds remaining`);
  els.timer.classList.toggle('urgent', timeRemaining <= 5);
}
function stopLevelTimer() {
  if (levelTimer !== null) window.clearInterval(levelTimer);
  levelTimer = null;
  levelActive = false;
}
function startLevelTimer() {
  stopLevelTimer();
  timeRemaining = 15;
  levelDeadline = Date.now() + 15000;
  levelActive = true;
  updateTimerDisplay();
  levelTimer = window.setInterval(() => {
    timeRemaining = Math.max(0, Math.ceil((levelDeadline - Date.now()) / 1000));
    updateTimerDisplay();
    if (timeRemaining === 0) {
      stopLevelTimer();
      showTimeUp();
    }
  }, 200);
}
function retryCurrentLevel() {
  if (completedLevels[levelIndex]) {
    completedLevels[levelIndex] = false;
    foundTargetsByLevel[levelIndex].clear();
  }
  setupLevel();
  showScreen('play');
  startLevelTimer();
}
function setupLevel() {
  const level = LEVELS[levelIndex];
  foundThisLevel = foundTargetsByLevel[levelIndex].size;
  wrongClicks = 0;
  els.overlay.classList.remove('show');
  els.levelKicker.textContent = level.kicker;
  els.levelTitle.textContent = level.name;
  els.levelStory.innerHTML = level.story.replace('\n', '<br>');
  els.whisper.innerHTML = level.whisper.replace('\n', '<br>');
  els.sceneHint.textContent = `LOOK A LITTLE CLOSER · ${level.targets.length} TO FIND ↘`;
  $('#anomaly-layer').innerHTML = buildAnomalies(levelIndex);
  document.querySelectorAll('.object').forEach(object => object.classList.remove('found', 'wrong'));
  document.querySelectorAll('.object, .anomaly').forEach(object => {
    if (foundTargetsByLevel[levelIndex].has(object.dataset.id)) object.classList.add('found');
  });
  bindObjects();
  updateHud();
}
const ANOMALIES = {
  "shadow": "<g class=\"anomaly\" data-id=\"shadow\" tabindex=\"0\" role=\"button\" aria-label=\"Shadow with no object to cast it\"><ellipse cx=\"539\" cy=\"409\" rx=\"35\" ry=\"13\" fill=\"#665d73\" opacity=\".60\"/><path d=\"M504 406c14-19 20-28 35-25s27 12 38 19l-9 15c-23 1-43 6-64-9z\" fill=\"#665d73\" opacity=\".4\"/><circle cx=\"530\" cy=\"394\" r=\"4\" fill=\"#f7e8b4\" opacity=\".55\"/></g>",
  "moon": "<g class=\"anomaly\" data-id=\"moon\" tabindex=\"0\" role=\"button\" aria-label=\"Tiny floating moon\"><circle cx=\"346\" cy=\"124\" r=\"18\" fill=\"#f5e6ba\"/><circle cx=\"354\" cy=\"117\" r=\"16\" fill=\"#e3dcec\"/><circle cx=\"321\" cy=\"143\" r=\"2\" fill=\"#fff7e7\"/><path d=\"M333 157l-3 7m31 2 2 5\" stroke=\"#fff3d3\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>",
  "floating-chair": "<g class=\"anomaly\" data-id=\"floating-chair\" tabindex=\"0\" role=\"button\" aria-label=\"Floating bedside chair\"><path d=\"M444 242h65v51h-65z\" rx=\"8\" fill=\"#b691a8\"/><path d=\"M451 293v31m51-31v31\" stroke=\"#806e84\" stroke-width=\"6\" stroke-linecap=\"round\"/><path d=\"M449 241v-28h55v28\" fill=\"none\" stroke=\"#c4a6b7\" stroke-width=\"8\" stroke-linejoin=\"round\"/><ellipse cx=\"475\" cy=\"328\" rx=\"36\" ry=\"6\" fill=\"#8a7b8d\" opacity=\".13\"/></g>",
  "long-flower": "<g class=\"anomaly\" data-id=\"long-flower\" tabindex=\"0\" role=\"button\" aria-label=\"A flower with an impossibly long stem\"><path d=\"M741 243c-3-39 13-53 2-80m0 41c-21-9-27-22-19-27 11-6 21 17 19 27m-1-19c21-15 34-9 28-1-5 7-20 8-28 1\" fill=\"none\" stroke=\"#819582\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"743\" cy=\"161\" r=\"13\" fill=\"#dcaeb9\"/><circle cx=\"743\" cy=\"161\" r=\"5\" fill=\"#f2dfad\"/></g>",
  "backwards-clock": "<g class=\"anomaly\" data-id=\"backwards-clock\" tabindex=\"0\" role=\"button\" aria-label=\"Clock with backwards hands\"><circle cx=\"492\" cy=\"116\" r=\"27\" fill=\"#f5ebdc\" stroke=\"#b89da7\" stroke-width=\"5\"/><path d=\"M492 99v17l-14 9\" stroke=\"#897580\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"492\" cy=\"116\" r=\"2.5\" fill=\"#897580\"/><path d=\"M492 90v4m0 44v4m-23-26h4m38 0h4\" stroke=\"#a8909a\" stroke-width=\"2\"/><path d=\"M481 91c8-8 20-9 28-2\" stroke=\"#fff5d9\" stroke-width=\"2\" fill=\"none\"/></g>",
  "floating-bedside": "<g class=\"anomaly\" data-id=\"floating-bedside\" tabindex=\"0\" role=\"button\" aria-label=\"Floating bedside table\"><path d=\"M132 338h78v63h-78z\" fill=\"#ad98a4\"/><path d=\"M126 331h90v12h-90z\" fill=\"#c7aab4\"/><path d=\"M142 357h59v23h-59z\" fill=\"#beaab0\" stroke=\"#95818d\" stroke-width=\"2\"/><circle cx=\"172\" cy=\"369\" r=\"3\" fill=\"#efe2d0\"/><path d=\"M142 401v15m57-15v15\" stroke=\"#796b78\" stroke-width=\"5\"/><ellipse cx=\"171\" cy=\"423\" rx=\"39\" ry=\"5\" fill=\"#726577\" opacity=\".12\"/></g>",
  "impossible-vase": "<g class=\"anomaly\" data-id=\"impossible-vase\" tabindex=\"0\" role=\"button\" aria-label=\"Vase shaped like an hourglass\"><path d=\"M540 317c-19 0-20 15-12 29 9 15 7 23 0 38-7 16-3 23 15 23s22-7 15-23c-7-15-9-23 0-38 8-14 7-29-12-29z\" fill=\"#c28f9e\"/><ellipse cx=\"540\" cy=\"318\" rx=\"12\" ry=\"4\" fill=\"#e6bbc4\"/><path d=\"M538 316v-23m-1 12c-14-2-18-10-11-12 7-2 10 6 11 12m2-5c10-8 17-4 13 0-4 4-10 4-13 0\" fill=\"none\" stroke=\"#819582\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>",
  "window-eye": "<g class=\"anomaly\" data-id=\"window-eye\" tabindex=\"0\" role=\"button\" aria-label=\"An eye floating in the window\"><path d=\"M129 207q25-25 51 0-26 26-51 0z\" fill=\"#f5ede3\"/><ellipse cx=\"155\" cy=\"207\" rx=\"9\" ry=\"12\" fill=\"#8794ad\"/><circle cx=\"155\" cy=\"207\" r=\"4\" fill=\"#38384c\"/><circle cx=\"158\" cy=\"203\" r=\"2\" fill=\"#fff\"/><path d=\"M133 209q22 20 44-2\" fill=\"none\" stroke=\"#d7c8d4\" stroke-width=\"2\"/></g>",
  "spiral-shadow": "<g class=\"anomaly\" data-id=\"spiral-shadow\" tabindex=\"0\" role=\"button\" aria-label=\"A spiral shadow on the floor\"><path d=\"M267 463c13-31 54-35 69-9 14 23-5 45-27 41-17-4-19-22-5-30 10-6 19 1 16 9-2 5-9 5-11 1\" fill=\"none\" stroke=\"#74697e\" stroke-width=\"9\" opacity=\".47\" stroke-linecap=\"round\"/><path d=\"M251 481c13-7 25-7 38-4\" fill=\"none\" stroke=\"#74697e\" stroke-width=\"5\" opacity=\".3\"/></g>",
  "little-door": "<g class=\"anomaly\" data-id=\"little-door\" tabindex=\"0\" role=\"button\" aria-label=\"A tiny door in the wall\"><path d=\"M845 204v-58q18-21 36 0v58z\" fill=\"#aa8fa3\"/><path d=\"M850 201v-52q13-14 26 0v52z\" fill=\"#766d86\"/><circle cx=\"869\" cy=\"178\" r=\"2.5\" fill=\"#f4ddb2\"/><path d=\"M842 205h42\" stroke=\"#ceafb6\" stroke-width=\"4\"/><path d=\"M852 151q11-12 22 0\" stroke=\"#c6afc4\" stroke-width=\"2\" fill=\"none\"/></g>",
  "bent-frame": "<g class=\"anomaly\" data-id=\"bent-frame\" tabindex=\"0\" role=\"button\" aria-label=\"Bent picture frame\" transform=\"translate(345 88)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><rect x=\"-22\" y=\"-20\" width=\"44\" height=\"40\" rx=\"2\" fill=\"#e9dfe1\" stroke=\"#b692a2\" stroke-width=\"4\"/><path d=\"M-15 10l11-13 7 8 8-10 8 15z\" fill=\"#879c96\"/><path d=\"M-22-20l14 4 8-5 22 1v40h-44z\" fill=\"none\" stroke=\"#ab8799\" stroke-width=\"3\"/></g>",
  "levitating-book": "<g class=\"anomaly\" data-id=\"levitating-book\" tabindex=\"0\" role=\"button\" aria-label=\"Levitating book\" transform=\"translate(745 235)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-22-8q11-8 22 0v26q-11-8-22 0zm22 0q11-8 22 0v26q-11-8-22 0z\" fill=\"#e6c9b9\" stroke=\"#8c8197\" stroke-width=\"2\"/><path d=\"M-18-3h13m-13 6h13m13-6h13m-13 6h13\" stroke=\"#fff6e9\" stroke-width=\"2\"/><path d=\"M-14-18h28\" stroke=\"#c4aec8\" stroke-width=\"2\"/></g>",
  "upside-mirror": "<g class=\"anomaly\" data-id=\"upside-mirror\" tabindex=\"0\" role=\"button\" aria-label=\"Upside down mirror reflection\" transform=\"translate(607 156)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M0-26c14 0 20 10 20 25S14 26 0 26s-20-12-20-27S-14-26 0-26z\" fill=\"#aab6c4\" stroke=\"#b59ba9\" stroke-width=\"4\"/><path d=\"M-11-8q11-13 22 0M-10 10q10-9 20 0\" fill=\"none\" stroke=\"#f5ebdc\" stroke-width=\"3\"/><circle cx=\"0\" cy=\"5\" r=\"6\" fill=\"#8792aa\"/></g>",
  "walking-plant": "<g class=\"anomaly\" data-id=\"walking-plant\" tabindex=\"0\" role=\"button\" aria-label=\"Plant walking by itself\" transform=\"translate(150 337)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-15 2h30l-4 22h-22z\" fill=\"#c38e96\"/><path d=\"M0 2v-22m0 12q-20-16-23-4 3 12 23 10m0-7q20-17 23-5-3 12-23 12\" fill=\"#81968a\"/><path d=\"M-6 24l-7 9m19-9 7 9\" stroke=\"#827887\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M-13 34h-7m39 0h-7\" stroke=\"#827887\" stroke-width=\"3\" stroke-linecap=\"round\"/></g>",
  "melting-clock": "<g class=\"anomaly\" data-id=\"melting-clock\" tabindex=\"0\" role=\"button\" aria-label=\"Clock with melting face\" transform=\"translate(795 210)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><circle cx=\"0\" cy=\"-5\" r=\"20\" fill=\"#f5ebdc\" stroke=\"#b89da7\" stroke-width=\"4\"/><path d=\"M0-18v13l9 5M-12 10q5 18 12 8 6 10 12-8\" fill=\"none\" stroke=\"#897580\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"0\" cy=\"-5\" r=\"2\" fill=\"#897580\"/></g>",
  "sky-water": "<g class=\"anomaly\" data-id=\"sky-water\" tabindex=\"0\" role=\"button\" aria-label=\"A puddle of sky on the floor\" transform=\"translate(276 302)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-28 2q9-11 18 0 9-11 18 0 9-11 18 0v11q-12 8-27 8T-28 13z\" fill=\"#9baec1\" opacity=\".85\"/><circle cx=\"-11\" cy=\"7\" r=\"3\" fill=\"#f1dfb6\"/><path d=\"M-20-5q8-7 16 0m8 0q8-7 16 0\" fill=\"none\" stroke=\"#eee5ed\" stroke-width=\"2\"/></g>",
  "floating-pillow": "<g class=\"anomaly\" data-id=\"floating-pillow\" tabindex=\"0\" role=\"button\" aria-label=\"Pillow floating away from bed\" transform=\"translate(284 282)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-24-15q22-13 48 0v30q-24 12-48 0z\" fill=\"#d4cbe2\" stroke=\"#aa9db9\" stroke-width=\"3\"/><path d=\"M-16-5q16-8 32 0m-32 10q16 8 32 0\" fill=\"none\" stroke=\"#f9f1e9\" stroke-width=\"2\"/><path d=\"M-10 23h20\" stroke=\"#8d8296\" stroke-width=\"2\" stroke-dasharray=\"3 4\"/></g>",
  "eye-mirror": "<g class=\"anomaly\" data-id=\"eye-mirror\" tabindex=\"0\" role=\"button\" aria-label=\"An eye looking out of a mirror\" transform=\"translate(580 247)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-24 0q24-24 48 0-24 24-48 0z\" fill=\"#f6efe4\" stroke=\"#a999ae\" stroke-width=\"2\"/><ellipse cx=\"0\" cy=\"0\" rx=\"9\" ry=\"13\" fill=\"#8697aa\"/><circle r=\"4\" fill=\"#3b394c\"/><circle cx=\"3\" cy=\"-4\" r=\"2\" fill=\"#fff\"/></g>",
  "moon-clock": "<g class=\"anomaly\" data-id=\"moon-clock\" tabindex=\"0\" role=\"button\" aria-label=\"A clock with a moon for hands\" transform=\"translate(492 67)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><circle r=\"23\" fill=\"#f5ebdc\" stroke=\"#b89da7\" stroke-width=\"4\"/><path d=\"M-4-11a8 8 0 1 0 10 12 10 10 0 1 1-10-12z\" fill=\"#c0a9c1\"/><path d=\"M0 1 11 9\" stroke=\"#897580\" stroke-width=\"2\"/><circle r=\"2\" fill=\"#897580\"/></g>",
  "two-headed-lamp": "<g class=\"anomaly\" data-id=\"two-headed-lamp\" tabindex=\"0\" role=\"button\" aria-label=\"A lamp with two glowing shades\" transform=\"translate(681 243)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-10-20l-15 19h27zm18 0L-7 0h27z\" fill=\"#dfc5c0\"/><path d=\"M-1 0v20m0-20v-1m-11 21h24\" stroke=\"#8e7b91\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"-13\" cy=\"-8\" r=\"3\" fill=\"#f5e8c1\"/><circle cx=\"15\" cy=\"-8\" r=\"3\" fill=\"#f5e8c1\"/></g>",
  "mirror-within-mirror": "<g class=\"anomaly\" data-id=\"mirror-within-mirror\" tabindex=\"0\" role=\"button\" aria-label=\"A reflection inside a reflection\" transform=\"translate(606 140)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M0-25c13 0 19 10 19 25S13 25 0 25-19 15-19 0-13-25 0-25z\" fill=\"#aab6c4\" stroke=\"#b59ca9\" stroke-width=\"3\"/><path d=\"M0-15c8 0 11 6 11 15S8 15 0 15-11 9-11 0-8-15 0-15z\" fill=\"#8f9caf\" stroke=\"#f3e8df\" stroke-width=\"2\"/><circle r=\"4\" fill=\"#f1dfb6\"/></g>",
  "falling-ceiling": "<g class=\"anomaly\" data-id=\"falling-ceiling\" tabindex=\"0\" role=\"button\" aria-label=\"The ceiling folding down\" transform=\"translate(351 36)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-29-17q15 9 29 0t29 0v17q-15-9-29 0T-29 0z\" fill=\"#c9bad0\"/><path d=\"M-20 7l6 7m4-7 6 7m4-7 6 7m4-7 6 7\" stroke=\"#f3e8df\" stroke-width=\"2\" stroke-linecap=\"round\"/></g>",
  "extra-window": "<g class=\"anomaly\" data-id=\"extra-window\" tabindex=\"0\" role=\"button\" aria-label=\"A little window inside the wall\" transform=\"translate(760 85)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><rect x=\"-20\" y=\"-22\" width=\"40\" height=\"44\" rx=\"2\" fill=\"#8795ae\" stroke=\"#f4e8dc\" stroke-width=\"4\"/><path d=\"M0-19v38m-16-3h32\" stroke=\"#f4e8dc\" stroke-width=\"3\"/><circle cx=\"9\" cy=\"-9\" r=\"5\" fill=\"#f1dfb6\"/><path d=\"M-16 13q16-10 32 0\" stroke=\"#d6bac8\" stroke-width=\"3\"/></g>",
  "tangled-clock": "<g class=\"anomaly\" data-id=\"tangled-clock\" tabindex=\"0\" role=\"button\" aria-label=\"Clock hands tangled together\" transform=\"translate(815 161)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><circle r=\"22\" fill=\"#f5ebdc\" stroke=\"#b89da7\" stroke-width=\"4\"/><path d=\"M0 0l-8-12 8 14 11-8-6 13 12 4-15-1-2 13-3-13-12 5 10-9-8-9z\" fill=\"none\" stroke=\"#897580\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle r=\"3\" fill=\"#897580\"/></g>",
  "shadow-ladder": "<g class=\"anomaly\" data-id=\"shadow-ladder\" tabindex=\"0\" role=\"button\" aria-label=\"A ladder climbing into a shadow\" transform=\"translate(230 450)\"><rect x=\"-20\" y=\"-20\" width=\"40\" height=\"40\" fill=\"transparent\"/><path d=\"M-14-23l-9 46m33-46 9 46M-18-12h36m-38 14h40m-42 14h44\" fill=\"none\" stroke=\"#756a7f\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M-25 25h50\" stroke=\"#887c8d\" stroke-width=\"2\" stroke-dasharray=\"3 4\"/></g>"
};
// Original SVG anchor points; Level 4 and 5 offsets move each whole clickable group.
const ANOMALY_ORIGINS = {
  'upside-mirror': [607, 156], 'walking-plant': [150, 337], 'melting-clock': [795, 205],
  'sky-water': [276, 302], 'floating-pillow': [284, 282], 'eye-mirror': [580, 247],
  'levitating-book': [745, 235], 'two-headed-lamp': [681, 243],
  'mirror-within-mirror': [606, 140], 'falling-ceiling': [351, 36],
  'extra-window': [760, 85], 'tangled-clock': [815, 161], 'shadow-ladder': [230, 450],
  'impossible-vase': [540, 362], 'little-door': [863, 165],
  'spiral-shadow': [300, 450], 'moon-clock': [492, 67]
};
function buildAnomalies(index) {
  const level = LEVELS[index];
  return level.targets.map(id => {
    const markup = ANOMALIES[id];
    const target = level.placements?.[id];
    if (!target) return markup;

    const origin = ANOMALY_ORIGINS[id];
    const dx = target[0] - origin[0];
    const dy = target[1] - origin[1];
    return `<g class="anomaly-placement" transform="translate(${dx} ${dy})">${markup}</g>`;
  }).join('');
}
function bindObjects() {
  document.querySelectorAll('.object, .anomaly').forEach(object => {
    object.addEventListener('click', () => selectObject(object));
    object.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectObject(object); }
    });
  });
}
function selectObject(object) {
  if (!levelActive) return;
  if (object.classList.contains('found') || object.classList.contains('wrong')) return;
  const target = LEVELS[levelIndex].targets.includes(object.dataset.id);
  const toastMessages = LEVELS[levelIndex].lines;
  if (!target) {
    object.classList.add('wrong');
    wrongClicks++;
    playTone(180, .08, 'sine', .025);
    showToast(['Just as it should be.', 'That one belongs here.', 'The familiar stays familiar.'][(wrongClicks - 1) % 3]);
    window.setTimeout(() => object.classList.remove('wrong'), 800);
    return;
  }
  object.classList.add('found');
  object.setAttribute('aria-pressed', 'true');
  foundTargetsByLevel[levelIndex].add(object.dataset.id);
  foundThisLevel++;
  totalScore += LEVELS[levelIndex].score;
  playTone(440 + foundThisLevel * 80, .18, 'sine', .045);
  updateHud();
  showToast(foundThisLevel === LEVELS[levelIndex].targets.length ? LEVELS[levelIndex].found : toastMessages[foundThisLevel - 1]);
  if (foundThisLevel === LEVELS[levelIndex].targets.length) {
    stopLevelTimer();
    window.setTimeout(showLevelComplete, 650);
  }
}
function updateHud() {
  const max = LEVELS[levelIndex].targets.length;
  const remaining = max - foundThisLevel;
  els.score.textContent = String(totalScore).padStart(2, '0');
  els.scoreBar.style.width = `${Math.round(foundThisLevel / max * 100)}%`;
  els.roomScore.textContent = `${foundThisLevel} / ${max}`;
  els.remaining.textContent = remaining;
  els.moons.textContent = Array.from({length:max}, (_, i) => i < foundThisLevel ? '◌' : '◉').join(' ');
  els.dots.innerHTML = Array.from({length:max}, (_, i) => `<i class="${i < foundThisLevel ? 'active' : ''}"></i>`).join('');
  els.tapCounter.textContent = `${foundThisLevel} FOUND`;
}
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 1550);
}
function showLevelComplete() {
  stopLevelTimer();
  els.retryLevel.hidden = true;
  els.next.hidden = false;
  els.restart.hidden = false;
  const level = LEVELS[levelIndex];
  els.completeKicker.textContent = `ROOM 0${levelIndex + 1}, RESTORED`;
  els.completeTitle.textContent = level.title;
  els.completeCopy.textContent = level.copy;
  if (levelIndex === LEVELS.length - 1) {
    els.completeKicker.textContent = 'NIGHT 05, ALL ROOMS RESTORED';
    els.completeTitle.textContent = 'Every dream, found.';
    els.completeCopy.textContent = 'You found your way through all five rooms.';
  }
  els.earned.textContent = level.score * level.targets.length;
  els.next.innerHTML = levelIndex === LEVELS.length - 1 ? 'See your final score <span>↗</span>' : 'Back to level select <span>↗</span>';
  els.overlay.classList.add('show');
}
function showTimeUp() {
  els.completeKicker.textContent = `ROOM 0${levelIndex + 1}, THE MOMENT PASSED`;
  els.completeTitle.textContent = "Time's Up!";
  els.completeCopy.textContent = 'The room slipped back into place. Take another look.';
  els.earned.textContent = '0';
  els.next.hidden = true;
  els.restart.hidden = true;
  els.retryLevel.hidden = false;
  els.overlay.classList.add('show');
}
function returnToLevelSelection() {
  const completedIndex = levelIndex;
  completedLevels[completedIndex] = true;
  if (completedIndex < LEVELS.length - 1) unlockedLevels[completedIndex + 1] = true;
  els.overlay.classList.remove('show');
  const nextRoom = LEVELS[completedIndex + 1];
  const message = nextRoom
    ? `Room ${completedIndex + 1} complete. ${nextRoom.kicker.split('·')[1].trim()} is now unlocked.`
    : 'All five rooms complete. You can revisit them or finish the dream.';
  updateLevelSelection(message);
  showScreen('select');
}
function playTone(frequency, duration, type, volume) {
  if (!soundEnabled) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + duration);
  } catch (_) { /* Sound is an optional extra; gameplay works without it. */ }
}
els.start.addEventListener('click', startGame);
els.back.addEventListener('click', () => {
  els.overlay.classList.remove('show');
  updateLevelSelection(`${LEVELS[levelIndex].kicker.split('·')[1].trim()} is saved. Pick up where you left off.`);
  showScreen('select');
});
els.next.addEventListener('click', () => {
  if (levelIndex === LEVELS.length - 1) {
    completedLevels[levelIndex] = true;
    els.overlay.classList.remove('show');
    els.finalScore.textContent = String(totalScore).padStart(3, '0');
    els.finalTitle.innerHTML = 'You found five<br><em>dreams.</em>';
    els.finalDescription.textContent = 'Five rooms, a handful of almosts. You found your way back to the real.';
    showScreen('end');
  } else {
    returnToLevelSelection();
  }
});
els.selectionBack.addEventListener('click', () => showScreen('start'));
document.querySelectorAll('.level-card').forEach(button => {
  button.addEventListener('click', () => chooseLevel(Number(button.dataset.level)));
});
els.finishGame.addEventListener('click', () => {
  els.finalScore.textContent = String(totalScore).padStart(3, '0');
  els.finalTitle.innerHTML = 'You found five<br><em>dreams.</em>';
  els.finalDescription.textContent = 'Five rooms, a handful of almosts. You found your way back to the real.';
  showScreen('end');
});
els.restart.addEventListener('click', startGame);
els.retryLevel.addEventListener('click', retryCurrentLevel);
els.playAgain.addEventListener('click', () => {
  startGame();
  chooseLevel(0);
});
els.sound.addEventListener('click', toggleBackgroundMusic);
els.gameMusic.addEventListener('click', toggleBackgroundMusic);
