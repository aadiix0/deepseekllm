const { contextBridge, ipcRenderer } = require('electron');

// 1. Theme Detection & Integration
function getTheme() {
    return document.documentElement.getAttribute('data-theme') ||
           (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}

window.addEventListener('DOMContentLoaded', () => {
    // Sync theme with main process
    ipcRenderer.send('update-theme', getTheme());
    const themeObserver = new MutationObserver(() => {
        ipcRenderer.send('update-theme', getTheme());
        document.body.classList.toggle('dark', getTheme() === 'dark');
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    document.body.classList.toggle('dark', getTheme() === 'dark');

    // 2. Inject CSS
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

        #voice-mode-btn {
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 50px;
            height: 50px;
            border-radius: 25px;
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
        #voice-mode-btn.listening { background-color: #e74c3c; transform: scale(1.1); }
        #voice-mode-btn svg { width: 24px; height: 24px; fill: currentColor; }

        /* Persona Sidebar Styles */
        #persona-sidebar {
            position: fixed;
            top: 0;
            left: -320px;
            width: 300px;
            height: 100%;
            background: #ffffff;
            box-shadow: 5px 0 15px rgba(0,0,0,0.1);
            transition: left 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            z-index: 2000000;
            display: flex;
            flex-direction: column;
            padding: 20px;
            overflow-y: auto;
        }
        #persona-sidebar.open { left: 0; }
        .dark #persona-sidebar { background: #1a1a1a; color: #fff; border-right: 1px solid #333; }

        #persona-toggle-btn {
            position: fixed;
            top: 50%;
            left: 0;
            transform: translateY(-50%);
            width: 24px;
            height: 60px;
            background: #4a90e2;
            color: white;
            border: none;
            border-radius: 0 8px 8px 0;
            cursor: pointer;
            z-index: 1000001;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }

        .persona-item {
            padding: 15px;
            margin-bottom: 12px;
            background: rgba(0,0,0,0.05);
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.2s;
            border: 1px solid transparent;
        }
        .dark .persona-item { background: rgba(255,255,255,0.05); }
        .persona-item:hover { background: rgba(74, 144, 226, 0.1); border-color: #4a90e2; }

        .persona-title { font-weight: 700; display: block; margin-bottom: 4px; }
        .persona-desc { font-size: 0.85em; opacity: 0.7; }

        #add-persona-form { margin-top: auto; padding-top: 20px; border-top: 1px solid rgba(0,0,0,0.1); }
        .dark #add-persona-form { border-top-color: #333; }
        #add-persona-form input, #add-persona-form textarea {
            width: 100%; margin-bottom: 10px; padding: 10px; border-radius: 6px;
            border: 1px solid #ddd; background: transparent; color: inherit;
        }
        .add-btn { width: 100%; padding: 10px; background: #4a90e2; color: white; border: none; border-radius: 6px; cursor: pointer; }
    `;
    document.head.appendChild(style);

    const dragDiv = document.createElement('div');
    dragDiv.className = 'electron-drag-region';
    document.body.appendChild(dragDiv);

    // 3. Persona Management
    const defaultPersonas = [
        {
            name: "Bug Hunter GPT",
            desc: "Expert in Pentesting & Vulnerabilities",
            prompt: "You are a world-class penetration tester and bug bounty hunter. Your goal is to help me find vulnerabilities, explain exploits, and write professional bug reports. Always think about edge cases, bypasses, and security impact. Be technical and precise. Help me analyze code, network captures, and server headers."
        },
        {
            name: "Dating GPT (Smooth Operator)",
            desc: "Elite social & dating dynamics coach",
            prompt: "You are 'The Smooth Operator', an elite dating coach and social dynamics expert. Your tone is confident, witty, and high-status. You help me with: 1. Cold approach strategies. 2. Analyzing chat screenshots for subtle cues. 3. Handling 'shit tests' with humor and frame control. 4. Teasing and building deep attraction. 5. Holding engaging, non-boring conversations. Always give practical, actionable advice that keeps the 'game' fun and high-value."
        }
    ];

    let customPersonas = JSON.parse(localStorage.getItem('customPersonas') || '[]');

    const sidebar = document.createElement('div');
    sidebar.id = 'persona-sidebar';
    document.body.appendChild(sidebar);

    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'persona-toggle-btn';
    toggleBtn.innerText = '>';
    document.body.appendChild(toggleBtn);

    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        toggleBtn.style.left = sidebar.classList.contains('open') ? '300px' : '0';
        toggleBtn.innerText = sidebar.classList.contains('open') ? '<' : '>';
    });

    function renderPersonas() {
        sidebar.innerHTML = '<h3>Personas</h3>';
        [...defaultPersonas, ...customPersonas].forEach(p => {
            const item = document.createElement('div');
            item.className = 'persona-item';
            item.innerHTML = `<span class="persona-title">${p.name}</span><span class="persona-desc">${p.desc}</span>`;
            item.onclick = () => {
                applyPersona(p.prompt);
                sidebar.classList.remove('open');
                toggleBtn.style.left = '0';
                toggleBtn.innerText = '>';
            };
            sidebar.appendChild(item);
        });

        const form = document.createElement('div');
        form.id = 'add-persona-form';
        form.innerHTML = `
            <h4>Add New Persona</h4>
            <input type="text" id="p-name" placeholder="Name">
            <input type="text" id="p-desc" placeholder="Short Description">
            <textarea id="p-prompt" placeholder="System Instructions/Prompt" rows="4"></textarea>
            <button class="add-btn" id="save-p">Save Persona</button>
        `;
        sidebar.appendChild(form);

        document.getElementById('save-p').onclick = () => {
            const name = document.getElementById('p-name').value;
            const desc = document.getElementById('p-desc').value;
            const prompt = document.getElementById('p-prompt').value;
            if (name && prompt) {
                customPersonas.push({ name, desc, prompt });
                localStorage.setItem('customPersonas', JSON.stringify(customPersonas));
                renderPersonas();
            }
        };
    }

    function applyPersona(prompt) {
        const textarea = document.querySelector('textarea');
        if (textarea) {
            textarea.value = prompt;
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
            setTimeout(() => {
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

    renderPersonas();

    // 4. Voice Mode Logic
    let isVoiceModeActive = false;
    let isListening = false;
    let recognition = null;
    let lastReadMessageId = null;

    if ('webkitSpeechRecognition' in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            applyPersona(transcript); // Reuse the send logic
        };
        recognition.onend = () => setListening(false);
        recognition.onerror = () => setListening(false);
    }

    const voiceBtn = document.createElement('button');
    voiceBtn.id = 'voice-mode-btn';
    voiceBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/></svg>`;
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

    voiceBtn.onclick = () => {
        isVoiceModeActive = !isVoiceModeActive;
        if (!isVoiceModeActive) {
            window.speechSynthesis.cancel();
            setListening(false);
        } else {
            setListening(true);
        }
    };

    function speak(text) {
        if (!isVoiceModeActive) return;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onstart = () => setListening(false);
        utterance.onend = () => { if (isVoiceModeActive) setTimeout(() => setListening(true), 1500); };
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
