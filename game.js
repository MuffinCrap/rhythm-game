// Game state
let score = 0;
let combo = 0;
let maxCombo = 0;
let totalNotes = 0;
let hitNotes = 0;
let isGameRunning = false;
let gameInterval;
let noteSpeed = 3000; // milliseconds for note to fall

// DOM elements
const scoreEl = document.getElementById('score');
const comboEl = document.getElementById('combo');
const accuracyEl = document.getElementById('accuracy');
const startBtn = document.getElementById('startBtn');
const countdownEl = document.getElementById('countdown');
const lanes = document.querySelectorAll('.lane');

// Key mapping
const keyMap = {
    'a': 0,
    's': 1,
    'd': 2,
    'j': 3,
    'k': 4,
    'l': 5
};

// Song pattern (timestamp in ms, lane index)
const songPattern = [
    // Intro
    { time: 0, lane: 0 },
    { time: 500, lane: 5 },
    { time: 1000, lane: 1 },
    { time: 1500, lane: 4 },
    { time: 2000, lane: 2 },
    { time: 2500, lane: 3 },

    // Pattern 1
    { time: 3000, lane: 0 },
    { time: 3000, lane: 5 },
    { time: 3500, lane: 1 },
    { time: 3500, lane: 4 },
    { time: 4000, lane: 2 },
    { time: 4000, lane: 3 },

    // Pattern 2
    { time: 5000, lane: 0 },
    { time: 5250, lane: 1 },
    { time: 5500, lane: 2 },
    { time: 5750, lane: 3 },
    { time: 6000, lane: 4 },
    { time: 6250, lane: 5 },

    // Pattern 3
    { time: 7000, lane: 5 },
    { time: 7250, lane: 4 },
    { time: 7500, lane: 3 },
    { time: 7750, lane: 2 },
    { time: 8000, lane: 1 },
    { time: 8250, lane: 0 },

    // Pattern 4 - All lanes
    { time: 9000, lane: 0 },
    { time: 9000, lane: 1 },
    { time: 9000, lane: 2 },
    { time: 9000, lane: 3 },
    { time: 9000, lane: 4 },
    { time: 9000, lane: 5 },

    // Pattern 5
    { time: 10000, lane: 0 },
    { time: 10200, lane: 1 },
    { time: 10400, lane: 2 },
    { time: 10600, lane: 3 },
    { time: 10800, lane: 4 },
    { time: 11000, lane: 5 },

    // Pattern 6
    { time: 12000, lane: 2 },
    { time: 12000, lane: 3 },
    { time: 12500, lane: 1 },
    { time: 12500, lane: 4 },
    { time: 13000, lane: 0 },
    { time: 13000, lane: 5 },

    // Final pattern
    { time: 14000, lane: 0 },
    { time: 14200, lane: 1 },
    { time: 14400, lane: 2 },
    { time: 14600, lane: 3 },
    { time: 14800, lane: 4 },
    { time: 15000, lane: 5 },
    { time: 15500, lane: 0 },
    { time: 15500, lane: 1 },
    { time: 15500, lane: 2 },
    { time: 15500, lane: 3 },
    { time: 15500, lane: 4 },
    { time: 15500, lane: 5 }
];

// Create a note
function createNote(laneIndex) {
    const lane = lanes[laneIndex];
    const note = document.createElement('div');
    note.classList.add('note');
    note.style.animationDuration = `${noteSpeed}ms`;
    note.dataset.lane = laneIndex;
    lane.appendChild(note);
    totalNotes++;

    // Remove note after animation
    setTimeout(() => {
        if (note.parentElement) {
            note.remove();
            // Miss if not hit
            if (!note.dataset.hit) {
                handleMiss(laneIndex);
            }
        }
    }, noteSpeed);

    return note;
}

