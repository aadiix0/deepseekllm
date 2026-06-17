# DeepSeek Desktop

A polished Windows desktop application for DeepSeek using the web version, designed to feel like the Claude or Perplexity apps.

## Features
- **Global Shortcut:** Press `Alt + Space` to quickly show or hide the app from anywhere.
- **System Tray Integration:** Runs in the system tray. Closing the window hides it to the tray for instant access.
- **Modern UI:** Frameless design with integrated Windows controls for a native look and feel.
- **Voice Mode (NEW):** Click the microphone button in the bottom right to enable "Talk Back" mode. The app will read AI responses aloud.
- **In-App Login (NEW):** Handles Google, GitHub, and other login pop-ups within the app smoothly.
- **Custom Draggable Region:** Drag the app by the top bar just like a native window.
- **External Link Handling:** Opens non-login external links in your default web browser.
- **Session Persistence:** Keeps you logged in across restarts.

## Installation for Users
1. Download the latest `.exe` from the [Releases](#) page (if available).
2. Run the installer and follow the prompts.

## Development and Building

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher recommended)

### Run in Development
```bash
# Install dependencies
npm install

# Start the app
npm start
```

### Build the Windows Installer (.exe)
```bash
# Create a production build
npm run dist
```
The installer will be generated in the `dist/` directory.

## Configuration
- **Shortcut:** The default global shortcut is `Alt + Space`. You can modify this in `main.js`.
- **Voice Mode:** Uses the built-in system voices (Free & Simple). Enable it via the floating button in the app.
