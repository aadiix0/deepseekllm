const { contextBridge, ipcRenderer } = require('electron');

// 1. Theme Detection
function getTheme() {
    return document.documentElement.getAttribute('data-theme') ||
           (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

// 2. Main logic
window.addEventListener('DOMContentLoaded', () => {
    // Sync theme with main process
    const theme = getTheme();
    ipcRenderer.send('update-theme', theme);

    // Watch for theme changes
    const themeObserver = new MutationObserver(() => {
        ipcRenderer.send('update-theme', getTheme());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Inject CSS
    const style = document.createElement('style');
    style.innerHTML = `
        .electron-drag-region {
            position: fixed;
            top: 0;
            left: 0;
            width: calc(100% - 150px);
            height: 8px;
            -webkit-app-region: drag;
            z-index: 999999;
            pointer-events: auto;
        }

        button, a, input, [role="button"], textarea, .interactive {
            -webkit-app-region: no-drag !important;
        }

        ::-webkit-scrollbar {
            width: 8px;
            height: 8px;
        }
        ::-webkit-scrollbar-thumb {
            background: #ccc;
            border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: #aaa;
        }

        #voice-mode-btn {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 60px;
            height: 60px;
            border-radius: 30px;
            background-color: #4a90e2;
            color: white;
            border: none;
            cursor: pointer;
            z-index: 1000000;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 15px rgba(0,0,0,0.3);
            transition: all 0.3s ease;
        }
        #voice-mode-btn.listening {
            background-color: #e74c3c;
            transform: scale(1.1);
            box-shadow: 0 0 20px rgba(231, 76, 60, 0.5);
        }
        #voice-mode-btn svg {
            width: 28px;
            height: 28px;
            fill: currentColor;
        }

        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); }
        }
        .listening svg {
            animation: pulse 1.5s infinite;
        }
    `;
    document.head.appendChild(style);

    const dragDiv = document.createElement('div');
    dragDiv.className = 'electron-drag-region';
    document.body.appendChild(dragDiv);

    // Voice Mode Logic
    let isVoiceModeActive = false;
    let isListening = false;
    let lastReadMessageId = null;
    let recognition = null;

    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log('Recognized:', transcript);
            sendToDeepSeek(transcript);
        };

        recognition.onend = () => {
            setListening(false);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            setListening(false);
        };
    }

    const voiceBtn = document.createElement('button');
    voiceBtn.id = 'voice-mode-btn';
    voiceBtn.innerHTML = `
        <svg viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
        </svg>
    `;
    document.body.appendChild(voiceBtn);

    function setListening(val) {
        isListening = val;
        voiceBtn.classList.toggle('listening', isListening);
        if (isListening && recognition) {
            try { recognition.start(); } catch(e) {}
        } else if (recognition) {
            recognition.stop();
        }
    }

    voiceBtn.addEventListener('click', () => {
        isVoiceModeActive = !isVoiceModeActive;
        voiceBtn.classList.toggle('active', isVoiceModeActive);

        if (isVoiceModeActive) {
            startVoiceCycle();
        } else {
            window.speechSynthesis.cancel();
            setListening(false);
        }
    });

    function startVoiceCycle() {
        if (!isVoiceModeActive) return;
        window.speechSynthesis.cancel();
        setListening(true);
    }

    function sendToDeepSeek(text) {
        const textarea = document.querySelector('textarea');
        if (textarea) {
            textarea.value = text;
            textarea.dispatchEvent(new Event('input', { bubbles: true }));

            setTimeout(() => {
                // Try to find the send button.
                // In many modern LLM UIs, the send button is the one with the arrow icon.
                const buttons = document.querySelectorAll('button');
                for (const btn of buttons) {
                    if (btn.querySelector('svg') && !btn.disabled) {
                        btn.click();
                        break;
                    }
                }
            }, 500);
        }
    }

    function speak(text) {
        if (!isVoiceModeActive) return;
        const utterance = new SpeechSynthesisUtterance(text);

        utterance.onstart = () => setListening(false);
        utterance.onend = () => {
            if (isVoiceModeActive) {
                setTimeout(() => setListening(true), 1000);
            }
        };

        window.speechSynthesis.speak(utterance);
    }

    const observer = new MutationObserver(() => {
        if (!isVoiceModeActive || isListening) return;

        const messages = document.querySelectorAll('.ds-markdown.ds-markdown--block');
        if (messages.length > 0) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage !== lastReadMessageId) {
                clearTimeout(window.voiceTimeout);
                window.voiceTimeout = setTimeout(() => {
                    speak(lastMessage.innerText);
                    lastReadMessageId = lastMessage;
                }, 2500);
            }
        }
    });

    observer.observe(document.body, { childList: true, subtree: true });
});