// Handle key press
function handleKeyPress(key) {
    if (!isGameRunning) return;

    const laneIndex = keyMap[key];
    if (laneIndex === undefined) return;

    const lane = lanes[laneIndex];
    lane.classList.add('active');
    setTimeout(() => lane.classList.remove('active'), 100);

    // Check for notes in hit zone
    const notes = lane.querySelectorAll('.note');
    let closestNote = null;
    let closestDistance = Infinity;

    notes.forEach(note => {
        if (note.dataset.hit) return;

        const noteRect = note.getBoundingClientRect();
        const hitZone = lane.querySelector('.hit-zone').getBoundingClientRect();

        const noteCenter = noteRect.top + noteRect.height / 2;
        const hitZoneCenter = hitZone.top + hitZone.height / 2;
        const distance = Math.abs(noteCenter - hitZoneCenter);

        if (distance < closestDistance && noteRect.bottom > hitZone.top) {
            closestDistance = distance;
            closestNote = note;
        }
    });

    if (closestNote) {
        const hitZone = lane.querySelector('.hit-zone').getBoundingClientRect();

        // Determine hit quality
        let hitQuality;
        if (closestDistance < 30) {
            hitQuality = 'perfect';
            score += 100;
        } else if (closestDistance < 60) {
            hitQuality = 'good';
            score += 50;
        } else {
            hitQuality = 'miss';
            combo = 0;
            updateUI();
            return;
        }

        // Mark as hit and remove
        closestNote.dataset.hit = true;
        closestNote.remove();

        // Update combo
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        hitNotes++;

        // Show hit effect
        showHitEffect(laneIndex, hitQuality);

        updateUI();
    }
}

// Handle miss
function handleMiss(laneIndex) {
    combo = 0;
    showHitEffect(laneIndex, 'miss');
    updateUI();
}

// Show hit effect
function showHitEffect(laneIndex, quality) {
    const lane = lanes[laneIndex];
    const effect = document.createElement('div');
    effect.classList.add('hit-effect', quality);

    const text = quality === 'perfect' ? 'PERFECT!' :
                 quality === 'good' ? 'GOOD!' : 'MISS!';
    effect.textContent = text;
    effect.style.top = '40%';

    lane.appendChild(effect);
    setTimeout(() => effect.remove(), 500);
}

// Update UI
function updateUI() {
    scoreEl.textContent = score;
    comboEl.textContent = combo;

    const accuracy = totalNotes > 0 ? Math.round((hitNotes / totalNotes) * 100) : 100;
    accuracyEl.textContent = accuracy;
}

// Start game
async function startGame() {
    // Reset game state
    score = 0;
    combo = 0;
    maxCombo = 0;
    totalNotes = 0;
    hitNotes = 0;
    updateUI();

    // Clear existing notes
    lanes.forEach(lane => {
        lane.querySelectorAll('.note').forEach(note => note.remove());
    });

    // Hide start button
    startBtn.style.display = 'none';

    // Countdown
    for (let i = 3; i > 0; i--) {
        countdownEl.textContent = i;
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    countdownEl.textContent = 'GO!';
    await new Promise(resolve => setTimeout(resolve, 500));
    countdownEl.textContent = '';

    isGameRunning = true;

    // Spawn notes based on song pattern
    songPattern.forEach(note => {
        setTimeout(() => {
            if (isGameRunning) {
                createNote(note.lane);
            }
        }, note.time);
    });

    // End game after all notes
    const lastNoteTime = Math.max(...songPattern.map(n => n.time));
    setTimeout(() => {
        isGameRunning = false;
        endGame();
    }, lastNoteTime + noteSpeed + 1000);
}

// End game
function endGame() {
    isGameRunning = false;

    const accuracy = totalNotes > 0 ? Math.round((hitNotes / totalNotes) * 100) : 0;

    setTimeout(() => {
        alert(`Game Over!\n\nFinal Score: ${score}\nMax Combo: ${maxCombo}\nAccuracy: ${accuracy}%\n\nGreat job!`);
        startBtn.style.display = 'block';
    }, 500);
}

// Event listeners
startBtn.addEventListener('click', startGame);

document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (keyMap.hasOwnProperty(key)) {
        e.preventDefault();
        handleKeyPress(key);
    }
});
