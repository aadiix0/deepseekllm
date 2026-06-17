window.addEventListener('DOMContentLoaded', () => {
    // Inject CSS to improve the "app" feel and handle the draggable area
    const style = document.createElement('style');
    style.innerHTML = `
        /* Custom draggable area for frameless/hidden title bar */
        /* We create a thin bar at the top that is draggable */
        .electron-drag-region {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 32px;
            -webkit-app-region: drag;
            z-index: 999999;
            pointer-events: auto; /* Changed to auto to ensure it triggers drag */
        }

        /* Ensure specific interactive elements are not draggable */
        /* This is a broad stroke, might need tuning based on actual DeepSeek UI */
        button, a, input, [role="button"], .interactive {
            -webkit-app-region: no-drag;
        }

        /* Hide scrollbars but allow scrolling */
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
    `;
    document.head.appendChild(style);

    // Create the draggable region div
    const dragDiv = document.createElement('div');
    dragDiv.className = 'electron-drag-region';
    document.body.appendChild(dragDiv);

    console.log('DeepSeek Desktop App Loaded');
});
