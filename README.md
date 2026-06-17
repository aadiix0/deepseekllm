# DeepSeek Desktop

A polished Windows desktop application for DeepSeek using the web version, designed to feel like the Claude or Perplexity apps.

## Features
- **Global Shortcut:** Press `Alt + Space` to quickly show or hide the app from anywhere.
- **System Tray Integration:** Runs in the system tray. Closing the window hides it to the tray for instant access.
- **Modern UI:** Frameless design with integrated Windows controls and automatic Dark Mode syncing.
- **Custom Personas (NEW):** A slide-out sidebar (on the left) lets you switch between pre-programmed personas like **Bug Hunter GPT** and **Dating GPT (Smooth Operator)**. You can also create and save your own custom personas.
- **Voice Mode:** Click the microphone button in the bottom right to enable "Talk Back" mode. The app will read AI responses aloud and listen for your voice.
- **In-App Login:** Handles Google, GitHub, and other login pop-ups within the app smoothly.
- **Custom Draggable Region:** Drag the app by the very top edge.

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

## Pre-programmed Personas
- **Bug Hunter GPT:** Expert in penetration testing, exploits, and vulnerability reporting.
- **Dating GPT (Smooth Operator):** Elite coach for cold approach, conversation teasing, and analyzing chat screenshots.
