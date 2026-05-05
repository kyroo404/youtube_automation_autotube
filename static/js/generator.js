/* ============================================
   AutoTube — Content Generator JavaScript
   Handles the 5-step wizard flow with LLM API calls
   ============================================ */

let currentStep = 1;
let researchData = {};
let scriptData = {};
let selectedCharacter = 'nova';
let characterEmojis = {
    nova: '🤖', luna: '👩‍🚀', max: '🧑‍💻',
    pixel: '🎮', sage: '🧙', echo: '🎤'
};

document.addEventListener('DOMContentLoaded', () => {
    // Chip selection
    document.querySelectorAll('.chip-group').forEach(group => {
        group.addEventListener('click', (e) => {
            const chip = e.target.closest('.chip');
            if (!chip) return;
            // Single select for niche
            if (group.id === 'nicheChips') {
                group.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
            }
        });
    });
});

/* ---------- Navigation ---------- */
function goToStep(step) {
    // Hide current
    document.getElementById(`step${currentStep}`).classList.remove('active');
    // Show target
    document.getElementById(`step${step}`).classList.add('active');

    // Update progress
    document.querySelectorAll('.wizard-step').forEach(s => {
        const sNum = parseInt(s.dataset.step);
        s.classList.remove('active', 'completed');
        if (sNum === step) s.classList.add('active');
        else if (sNum < step) s.classList.add('completed');
    });

    // Update connectors
    for (let i = 1; i <= 4; i++) {
        const conn = document.getElementById(`conn${i}`);
        if (conn) conn.style.width = i < step ? '100%' : '0%';
    }

    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.lucide) lucide.createIcons();
}

/* ---------- Step 1 → 2: Research ---------- */
async function startResearch() {
    const topic = document.getElementById('topicInput').value.trim();
    if (!topic) {
        showToast('Please enter a video topic', 'error');
        return;
    }

    goToStep(2);

    // Show loading
    document.getElementById('researchLoading').style.display = 'block';
    document.getElementById('researchResults').style.display = 'none';

    // Animate progress bar
    const progressBar = document.getElementById('researchProgress');
    const statusText = document.getElementById('researchStatus');

    const steps = [
        { pct: 20, text: 'Analyzing topic trends...' },
        { pct: 45, text: 'Finding viral angles...' },
        { pct: 65, text: 'Researching key statistics...' },
        { pct: 85, text: 'Identifying audience insights...' },
        { pct: 95, text: 'Compiling research report...' },
    ];

    let stepIdx = 0;
    const progressInterval = setInterval(() => {
        if (stepIdx < steps.length) {
            progressBar.style.width = steps[stepIdx].pct + '%';
            statusText.textContent = steps[stepIdx].text;
            stepIdx++;
        }
    }, 800);

    const activeNiche = document.querySelector('#nicheChips .chip.active');
    const niche = activeNiche ? activeNiche.dataset.value : 'general';

    try {
        const data = await apiFetch('/api/research', {
            method: 'POST',
            body: JSON.stringify({ topic, niche }),
        });

        clearInterval(progressInterval);
        progressBar.style.width = '100%';
        statusText.textContent = 'Research complete!';

        researchData = data.research;

        setTimeout(() => {
            displayResearch(researchData);
            if (!data.ai_powered) {
                showToast('Running in demo mode. Add Gemini API key for real AI research.', 'info', 5000);
            }
        }, 500);
    } catch (err) {
        clearInterval(progressInterval);
        showToast('Research failed. Please try again.', 'error');
    }
}

function displayResearch(data) {
    document.getElementById('researchLoading').style.display = 'none';
    document.getElementById('researchResults').style.display = 'block';

    // Trending angles
    const anglesList = document.getElementById('researchAngles');
    anglesList.innerHTML = (data.trending_angles || []).map(a => `<li>${a}</li>`).join('');

    // Viral hooks
    const hooksList = document.getElementById('researchHooks');
    hooksList.innerHTML = (data.viral_hooks || []).map(h => `<li>${h}</li>`).join('');

    // Key facts
    const factsList = document.getElementById('researchFacts');
    factsList.innerHTML = (data.key_facts || []).map(f => `<li>${f}</li>`).join('');

    // SEO Keywords
    const keywordsDiv = document.getElementById('researchKeywords');
    keywordsDiv.innerHTML = (data.seo_keywords || []).map(k => `<span class="chip">${k}</span>`).join('');

    // Meta
    document.getElementById('researchAudience').textContent = data.target_audience || 'General audience';
    document.getElementById('researchInterest').textContent = data.estimated_interest || 'HIGH';

    if (window.lucide) lucide.createIcons();
}

/* ---------- Step 2 → 3: Script ---------- */
async function generateScript() {
    goToStep(3);

    document.getElementById('scriptLoading').style.display = 'block';
    document.getElementById('scriptResults').style.display = 'none';

    const topic = document.getElementById('topicInput').value.trim();
    const tone = document.getElementById('toneSelect').value;
    const duration = parseInt(document.getElementById('durationSelect').value);

    try {
        const data = await apiFetch('/api/generate-script', {
            method: 'POST',
            body: JSON.stringify({ topic, research: researchData, tone, duration }),
        });

        scriptData = data.script;
        displayScript(scriptData);

        if (!data.ai_powered) {
            showToast('Demo mode script. Add Gemini API key for real AI scripts.', 'info', 5000);
        }
    } catch (err) {
        showToast('Script generation failed. Please try again.', 'error');
    }
}

