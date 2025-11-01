window.addEventListener('DOMContentLoaded', () => {
    const scene = document.querySelector('a-scene');
    const camera = document.querySelector('a-camera');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingMessage = document.getElementById('loading-message');
    const startButton = document.getElementById('start-button');
    let isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

    // --- UTILITY FUNCTIONS ---
    const showLoadingMessage = (message, showStart = false) => {
        loadingMessage.textContent = message;
        startButton.style.display = showStart ? 'block' : 'none';
        loadingOverlay.style.display = 'flex';
    };

    const hideLoadingOverlay = () => {
        loadingOverlay.style.display = 'none';
    };

    // --- PERMISSION AND INITIALIZATION LOGIC ---

    const startARExperience = () => {
        // Hide button and show spinner again during final init
        startButton.style.display = 'none';
        document.querySelector('.spinner').style.display = 'block';
        loadingMessage.textContent = 'Starting AR scene...';

        // Manually trigger the AR.js initialization process after user interaction
        // This is often necessary for iOS to grant motion sensor access.
        if (scene.hasLoaded) {
            // If scene is already loaded, we might need to kickstart AR.js components
            if (camera.components['gps-camera']) {
                camera.components['gps-camera'].play();
            }
        }
        // The scene's built-in logic will continue, and events will hide the overlay.
    };

    // On iOS, a user interaction is required to access motion sensors.
    // We display a "Tap to Start" button to get this interaction.
    if (isIOS) {
        showLoadingMessage('Tap to start the AR experience.', true);
        startButton.addEventListener('click', startARExperience, { once: true });
    } else {
        showLoadingMessage('Initializing AR...');
    }

    // --- AR.JS EVENT LISTENERS ---

    // Fired when the GPS camera system has successfully initialized.
    camera.addEventListener('gps-camera-update-position', () => {
        hideLoadingOverlay();
    });

    // Fired if there's an error getting the GPS position.
    scene.addEventListener('arjs-gps-camera-error', (event) => {
        let message = 'An unknown error occurred.';
        if (event.detail && event.detail.code) {
            switch (event.detail.code) {
                case 1:
                    message = 'Location access denied. Please enable location services in your browser settings.';
                    break;
                case 2:
                    message = 'Could not determine your location. Please ensure you have a clear view of the sky.';
                    break;
                case 3:
                    message = 'Location request timed out. Please try again.';
                    break;
            }
        }
        showLoadingMessage(message, false);
        document.querySelector('.spinner').style.display = 'none'; // Hide spinner on error
    });

    // Handle camera access errors, often from user denial.
    window.addEventListener('camera-error', (e) => {
        showLoadingMessage('Camera access denied. Please enable camera access in your browser settings to use this application.', false);
        document.querySelector('.spinner').style.display = 'none';
    });
});