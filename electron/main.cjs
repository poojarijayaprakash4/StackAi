
const {
    app,
    BrowserWindow,
    globalShortcut,
    ipcMain,
    safeStorage
} = require("electron");

const path = require("path");
const fs = require("fs");

const { generateResponse } = require("./services/geminiService.cjs");

// ------------------------------------
// GLOBAL VARIABLES
// ------------------------------------

let mainWindow;
let popupWindow;

let settingsPath;
let geminiKeyPath;

let settings = {
    opacity: 1,
    theme: "light"
};

// ------------------------------------
// SETTINGS MANAGEMENT
// ------------------------------------
const isDev = !app.isPackaged;

function loadApp(window, url = "") {
    if (isDev) {
        window.loadURL(`http://localhost:5173${url}`);
    } else {
        window.loadFile(
            path.join(__dirname, "../dist/index.html"),
            { query: url === "?popup=true" ? { popup: "true" } : {} }
        );
    }
}
function loadSettings() {
    try {
        if (fs.existsSync(settingsPath)) {
            const saved = JSON.parse(
                fs.readFileSync(settingsPath, "utf-8")
            );

            settings.opacity = Number.isFinite(saved.opacity)
                ? Math.max(0.3, Math.min(1, saved.opacity))
                : 1;

            settings.theme = ["light", "dark"].includes(saved.theme)
                ? saved.theme
                : "light";
        }
    } catch (error) {
        console.error("Settings loading failed:", error);
    }
}

function saveSettings() {
    try {
        fs.writeFileSync(
            settingsPath,
            JSON.stringify(settings, null, 2)
        );
    } catch (error) {
        console.error("Settings saving failed:", error);
    }
}

// ------------------------------------
// GEMINI API KEY MANAGEMENT
// ------------------------------------

function saveGeminiKey(apiKey) {

    if (typeof apiKey !== "string" || !apiKey.trim()) {
        throw new Error("Please provide a valid Gemini API key.");
    }

    if (!safeStorage.isEncryptionAvailable()) {
        throw new Error("Secure storage is unavailable on this device.");
    }

    const encryptedKey = safeStorage.encryptString(apiKey.trim());

    fs.writeFileSync(geminiKeyPath, encryptedKey);

    return true;
}

function getGeminiKey() {

    if (!fs.existsSync(geminiKeyPath)) {
        throw new Error("Please configure your Gemini API key first.");
    }

    if (!safeStorage.isEncryptionAvailable()) {
        throw new Error("Secure storage is unavailable.");
    }

    const encryptedKey = fs.readFileSync(geminiKeyPath);

    const decryptedKey = safeStorage.decryptString(encryptedKey);

    if (typeof decryptedKey !== "string" || !decryptedKey.trim()) {
        throw new Error("Stored Gemini API key is invalid.");
    }

    return decryptedKey.trim();
}

function hasGeminiKey() {
    return Boolean(
        geminiKeyPath && fs.existsSync(geminiKeyPath)
    );
}

// ------------------------------------
// WINDOW MANAGEMENT
// ------------------------------------

function createWindow() {

    mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        opacity: settings.opacity,
        // skipTaskbar: true,
        backgroundColor:
            settings.theme === "dark"
                ? "#171717"
                : "#ffffff",
        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    mainWindow.setContentProtection(true); // Prevent supported screen capture APIs from capturing this window
    
    loadApp(mainWindow);

    if(isDev){
        mainWindow.webContents.openDevTools();
    }

    mainWindow.webContents.on("did-fail-load", (event, code, description) => {
        console.error("Failed to load React:", code, description);
    });

    mainWindow.on("close", (event) => {
        event.preventDefault();
        mainWindow.hide();
    });
}

// ------------------------------------
// POPUP WINDOW
// ------------------------------------

