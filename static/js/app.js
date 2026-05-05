/* ============================================
   AutoTube — Global JavaScript Utilities
   ============================================ */

// Initialize Lucide icons
document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) lucide.createIcons();
    initScrollReveal();
});

/* ---------- Toast Notifications ---------- */
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = { success: 'check-circle', error: 'alert-circle', info: 'info' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i data-lucide="${icons[type] || 'info'}" style="width:18px;height:18px"></i> ${message}`;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

/* ---------- Scroll Reveal ---------- */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    reveals.forEach(el => observer.observe(el));
}

/* ---------- Animated Counter ---------- */
function animateCounter(element, target, duration = 1500) {
    let start = 0;
    const step = (timestamp) => {
        if (!start) start = timestamp;
        const progress = Math.min((timestamp - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        element.textContent = Math.floor(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

/* ---------- Typewriter Effect ---------- */
function typewriter(element, text, speed = 30) {
    return new Promise(resolve => {
        let i = 0;
        element.textContent = '';
        const timer = setInterval(() => {
            element.textContent += text.charAt(i);
            i++;
            if (i >= text.length) {
                clearInterval(timer);
                resolve();
            }
        }, speed);
    });
}

/* ---------- Confetti ---------- */
function launchConfetti(count = 100) {
    const colors = ['#00d4ff', '#7c3aed', '#f43f5e', '#10b981', '#f59e0b', '#fff'];
    for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + 'vw';
        piece.style.top = '-10px';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        piece.style.width = (Math.random() * 8 + 5) + 'px';
        piece.style.height = (Math.random() * 8 + 5) + 'px';
        document.body.appendChild(piece);

        const animation = piece.animate([
            { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
            { transform: `translateY(${window.innerHeight + 100}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
        ], { duration: Math.random() * 2000 + 1500, easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)' });

        animation.onfinish = () => piece.remove();
    }
}

/* ---------- Fetch Helper ---------- */
async function apiFetch(url, options = {}) {
    try {
        const res = await fetch(url, {
            headers: { 'Content-Type': 'application/json', ...options.headers },
            ...options,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Request failed');
        return data;
    } catch (err) {
        showToast(err.message, 'error');
        throw err;
    }
}

/* ---------- Format Number ---------- */
function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}


/* ============================================
   Suggestion Box Logic
   ============================================ */
function toggleSuggestionBox() {
    const modal = document.getElementById('suggestionModal');
    if (modal.classList.contains('open')) {
        modal.classList.remove('open');
    } else {
        modal.classList.add('open');
        document.getElementById('suggestionText').focus();
    }
}

async function submitSuggestion() {
    const textElem = document.getElementById('suggestionText');
    const text = textElem.value.trim();
    if (!text) {
        showToast('Please enter a suggestion first!', 'error');
        return;
    }

    try {
        const btn = document.querySelector('.suggestion-modal .btn');
        btn.textContent = 'Sending...';
        btn.disabled = true;

        await apiFetch('/api/suggest', {
            method: 'POST',
            body: JSON.stringify({ text })
        });

        showToast('Suggestion sent successfully! Thank you.', 'success');
        textElem.value = '';
        toggleSuggestionBox();
    } catch (e) {
        showToast('Failed to send suggestion.', 'error');
    } finally {
        const btn = document.querySelector('.suggestion-modal .btn');
        btn.textContent = 'Send Suggestion';
        btn.disabled = false;
    }
}
