document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();

    // --- Tab Navigation ---
    const navItems = document.querySelectorAll('.nav-item[data-tab]');
    const sections = document.querySelectorAll('.settings-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;
            
            // UI Update
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            sections.forEach(s => s.classList.add('hidden'));
            sections.forEach(s => s.classList.remove('active')); // Cleanup animation classes if any
            
            const target = document.getElementById(tab + '-section');
            if (target) {
                target.classList.remove('hidden');
                target.classList.add('active');
            }
        });
    });

    // --- Theme Logic ---
    const themeBtns = document.querySelectorAll('.theme-btn');
    
    // Load saved theme
    const savedTheme = localStorage.getItem('velo-theme') || 'auto';
    applyTheme(savedTheme);
    updateThemeUI(savedTheme);

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            applyTheme(theme);
            updateThemeUI(theme);
            localStorage.setItem('velo-theme', theme);
        });
    });

    function applyTheme(theme) {
        if (theme === 'auto') {
            document.body.removeAttribute('data-theme');
            // If we wanted to react to system preference changes dynamically:
            // const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            // But usually just removing data-theme allows CSS media queries or default dark vars to work.
            // Since our default is dark, we only need to add data-theme="light" if forced light.
        } else {
            document.body.setAttribute('data-theme', theme);
        }
    }

    function updateThemeUI(activeTheme) {
        themeBtns.forEach(btn => {
            if (btn.dataset.theme === activeTheme) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // --- General Pill Logic (Visual) ---
    const pillGroups = document.querySelectorAll('.pill-group');
    pillGroups.forEach(group => {
        // Skip theme pills as they have custom logic
        if (group.querySelector('.theme-btn')) return;

        const pills = group.querySelectorAll('.pill-option');
        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                pills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
            });
        });
    });

    // --- Hash Navigation Logic ---
    function checkHash() {
        const hash = window.location.hash.substring(1); // remove #
        if (hash) {
            const targetTab = document.querySelector(`.nav-item[data-tab="${hash}"]`);
            if (targetTab) {
                targetTab.click();
            }
        }
    }
    
    // Check on load
    checkHash();
});
