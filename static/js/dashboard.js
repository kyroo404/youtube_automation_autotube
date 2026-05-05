// Dashboard JavaScript
document.addEventListener('DOMContentLoaded', () => {
    // Highlight current nav
    const path = window.location.pathname;
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === path) {
            link.classList.add('active');
        }
    });

    // Animate stat counters
    document.querySelectorAll('.stat-value[data-target]').forEach(el => {
        const target = parseInt(el.dataset.target) || 0;
        if (target > 0) animateCounter(el, target);
    });
});

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}
