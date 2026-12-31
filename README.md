# StackAI – Desktop AI Chatbot

A lightweight, customizable AI chatbot desktop application powered by Google's Gemini API, built using Electron, React, and Node.js.

StackAI brings AI-powered conversations directly to your desktop through a standalone Windows application. It provides a clean chat interface, customizable appearance, adjustable window transparency, global keyboard shortcuts, and secure local API key storage.

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [Screenshots](#screenshots)
4. [Technology Stack](#technology-stack)
5. [Application Architecture](#application-architecture)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Environment and API Configuration](#environment-and-api-configuration)
9. [How It Works](#how-it-works)
10. [Keyboard Shortcuts](#keyboard-shortcuts)
11. [Security](#security)
12. [Building the Windows Application](#building-the-windows-application)
13. [Development](#development)
14. [Troubleshooting](#troubleshooting)
15. [Future Improvements](#future-improvements)
16. [Contributing](#contributing)
17. [License](#license)

---

## Overview

StackAI is a desktop-based AI chatbot designed to make interacting with Google's Gemini AI convenient and accessible.

Instead of opening a browser every time you need AI assistance, StackAI provides a dedicated desktop interface that can be opened, hidden, or displayed as a smaller popup using global keyboard shortcuts.

The application uses Electron to provide native desktop functionality and React to build the user interface. Communication with Gemini happens through the Electron main process, keeping API-related operations outside the renderer process.

Users can configure their own Gemini API key, which is encrypted and stored locally using Electron's `safeStorage` API.

### Project Goals

- Build a standalone desktop AI chatbot.
- Integrate Google's Gemini API.
- Learn desktop application development using Electron.
- Implement secure communication between the renderer and main processes.
- Store sensitive API credentials securely.
- Provide customizable desktop window behavior.
- Package the application as a distributable Windows installer.

---

## Features

### 1. AI-Powered Conversations

- Integrates with Google's Gemini API.
- Send messages and receive AI-generated responses.
- Provides a conversational chat interface.
- Supports formatted AI responses using Markdown.
- Supports syntax-highlighted code blocks.

### 2. Dedicated Desktop Application

- Runs as a standalone Windows desktop application.
- Built using Electron and React.
- No need to open a browser manually.
- Provides a dedicated application window.
- Supports a separate compact popup window.

### 3. Customizable Appearance

- Light theme.
- Dark theme.
- Adjustable window opacity.
- Theme switching through keyboard shortcuts.
- Persistent application settings.

### 4. Global Keyboard Shortcuts

StackAI supports global shortcuts, allowing users to control the application without manually interacting with its window.

| Shortcut | Action |
|---|---|
| `Alt + C` | Open the compact popup window |
| `Alt + X` | Close the popup or hide the main window |
| `Alt + V` | Toggle main window visibility |
| `Alt + Up` | Increase window opacity |
| `Alt + Down` | Decrease window opacity |
| `Alt + T` | Toggle light and dark themes |

### 5. Secure API Key Management

- Users provide their own Gemini API key.
- API keys are encrypted using Electron's `safeStorage`.
- Encrypted credentials are stored locally.
- The API key is not hardcoded into the application source code.
- Users do not need to configure a separate `.env` file for their personal Gemini key.

### 6. Window Customization

- Adjustable transparency.
- Compact popup interface.
- Main window visibility controls.
- Persistent theme and opacity preferences.

### 7. Screen Capture Protection

StackAI uses Electron's `setContentProtection(true)` on its application windows to request operating-system-level protection against supported screen-capture mechanisms.

**Note:** Screen capture protection depends on the operating system and capture software. It does not guarantee that the application will be invisible to every screenshot, recording, remote desktop, or capture mechanism.

---
## Screenshots

### 1. Gemini API Configuration

![Gemini API Configuration](screenshots/gemini-api-configuration.png)

### 2. Home – AI Chat Interface

![StackAI Home](screenshots/home.png)


---

## Technology Stack

| Technology | Purpose |
|---|---|
| Electron | Desktop application framework |
| React | Frontend user interface |
| Vite | Frontend development and build tool |
| Node.js | Application backend runtime |
| Google Gemini API | AI response generation |
| `@google/genai` | Gemini API integration |
| Electron IPC | Communication between renderer and main processes |
| Electron Preload | Secure API bridge |
| Electron `safeStorage` | Local encryption of API credentials |
| React Markdown | Markdown rendering |
| Remark GFM | GitHub Flavored Markdown support |
| Rehype Highlight | Code syntax highlighting |
| Electron Builder | Windows application packaging |
| Concurrently | Run development processes together |
| Wait-on | Wait for the Vite server before launching Electron |

---

## Application Architecture

StackAI follows Electron's multi-process architecture.

It separates the user interface from privileged desktop operations.

### High-Level Architecture

```text
                 STACKAI DESKTOP APPLICATION
                           |
              +------------+------------+
              |                         |
        Electron Main              React Renderer
          Process                    Process
              |                         |
       +------+-------+           +-----+------+
       |              |           |            |
   Window         IPC Handler   App.jsx    Components
 Management          |           |            |
       |             |           |       ChatInput
   Shortcuts         |           |       ChatMessage
   Theme             |           |            |
   Opacity           |           +------------+
   safeStorage       |
       |             |
       +------+------+
              |
        Gemini Service
              |
        Google Gemini API
              |
       AI Generated Response
              |
        Back to Renderer
```

### Main Process

File: `electron/main.cjs`

The Electron main process manages desktop-level functionality.

Responsibilities:

- Create and manage BrowserWindow instances.
- Open and hide the main application window.
- Create the compact popup window.
- Register global keyboard shortcuts.
- Manage application settings.
- Encrypt and retrieve the Gemini API key.
- Handle IPC requests from the renderer.
- Communicate with the Gemini service.
- Configure window opacity and theme-related settings.
- Apply screen capture protection.

### Renderer Process

Directory: `src/`

The renderer process contains the React application.

Responsibilities:

- Display the chatbot interface.
- Manage conversation messages.
- Handle user input.
- Display AI-generated responses.
- Render Markdown and highlighted code.
- Manage loading and error states.
- Display API key configuration when required.
- Apply light and dark themes.

### Preload Script

File: `electron/preload.cjs`

The preload script provides a controlled communication bridge between React and Electron.

It exposes selected functionality through `contextBridge` rather than allowing the renderer to access Node.js APIs directly.

This approach maintains:

- `contextIsolation: true`
- `nodeIntegration: false`
- Controlled IPC communication.

### Gemini Service

File: `electron/services/geminiService.cjs`

The Gemini service is responsible for communicating with Google's Gemini API.

Its responsibilities include:

1. Retrieve the configured API key.
2. Initialize the Gemini SDK.
3. Send the user's prompt to Gemini.
4. Receive the generated response.
5. Return the response to the Electron main process.

---

## Project Structure

```text
StackAI/
│
├── electron/
│   │
│   ├── main.cjs
│   │
│   ├── preload.cjs
│   │
│   └── services/
│       └── geminiService.cjs
│
├── src/
│   │
│   ├── components/
│   │   ├── ChatInput.jsx
│   │   └── ChatMessage.jsx
│   │
│   ├── App.jsx
│   │
│   ├── index.css
│   │
│   └── main.jsx
│
├── public/
│
├── screenshots/
│
├── dist/
│
├── release/
│
├── index.html
│
├── vite.config.js
│
├── package.json
│
├── package-lock.json
│
└── README.md
```

**Note:** `dist/` and `release/` are generated during the build process. They do not need to be committed to Git.

---

## Getting Started

Follow these steps to run StackAI locally.

### Prerequisites

Install the following tools:

- Node.js (LTS recommended)
- npm
- Git
- A Google Gemini API key

Verify the installations:

```bash
node --version
npm --version
git --version
```

### 1. Clone the Repository

```bash
git clone <https://github.com/poojarijayaprakash4/StackAi.git>
```

Navigate into the project directory:

```bash
cd StackAI
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start the Application

Run:

```bash
npm start
```

This command starts the Vite development server and launches the Electron application after the server becomes available.

### 4. Configure Your Gemini API Key

When the application opens for the first time:

1. Open the API key configuration screen.
2. Enter your Gemini API key.
3. Save the key.
4. Start interacting with StackAI.

You can obtain an API key through Google AI Studio:

https://aistudio.google.com/apikey

---

## Environment and API Configuration

StackAI uses a user-provided Gemini API key.

Unlike applications that hardcode credentials in source files, StackAI allows each user to configure their own key.

### API Key Storage

The application uses Electron's `safeStorage` API to encrypt the key before writing it to local storage.

The encrypted key is stored inside Electron's application-specific user data directory.

On Windows, this is typically located under:

```text
%APPDATA%/<application-name>/
```

For example:

```text
%APPDATA%/electron-demo/
    |
    ├── gemini-key.enc
    |
    └── settings.json
```

The actual directory depends on the configured Electron application name.

### Settings Storage

The application maintains settings such as:

```json
{
  "opacity": 1,
  "theme": "light"
}
```

The settings are saved locally so that preferences can be restored when the application starts again.

---

## How It Works

### 1. Application Startup

When StackAI starts:

1. Electron initializes the application.
2. The main process determines the application data directory.
3. Saved settings are loaded.
4. The main BrowserWindow is created.
5. The React application is loaded.
6. The renderer checks whether a Gemini API key exists.
7. If no key is configured, the API key configuration screen is displayed.
8. Otherwise, the chatbot interface becomes available.

### 2. Sending a Message

The message flow follows this sequence:

```text
User
 |
 | Enters message
 v
React ChatInput
 |
 v
App.jsx
 |
 | IPC request
 v
Electron Preload
 |
 v
Electron Main Process
 |
 v
Gemini Service
 |
 | API request
 v
Google Gemini API
 |
 | Generated response
 v
Gemini Service
 |
 v
Electron Main Process
 |
 | IPC response
 v
React Renderer
 |
 v
ChatMessage
 |
 v
User sees AI response
```

### 3. Changing the Theme

1. The user presses the theme shortcut.
2. Electron receives the global shortcut.
3. The main process updates the saved theme.
4. The main process sends the updated theme through IPC.
5. React updates its theme state.
6. The interface switches between light and dark modes.

### 4. Adjusting Opacity

The user can increase or decrease the window transparency using global shortcuts.

Electron updates the native BrowserWindow opacity, allowing the application window to become more or less transparent.

---

## Keyboard Shortcuts

| Shortcut | Description |
|---|---|
| `Alt + C` | Open the compact popup |
| `Alt + X` | Hide the main window or close the popup |
| `Alt + V` | Show or hide the main window |
| `Alt + Up` | Increase opacity |
| `Alt + Down` | Decrease opacity |
| `Alt + T` | Switch between light and dark themes |

These shortcuts are registered globally through Electron's `globalShortcut` API.

---

## Security

Security is an important part of StackAI's architecture.

### 1. Context Isolation

The application enables context isolation:

```javascript
webPreferences: {
    preload: path.join(__dirname, "preload.cjs"),
    contextIsolation: true,
    nodeIntegration: false
}
```

This prevents the renderer from directly accessing Node.js functionality.

### 2. Secure IPC Communication

The renderer communicates with Electron through a restricted API exposed by the preload script.

Only explicitly exposed functionality is available to the React application.

### 3. API Key Encryption

The Gemini API key is encrypted using Electron's `safeStorage` before being saved locally.

The application does not intentionally store the API key as ordinary plaintext in its settings file.

### 4. User-Owned API Credentials

Each user configures their own Gemini API key.

The developer's personal API key should never be bundled into the installer or committed to the repository.

### 5. Screen Capture Protection

The application requests screen capture protection through Electron's window protection functionality.

This is a best-effort operating-system feature, not a guarantee against all screen recording or screenshot methods.

---

## Building the Windows Application

StackAI uses Electron Builder to package the application into a Windows installer.

### 1. Build the Application

Run:

```bash
npm run build
```

This generates the production React build inside:

```text
dist/
```

### 2. Generate the Windows Installer

Run:

```bash
npm run dist
```

This command:

1. Builds the React application.
2. Packages the Electron application.
3. Generates the Windows installer.

### 3. Locate the Installer

The generated installer is available inside:

```text
release/
```

Example:

```text
release/
    |
    └── StackAI Setup 1.0.0.exe
```

### 4. Distribute the Application

The installer can be shared with other Windows users.

When another person installs StackAI:

1. They install the application.
2. They open StackAI.
3. They enter their own Gemini API key.
4. They can start using the chatbot.

The developer's local API key is not required.

---

## Development

### Available npm Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the Vite development server |
| `npm run electron` | Launch Electron |
| `npm start` | Start the complete development application |
| `npm run build` | Build the React application |
| `npm run preview` | Preview the production Vite build |
| `npm run lint` | Run ESLint |
| `npm run dist` | Build and package the Windows application |

### Development Workflow

For normal development:

```bash
npm start
```

For checking frontend production builds:

```bash
npm run build
```

For generating the Windows installer:

```bash
npm run dist
```

---

## Troubleshooting

### Application does not start

Check whether dependencies are installed:

```bash
npm install
```

Then run:

```bash
npm start
```

### Gemini API key is not working

Verify:

- The API key is valid.
- The key is correctly saved.
- Your Google API project has access to the selected Gemini model.
- Your API usage has not exceeded applicable limits.

### Electron opens before Vite

Ensure the development script uses `wait-on` so Electron starts only after the Vite development server is ready.

### Application displays a blank screen after installation

Check:

- The Vite production `base` configuration.
- Whether the `dist` directory is included in the Electron Builder package.
- Whether the production window loads `dist/index.html`.
- Electron main-process errors.

### Application settings are not preserved

Check whether the application can write to its Electron user data directory.

### DevTools opens automatically

Check the `createWindow()` function in `electron/main.cjs`.

Development tools should be restricted to development mode:

```javascript
if (isDev) {
    mainWindow.webContents.openDevTools();
}
```

---

## Future Improvements

The following are potential enhancements for future versions:

- [ ] Conversation history persistence.
- [ ] Multiple conversation management.
- [ ] Delete and rename conversations.
- [ ] Streaming AI responses.
- [ ] Copy individual AI responses.
- [ ] Regenerate AI responses.
- [ ] Stop response generation.
- [ ] Image upload and multimodal conversations.
- [ ] Voice input and speech-to-text.
- [ ] Text-to-speech responses.
- [ ] Support for additional AI providers.
- [ ] Customizable system prompts.
- [ ] Model selection.
- [ ] Application auto-update functionality.
- [ ] Improved error handling and retry mechanisms.
- [ ] Chat export functionality.
- [ ] Better keyboard accessibility.

---

## Contributing

Contributions, suggestions, and bug reports are welcome.

If you want to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test the application.
5. Commit your changes.
6. Submit a pull request.

Example:

```bash
git checkout -b feature/new-feature

git add .

git commit -m "feat: add new feature"

git push origin feature/new-feature
```

---

## License

This project is available under the MIT License.

Add a `LICENSE` file to the repository if you intend to distribute it under this license.

---

## Author

**StackAI**

A desktop AI chatbot project built to explore Electron desktop development, React, Node.js, API integration, IPC communication, and secure local credential management.

---

## Acknowledgements

- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [Google Gemini](https://ai.google.dev/)
- [Google AI Studio](https://aistudio.google.com/)
- [Electron Builder](https://www.electron.build/)
- [React Markdown](https://github.com/remarkjs/react-markdown)

---

**StackAI – Your AI assistant, directly on your desktop.**