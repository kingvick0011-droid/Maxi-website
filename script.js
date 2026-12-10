// Load saved records from localStorage
let records = JSON.parse(localStorage.getItem('gradePulseRecords')) || [
    { id: 1, subject: 'Mathematics', score: 84, units: 4 },
    { id: 2, subject: 'Physics', score: 72, units: 3 },
    { id: 3, subject: 'English Language', score: 66, units: 3 }
];

const gradeForm = document.getElementById('gradeForm');
const subjectsList = document.getElementById('subjectsList');
const searchInput = document.getElementById('searchInput');
const clearAllBtn = document.getElementById('clearAllBtn');
const exportBtn = document.getElementById('exportBtn');

// Convert numeric score to letter grade and 5.0 GPA points
function evaluateScore(score) {
    if (score >= 70) return { letter: 'A', points: 5.0 };
    if (score >= 60) return { letter: 'B', points: 4.0 };
    if (score >= 50) return { letter: 'C', points: 3.0 };
    if (score >= 45) return { letter: 'D', points: 2.0 };
    return { letter: 'F', points: 0.0 };
}

function saveRecords() {
    localStorage.setItem('gradePulseRecords', JSON.stringify(records));
}

function updateStats() {
    const countEl = document.getElementById('subjectCount');
    const avgEl = document.getElementById('avgScore');
    const gpaEl = document.getElementById('gpaValue');

    countEl.textContent = records.length;

    if (records.length === 0) {
        avgEl.textContent = '0%';
        gpaEl.textContent = '0.00';
        return;
    }

    let totalScore = 0;
    let totalUnits = 0;
    let totalWeightedPoints = 0;

    records.forEach(item => {
        const { points } = evaluateScore(item.score);
        totalScore += item.score;
        totalUnits += item.units;
        totalWeightedPoints += points * item.units;
    });

    const avg = (totalScore / records.length).toFixed(1);
    const gpa = (totalWeightedPoints / totalUnits).toFixed(2);

    avgEl.textContent = `${avg}%`;
    gpaEl.textContent = gpa;
}

function renderList(filterText = '') {
    subjectsList.innerHTML = '';

    const filtered = records.filter(r =>
        r.subject.toLowerCase().includes(filterText.toLowerCase())
    );

    if (filtered.length === 0) {
        subjectsList.innerHTML = `<div class="empty-state">No subject records found. Add a score above to get started.</div>`;
        updateStats();
        return;
    }

    filtered.forEach(item => {
        const { letter, points } = evaluateScore(item.score);
        const card = document.createElement('div');
        card.className = 'subject-item';

        card.innerHTML = `
            <div class="subject-info">
                <h3>${item.subject}</h3>
                <span class="subject-meta">Score: ${item.score}% • ${item.units} Unit(s) • ${points.toFixed(1)} pts</span>
            </div>
            <div class="subject-right">
                <span class="grade-badge grade-${letter}">${letter}</span>
                <button class="del-item" onclick="deleteRecord(${item.id})" title="Remove">✕</button>
            </div>
        `;
        subjectsList.appendChild(card);
    });

    updateStats();
}

// Add new subject
gradeForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const subjectInput = document.getElementById('subjectName');
    const scoreInput = document.getElementById('scoreInput');
    const creditUnit = document.getElementById('creditUnit');

    const subject = subjectInput.value.trim();
    const score = Number(scoreInput.value);
    const units = Number(creditUnit.value);

    if (!subject || isNaN(score) || score < 0 || score > 100) return;

    records.unshift({
        id: Date.now(),
        subject,
        score,
        units
    });

    subjectInput.value = '';
    scoreInput.value = '';
    saveRecords();
    renderList(searchInput.value);
});

// Delete single record
window.deleteRecord = function (id) {
    records = records.filter(item => item.id !== id);
    saveRecords();
    renderList(searchInput.value);
};

// Live search
searchInput.addEventListener('input', function (e) {
    renderList(e.target.value);
});

// Clear all records
clearAllBtn.addEventListener('click', function () {
    if (records.length === 0) return;
    if (confirm('Delete all saved subject records?')) {
        records = [];
        saveRecords();
        renderList();
    }
});

// Export report as downloadable text file
exportBtn.addEventListener('click', function () {
    if (records.length === 0) {
        alert('Add at least one subject before exporting.');
        return;
    }

    let report = 'GRADEPULSE ACADEMIC REPORT\n===========================\n\n';
    records.forEach(r => {
        const { letter } = evaluateScore(r.score);
        report += `${r.subject}: ${r.score}% (Grade ${letter} | ${r.units} Units)\n`;
    });
    report += `\nAverage: ${document.getElementById('avgScore').textContent}`;
    report += `\nGPA: ${document.getElementById('gpaValue').textContent}`;

    const blob = new Blob([report], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'GradePulse_Report.txt';
    link.click();
});

// Initialize app
renderList();
        