function createPopup() {

    if (popupWindow && !popupWindow.isDestroyed()) {
        popupWindow.show();
        popupWindow.focus();
        return;
    }

    popupWindow = new BrowserWindow({
        width: 400,
        height: 300,
        opacity: settings.opacity,
        // skipTaskbar: true,
        backgroundColor:
            settings.theme === "dark"
                ? "#171717"
                : "#ffffff",
        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    popupWindow.setContentProtection(true); // Protect popup from supported screen capture APIs

    loadApp(popupWindow, "?popup=true");

    popupWindow.on("closed", () => {
        popupWindow = null;
    });
}
// ------------------------------------
// TOGGLE MAIN WINDOW VISIBILITY
// ------------------------------------

function toggleWindowVisibility() {

    if (!mainWindow || mainWindow.isDestroyed()) {
        createWindow();
        return;
    }

    if (mainWindow.isVisible()) {
        mainWindow.hide();
    } else {
        mainWindow.show();
        mainWindow.focus();
    }
}
// ------------------------------------
// CLOSE WINDOW
// ------------------------------------

function closeWindow() {

    const focusedWindow = BrowserWindow.getFocusedWindow();

    if (focusedWindow === popupWindow) {
        popupWindow.close();
        return;
    }

    if (focusedWindow === mainWindow) {
        mainWindow.hide();
        return;
    }

    if (
        popupWindow &&
        !popupWindow.isDestroyed() &&
        popupWindow.isVisible()
    ) {
        popupWindow.close();
        return;
    }

    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.hide();
    }
}

// ------------------------------------
// OPACITY MANAGEMENT
// ------------------------------------

function updateOpacity(value) {

    settings.opacity = Math.max(0.3, Math.min(1, value));

    BrowserWindow.getAllWindows().forEach((win) => {
        if (!win.isDestroyed()) {
            win.setOpacity(settings.opacity);
        }
    });

    saveSettings();
}

function increaseOpacity() {
    updateOpacity(settings.opacity + 0.1);
}

function decreaseOpacity() {
    updateOpacity(settings.opacity - 0.1);
}

// ------------------------------------
// THEME MANAGEMENT
// ------------------------------------

function toggleTheme() {

    settings.theme =
        settings.theme === "light" ? "dark" : "light";

    console.log("Current theme:", settings.theme);

    saveSettings();

    BrowserWindow.getAllWindows().forEach((win) => {

        if (!win.isDestroyed() && !win.webContents.isDestroyed()) {
            win.webContents.send("toggle-theme", settings.theme);
        }

    });
}

// ------------------------------------
// IPC: SETTINGS
// ------------------------------------

ipcMain.handle("get-settings", () => {
    return settings;
});

// ------------------------------------
// IPC: SAVE GEMINI API KEY
// ------------------------------------

ipcMain.handle("save-gemini-key", (event, apiKey) => {

    try {

        saveGeminiKey(apiKey);

        return {
            success: true,
            message: "Gemini API key saved successfully."
        };

    } catch (error) {

        console.error("API key saving failed:", error);

        return {
            success: false,
            message: error.message
        };
    }
});

// ------------------------------------
// IPC: CHECK GEMINI API KEY
// ------------------------------------

ipcMain.handle("has-gemini-key", () => {
    return hasGeminiKey();
});

// ------------------------------------
// IPC: SEND MESSAGE TO GEMINI
// ------------------------------------

ipcMain.handle("send-message", async (event, payload) => {

    try {

        const { message, history = [] } = payload || {};

        // Validate user message
        if (typeof message !== "string" || !message.trim()) {
            throw new Error("Message cannot be empty.");
        }

        if (message.length > 20000) {
            throw new Error("Message is too long.");
        }

        // Validate conversation history
        if (!Array.isArray(history) || history.length > 40) {
            throw new Error("Invalid conversation history.");
        }

        const validHistory = history.map((item) => {

            if (
                !item ||
                !["user", "assistant"].includes(item.role) ||
                typeof item.content !== "string" ||
                item.content.length > 20000
            ) {
                throw new Error("Invalid conversation message.");
            }

            return {
                role: item.role,
                content: item.content
            };
        });

        // Retrieve decrypted API key
        const apiKey = getGeminiKey();

        // Verify key type before calling Gemini
        if (typeof apiKey !== "string") {
            throw new Error("Gemini API key must be a string.");
        }

        // Generate Gemini response
        const response = await generateResponse(
            apiKey,
            message.trim(),
            validHistory
        );

        return {
            success: true,
            response
        };

    } catch (error) {

        console.error("Gemini request failed:", error);

        return {
            success: false,
            message: error.message || "Something went wrong."
        };
    }
});

// ------------------------------------
// APPLICATION STARTUP
// ------------------------------------

app.whenReady().then(() => {

    // Initialize application storage paths
    const userDataPath = app.getPath("userData");

    settingsPath = path.join(
        userDataPath,
        "settings.json"
    );

    geminiKeyPath = path.join( // C:\Users\<YourWindowsUsername>\AppData\Roaming\<YourElectronAppName>\gemini-key.enc
        userDataPath,
        "gemini-key.enc"
    );

    // Load previous settings
    loadSettings();

    // Create main application window
    createWindow();

    // Register global keyboard shortcuts
    const shortcuts = [
        ["Alt+C", createPopup],
        ["Alt+X", closeWindow],
        ["Alt+V", toggleWindowVisibility], // NEW
        ["Alt+Up", increaseOpacity],
        ["Alt+Down", decreaseOpacity],
        ["Alt+T", toggleTheme]
    ];

    shortcuts.forEach(([key, callback]) => {

        const registered = globalShortcut.register(
            key,
            callback
        );

        console.log(
            `${key}: ${registered ? "Registered" : "Failed"}`
        );

    });

});

// ------------------------------------
// APPLICATION EXIT
// ------------------------------------

app.on("will-quit", () => {
    globalShortcut.unregisterAll();
});
