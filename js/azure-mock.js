/**
 * Azure Service Mock
 * Simulates calls to Azure OpenAI and Azure Document Intelligence
 */
const AzureService = {

    /**
     * Simulates analyzing a skin image
     * Returns a Promise that resolves with a diagnosis
     */
    analyzeImage: async (imageData) => {
        return new Promise((resolve) => {
            // Simulate network delay (1.5s - 3s)
            const delay = 1500 + Math.random() * 1500;

            setTimeout(() => {
                // Return a mock diagnosis result
                // In a real app, this would call /api/analyze which calls GPT-4o with Vision
                resolve({
                    condition: "Eczema (Atopic Dermatitis)",
                    confidence: 0.92,
                    severity: "medium", // low, medium, high
                    description: "The visual patterns indicate localized inflammation consistent with eczema. Areas of redness and dry scaling are visible.",
                    recommendation: "Moisturize frequently. Avoid harsh soaps. Consult a doctor if itching persists or signs of infection appear.",
                    isMedicalEmergency: false
                });
            }, delay);
        });
    },

    /**
     * Simulates Text-to-Speech using the Browser API as a reliable fallback
     * (Real Azure Speech is complex to authentication client-side without a backend proxy)
     */
    speak: (text) => {
        return new Promise((resolve, reject) => {
            if (!window.speechSynthesis) {
                console.error("Speech Synthesis not supported");
                reject("Not supported");
                return;
            }

            // Cancel any current speaking
            window.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.0;
            utterance.pitch = 1.0;
            utterance.lang = 'en-US';

            utterance.onend = () => resolve();
            utterance.onerror = (e) => reject(e);

            window.speechSynthesis.speak(utterance);
        });
    }
};

window.AzureService = AzureService;
