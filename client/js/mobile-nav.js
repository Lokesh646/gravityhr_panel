const initMobileNav = () => {
    // ----------------------------------------------------
    // 1. Setup Drawer Hamburger Menu
    // ----------------------------------------------------
    if (!document.getElementById('mobileMenuBtn')) {
        const btn = document.createElement('button');
        btn.id = 'mobileMenuBtn';
        btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
        document.body.appendChild(btn);

        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);

        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            const toggleSidebar = () => {
                sidebar.classList.toggle('mobile-open');
                overlay.classList.toggle('active');
                btn.innerHTML = sidebar.classList.contains('mobile-open') ? '<i class="fa-solid fa-times"></i>' : '<i class="fa-solid fa-bars"></i>';
            };

            const closeSidebar = () => {
                sidebar.classList.remove('mobile-open');
                overlay.classList.remove('active');
                btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
            };

            btn.addEventListener('click', toggleSidebar);
            overlay.addEventListener('click', closeSidebar);

            // Close when clicking nav items inside sidebar (useful for SPA behavior on mobile)
            const navLinks = sidebar.querySelectorAll('a, .nav-item');
            navLinks.forEach(link => link.addEventListener('click', closeSidebar));
        }
    }

    // ----------------------------------------------------
    // 2. Setup Bottom Navigation Bar (Mobile)
    // ----------------------------------------------------
    if (!document.querySelector('.bottom-nav-bar')) {
        const bottomNav = document.createElement('nav');
        bottomNav.className = 'bottom-nav-bar';
        bottomNav.innerHTML = `
            <a href="dashboard.html" class="bottom-nav-item" data-page="dashboard">
                <i class="fa-solid fa-house"></i><span>Home</span>
            </a>
            <a href="tasks.html" class="bottom-nav-item" data-page="tasks">
                <i class="fa-solid fa-list-check"></i><span>Tasks</span>
            </a>
            <a href="timer.html" class="bottom-nav-item" data-page="timer">
                <i class="fa-solid fa-clock"></i><span>Timer</span>
            </a>
            <a href="reports.html" class="bottom-nav-item" data-page="reports">
                <i class="fa-solid fa-chart-pie"></i><span>Reports</span>
            </a>
            <a href="user.html" class="bottom-nav-item" data-page="user">
                <i class="fa-solid fa-user"></i><span>Profile</span>
            </a>
        `;
        document.body.appendChild(bottomNav);

        // Highlight active page
        const currentPage = document.body.getAttribute('data-page');
        if (currentPage) {
            const activeLink = bottomNav.querySelector(`[data-page="${currentPage}"]`);
            if (activeLink) activeLink.classList.add('active');
        }
    }

    // ----------------------------------------------------
    // 3. Inject data-label to Table Cells (for Mobile Cards)
    // ----------------------------------------------------
    const updateTableLabels = () => {
        const tables = document.querySelectorAll('.data-table');
        tables.forEach(table => {
            const headers = Array.from(table.querySelectorAll('th')).map(th => th.textContent.replace(/\\s+/g, ' ').trim());
            const rows = table.querySelectorAll('tbody tr');
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                cells.forEach((cell, index) => {
                    if (headers[index]) {
                        cell.setAttribute('data-label', headers[index].replace('▼', '').replace('▲', '').trim());
                    }
                });
            });
        });
    };

    // Run initially and then attach observer for dynamic tables
    updateTableLabels();
    
    // Watch for dynamic DOM changes (like script.js injecting rows)
    const observer = new MutationObserver(mutations => {
        let shouldUpdate = false;
        mutations.forEach(m => {
            if (m.addedNodes.length > 0 && (m.target.tagName === 'TBODY' || m.target.classList.contains('table-container'))) {
                shouldUpdate = true;
            }
        });
        if (shouldUpdate) updateTableLabels();
    });
    
    document.querySelectorAll('.data-table, .table-container').forEach(el => {
        observer.observe(el, { childList: true, subtree: true });
    });
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMobileNav);
} else {
    initMobileNav();
}

// ----------------------------------------------------
// 4. Global Toast System (UI Consistency)
// ----------------------------------------------------
window.showToast = function(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOutFast 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
};
