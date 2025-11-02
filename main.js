window.addEventListener('DOMContentLoaded', () => {
    const sceneEl = document.querySelector('a-scene');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingMessage = document.getElementById('loading-message');
    const startButton = document.getElementById('start-button');
    const spinner = document.querySelector('.spinner');

    const startARExperience = () => {
        // Hide the start button and show the spinner
        startButton.style.display = 'none';
        spinner.style.display = 'block';
        loadingMessage.textContent = 'Starting AR scene... Please wait.';

        // Add a class to the body to un-hide the scene and let it initialize.
        document.body.classList.remove('ar-not-started');
        document.body.classList.add('ar-mode-started');

        // Listen for GPS initialization to hide the loading screen
        const camera = sceneEl.camera.el; // Best way to get camera after scene is setup
        camera.addEventListener('gps-camera-update-position', () => {
            loadingOverlay.style.display = 'none';
        }, { once: true });

        // Handle GPS errors
        sceneEl.addEventListener('arjs-gps-camera-error', (event) => {
            let message = 'An unknown error occurred with location services.';
            if (event.detail && event.detail.code) {
                switch (event.detail.code) {
                    case 1:
                        message = 'Location access denied. Please enable location services in your browser settings.';
                        break;
                    case 2:
                        message = 'Could not determine your location. Please ensure you have a clear view of the sky or move to an open area.';
                        break;
                    case 3:
                        message = 'Location request timed out. Please try again.';
                        break;
                }
            }
            loadingMessage.textContent = message;
            spinner.style.display = 'none';
        });
    };
    
    // Initial UI state
    loadingMessage.textContent = 'Tap to start the AR experience.';
    startButton.style.display = 'block';
    spinner.style.display = 'none';

    startButton.addEventListener('click', startARExperience, { once: true });
});