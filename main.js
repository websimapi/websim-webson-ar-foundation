// No longer need to import arjs as it's loaded via a script tag.
// import 'arjs';

window.addEventListener('DOMContentLoaded', () => {
    const scene = document.querySelector('a-scene');
    const camera = document.querySelector('a-camera');
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingMessage = document.getElementById('loading-message');
    const startButton = document.getElementById('start-button');
    const spinner = document.querySelector('.spinner');

    // --- UTILITY FUNCTIONS ---
    const showLoadingMessage = (message, showStart = false, showSpinner = true) => {
        loadingMessage.textContent = message;
        startButton.style.display = showStart ? 'block' : 'none';
        spinner.style.display = showSpinner ? 'block' : 'none';
        loadingOverlay.style.display = 'flex';
    };

    const hideLoadingOverlay = () => {
        loadingOverlay.style.display = 'none';
    };

    // --- PERMISSION AND INITIALIZATION LOGIC ---

    const initAR = () => {
        // Show spinner and update message
        showLoadingMessage('Starting AR scene...', false, true);

        // --- AR.JS EVENT LISTENERS ---
        // Setup listeners before enabling the components
        const scene = document.querySelector('a-scene');
        const camera = document.querySelector('a-camera');

        // Fired when the GPS camera system has successfully initialized.
        camera.addEventListener('gps-camera-update-position', () => {
            hideLoadingOverlay();
        }, { once: true }); // Only need this once to hide the overlay

        // Fired if there's an error getting the GPS position.
        scene.addEventListener('arjs-gps-camera-error', (event) => {
            let message = 'An unknown error occurred with location services.';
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
            showLoadingMessage(message, false, false);
        });

        // Add a tiny delay to ensure the UI has updated before starting the AR system,
        // which can be resource-intensive.
        setTimeout(() => {
            // Enable AR.js components
            scene.setAttribute('arjs', 'enabled', true);
            camera.setAttribute('gps-camera', 'enabled', true);
        }, 100);
    };

    const startARExperience = () => {
        // Wait for the A-Frame scene to be fully loaded before initializing AR
        if (scene.hasLoaded) {
            initAR();
        } else {
            scene.addEventListener('loaded', initAR, { once: true });
        }
    };

    // Always require a user gesture to start.
    showLoadingMessage('Tap to start the AR experience.', true, false);
    startButton.addEventListener('click', startARExperience, { once: true });

    // Handle camera access errors, often from user denial.
    window.addEventListener('camera-error', (e) => {
        showLoadingMessage('Camera access denied. Please enable camera access in your browser settings to use this application.', false, false);
    });
});