function displayScript(data) {
    document.getElementById('scriptLoading').style.display = 'none';
    document.getElementById('scriptResults').style.display = 'block';

    document.getElementById('scriptTitle').value = data.title || '';
    document.getElementById('scriptBody').value = data.script || '';
    document.getElementById('scriptDesc').value = data.description || '';

    // Word count
    const words = (data.script || '').split(/\s+/).filter(w => w).length;
    document.getElementById('scriptWordCount').textContent = `${words} words`;
    document.getElementById('scriptDuration').textContent = `~${Math.round(words / 2.5)}s`;
    document.getElementById('scriptThumbnail').textContent = `📸 ${data.thumbnail_text || ''}`;

    // Tags
    const tagsDiv = document.getElementById('scriptTags');
    tagsDiv.innerHTML = (data.tags || []).map(t => `<span class="chip">${t}</span>`).join('');

    if (window.lucide) lucide.createIcons();
}

async function regenerateScript() {
    showToast('Regenerating script...', 'info');
    await generateScript();
    showToast('New script generated!', 'success');
}

/* ---------- Step 4: Character ---------- */
function selectCharacter(el) {
    document.querySelectorAll('.character-card').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    selectedCharacter = el.dataset.character;
}

/* ---------- Step 4 → 5: Preview ---------- */
async function generatePreview() {
    goToStep(5);

    document.getElementById('previewLoading').style.display = 'block';
    document.getElementById('previewResults').style.display = 'none';

    const progressBar = document.getElementById('previewProgress');
    let pct = 0;
    const interval = setInterval(() => {
        pct = Math.min(pct + Math.random() * 15, 95);
        progressBar.style.width = pct + '%';
    }, 400);

    // Generate TTS voice
    const scriptText = document.getElementById('scriptBody').value;
    const voice = document.getElementById('voiceSelect').value;

    let audioUrl = '';
    try {
        const voiceData = await apiFetch('/api/generate-voice', {
            method: 'POST',
            body: JSON.stringify({ script: scriptText, voice }),
        });
        audioUrl = voiceData.audio_url || '';
    } catch (e) {
        // Voice generation optional
    }

    clearInterval(interval);
    progressBar.style.width = '100%';

    setTimeout(() => {
        document.getElementById('previewLoading').style.display = 'none';
        document.getElementById('previewResults').style.display = 'block';

        // Set preview data
        const emoji = characterEmojis[selectedCharacter] || '🤖';
        document.getElementById('previewCharacter').textContent = emoji;
        document.getElementById('previewTitle').textContent = document.getElementById('scriptTitle').value;
        document.getElementById('previewDuration').textContent = document.getElementById('durationSelect').value + 's';
        document.getElementById('previewCharName').textContent = selectedCharacter.charAt(0).toUpperCase() + selectedCharacter.slice(1);

        // Subtitle animation
        animateSubtitles(scriptText);

        // Audio
        if (audioUrl) {
            document.getElementById('audioSection').style.display = 'block';
            document.getElementById('audioPlayer').src = audioUrl;
        }

        if (window.lucide) lucide.createIcons();
    }, 500);
}

function animateSubtitles(text) {
    const el = document.getElementById('previewSubtitle');
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).slice(0, 8);
    let i = 0;

    function show() {
        if (i >= sentences.length) i = 0;
        el.style.opacity = 0;
        setTimeout(() => {
            el.textContent = sentences[i].trim().substring(0, 80) + (sentences[i].trim().length > 80 ? '...' : '');
            el.style.opacity = 1;
            el.style.transition = 'opacity 0.3s ease';
            i++;
        }, 200);
    }

    show();
    setInterval(show, 3000);
}

/* ---------- Save & Upload ---------- */
async function saveVideo() {
    const videoData = {
        title: document.getElementById('scriptTitle').value,
        description: document.getElementById('scriptDesc').value,
        tags: scriptData.tags || [],
        script: document.getElementById('scriptBody').value,
        research: researchData,
        thumbnail_text: scriptData.thumbnail_text || '',
        character: selectedCharacter,
        voice: document.getElementById('voiceSelect').value,
        duration: parseInt(document.getElementById('durationSelect').value),
        tone: document.getElementById('toneSelect').value,
    };

    try {
        await apiFetch('/api/save-video', {
            method: 'POST',
            body: JSON.stringify(videoData),
        });
        showToast('Video project saved successfully!', 'success');
        launchConfetti(80);
    } catch (err) {
        showToast('Failed to save video.', 'error');
    }
}

async function uploadToYouTube() {
    // Save first
    await saveVideo();
    showToast('YouTube upload simulated! Connect YouTube API to upload for real.', 'info', 5000);
    launchConfetti(150);
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}
