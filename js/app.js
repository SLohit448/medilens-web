/**
 * MediLens Application Logic
 */

const app = {
    state: {
        currentView: 'home',
        lastResult: null,
        isAnalyze: false
    },

    router: {
        navigate: (viewId) => {
            // Hide all views
            document.querySelectorAll('.view-section').forEach(el => {
                el.classList.add('hidden');
                el.classList.remove('active-view');
            });

            // Show target view
            const target = document.getElementById(`view-${viewId}`);
            if (target) {
                target.classList.remove('hidden');
                target.classList.add('active-view');

                // Trigger specific view logic
                if (viewId === 'scan') app.camera.start();
                else app.camera.stop(); // Save battery
            } else {
                console.error(`View ${viewId} not found`);
            }

            app.state.currentView = viewId;
        }
    },

    camera: {
        stream: null,
        videoElement: null,

        init: () => {
            app.camera.videoElement = document.getElementById('camera-feed');
        },

        start: async () => {
            if (!app.camera.videoElement) app.camera.init();

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'environment' }
                });
                app.camera.stream = stream;
                app.camera.videoElement.srcObject = stream;

                document.getElementById('upload-placeholder').classList.add('hidden');
            } catch (err) {
                console.warn("Camera access denied or not available", err);
                document.getElementById('upload-placeholder').classList.remove('hidden');
            }
        },

        stop: () => {
            if (app.camera.stream) {
                app.camera.stream.getTracks().forEach(track => track.stop());
                app.camera.stream = null;
            }
        },

        capture: () => {
            // For now, we simulate a capture since we might mock the analysis anyway
            // In a real app, we'd draw video frame to canvas
            app.analysis.start();
        }
    },

    analysis: {
        start: async () => {
            // updates UI
            const overlay = document.getElementById('analysis-overlay');
            const stepText = document.getElementById('analysis-step');

            overlay.classList.remove('hidden');

            // Steps simulation
            stepText.textContent = "Uploading image...";
            await new Promise(r => setTimeout(r, 800));

            stepText.textContent = "Processing with Azure Vision...";
            await new Promise(r => setTimeout(r, 1200));

            stepText.textContent = "Consulting Knowledge Graph...";

            // Call Service
            const result = await window.AzureService.analyzeImage(null); // passing null for mock
            app.state.lastResult = result;

            app.analysis.showResult(result);
            overlay.classList.add('hidden');
        },

        showResult: (result) => {
            // Populate DOM
            document.getElementById('result-title').textContent = result.condition;
            document.getElementById('result-subtitle').textContent = `Confidence: ${(result.confidence * 100).toFixed(0)}%`;
            document.getElementById('result-description').textContent = result.description + "\n\n" + result.recommendation;

            const riskLabel = document.getElementById('risk-label');
            const riskBar = document.getElementById('risk-bar');

            // Risk Logic
            if (result.severity === 'high') {
                riskLabel.textContent = "High Concern";
                riskLabel.className = "text-sm font-bold text-red-600";
                riskBar.style.width = '90%';
                riskBar.className = "h-full bg-red-500 w-0 transition-all duration-1000";
            } else if (result.severity === 'medium') {
                riskLabel.textContent = "Modern Concern";
                riskLabel.className = "text-sm font-bold text-yellow-600";
                riskBar.style.width = '60%';
                riskBar.className = "h-full bg-yellow-500 w-0 transition-all duration-1000";
            } else {
                riskLabel.textContent = "Low Concern";
                riskLabel.className = "text-sm font-bold text-emerald-600";
                riskBar.style.width = '30%';
                riskBar.className = "h-full bg-emerald-500 w-0 transition-all duration-1000";
            }

            app.router.navigate('results');
        }
    }
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Capture Button
    document.getElementById('capture-btn').addEventListener('click', app.camera.capture);

    // File Input Helper
    document.getElementById('file-input').addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            app.analysis.start(); // Auto start on upload
        }
    });

    // Speak Button
    document.getElementById('btn-listen').addEventListener('click', () => {
        if (app.state.lastResult) {
            const text = `Preliminary assessment suggests ${app.state.lastResult.condition}. ${app.state.lastResult.description}`;
            window.AzureService.speak(text);
        }
    });

    // Init Icons
    lucide.createIcons();
});

// Expose for debug
window.app = app;
