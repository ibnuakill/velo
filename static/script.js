document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('urlInput');
    const submitBtn = document.getElementById('submitBtn');
    const pasteBtn = document.getElementById('pasteBtn');
    const statusDiv = document.getElementById('status');
    const resultArea = document.getElementById('resultArea');
    
    // Elements to update
    const thumbnailImg = document.getElementById('thumbnail');
    const videoTitle = document.getElementById('videoTitle');
    const platformTag = document.getElementById('platformTag');
    const downloadBtn = document.getElementById('downloadBtn');
    const durationBadge = document.getElementById('durationBadge');

    // Settings Pills Logic
    const pills = document.querySelectorAll('.pill');
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            const setting = pill.dataset.setting;
            // Deselect other pills in same group
            document.querySelectorAll(`.pill[data-setting="${setting}"]`).forEach(p => p.classList.remove('active'));
            // Select clicked
            pill.classList.add('active');
        });
    });

    submitBtn.addEventListener('click', handleSubmission);
    
    // Paste button logic
    if (pasteBtn) {
        pasteBtn.addEventListener('click', async () => {
            try {
                const text = await navigator.clipboard.readText();
                urlInput.value = text;
                urlInput.focus();
            } catch (err) {
                console.error('Failed to read clipboard', err);
            }
        });
    }

    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSubmission();
    });

    async function handleSubmission() {
        const url = urlInput.value.trim();
        if (!url) return;
        
        // Determine active mode
        let mode = 'auto';
        if (document.getElementById('btn-audio').classList.contains('active')) {
            mode = 'audio';
        } else if (document.getElementById('btn-mute').classList.contains('active')) {
            mode = 'mute';
        }

        // Reset UI
        statusDiv.textContent = "processing...";
        statusDiv.classList.remove('hidden');
        resultArea.classList.add('hidden');
        submitBtn.disabled = true;
        
        try {
            const response = await fetch('/api/info', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ url, mode }),
            });

            const data = await response.json();

            if (response.ok) {
                statusDiv.classList.add('hidden');
                
                videoTitle.textContent = data.title;
                platformTag.textContent = data.platform.toUpperCase();
                thumbnailImg.src = data.thumbnail;
                
                if (data.duration) {
                    const mins = Math.floor(data.duration / 60);
                    const secs = data.duration % 60;
                    durationBadge.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
                }

                if (data.url) {
                    // Update download button text based on mode
                    let btnText = "download";
                    if (data.mode === 'audio') btnText = "download audio";
                    else if (data.mode === 'mute') btnText = "download muted video";

                    downloadBtn.href = data.url;
                    downloadBtn.innerHTML = `${btnText} <i data-lucide="download"></i>`;
                } else {
                    downloadBtn.href = data.webpage_url || url;
                    downloadBtn.innerHTML = `open link <i data-lucide="external-link"></i>`;
                }

                // Re-render icons for new elements
                lucide.createIcons();
                resultArea.classList.remove('hidden');
            } else {
                statusDiv.textContent = data.detail || "error processing video";
            }

        } catch (error) {
            console.error(error);
            statusDiv.textContent = "failed to connect to server";
        } finally {
            submitBtn.disabled = false;
        }
    }

    // --- Mobile Menu Logic ---
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const closeMenuBtn = document.getElementById('close-menu-btn');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    function toggleMenu() {
        mobileMenuOverlay.classList.toggle('active');
        document.body.style.overflow = mobileMenuOverlay.classList.contains('active') ? 'hidden' : ''; // Prevent scrolling
    }

    if (hamburgerBtn) {
        hamburgerBtn.addEventListener('click', toggleMenu);
    }
    if (closeMenuBtn) {
        closeMenuBtn.addEventListener('click', toggleMenu);
    }
    
    // Close menu when a link is clicked
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            toggleMenu();
        });
    });

});
