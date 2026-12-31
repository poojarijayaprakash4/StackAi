const {
    app,
    BrowserWindow,
    globalShortcut,
    ipcMain
} = require("electron");

const path = require("path");
const fs = require("fs");

let mainWindow;
let popupWindow;

// ------------------------------------
// SETTINGS MANAGEMENT
// ------------------------------------

const settingsPath = path.join(
    app.getPath("userData"),
    "settings.json"
);

let settings = {
    opacity: 1,
    theme: "light"
};

// Load previous settings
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

// Save current settings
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
// WINDOW MANAGEMENT
// ------------------------------------

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        opacity: settings.opacity,
        skipTaskbar: true,

        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    mainWindow.loadURL("http://localhost:5173");

    // Hide main window instead of quitting
    mainWindow.on("close", (event) => {
        event.preventDefault();
        mainWindow.hide();
    });
}

// Create or show popup
function createPopup() {
    // Reuse existing popup if it is still alive
    if (popupWindow && !popupWindow.isDestroyed()) {
        popupWindow.show();
        popupWindow.focus();
        return;
    }

    popupWindow = new BrowserWindow({
        width: 400,
        height: 300,
        opacity: settings.opacity,
        skipTaskbar: true,

        webPreferences: {
            preload: path.join(__dirname, "preload.cjs"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });

    popupWindow.loadURL("http://localhost:5173?popup=true");

    // Clear reference after popup is destroyed
    popupWindow.on("closed", () => {
        popupWindow = null;
    });
}

// Close the currently active window
function closeWindow() {
    const focusedWindow = BrowserWindow.getFocusedWindow();

    // Close popup if it is focused
    if (focusedWindow === popupWindow) {
        popupWindow.close();
        return;
    }

    // Hide main window if it is focused
    if (focusedWindow === mainWindow) {
        mainWindow.hide();
        return;
    }

    // Fallback: close visible popup if no window is focused
    if (popupWindow && !popupWindow.isDestroyed() && popupWindow.isVisible()) {
        popupWindow.close();
        return;
    }

    // Otherwise hide main window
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
        win.setOpacity(settings.opacity);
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
    // Change the theme
    settings.theme =
        settings.theme === "light" ? "dark" : "light";

    console.log("Current theme:", settings.theme);

    // Save the updated theme
    saveSettings();

    // Send the actual theme to every open window
    BrowserWindow.getAllWindows().forEach((win) => {
        if (!win.isDestroyed() && !win.webContents.isDestroyed()) {
            win.webContents.send("toggle-theme", settings.theme);
        }
    });
}

// ------------------------------------
// IPC COMMUNICATION
// ------------------------------------

ipcMain.handle("get-settings", () => {
    return settings;
});

// ------------------------------------
// APPLICATION STARTUP
// ------------------------------------

app.whenReady().then(() => {
    loadSettings();

    createWindow();

    // Register global shortcuts
    const shortcuts = [
        ["Alt+C", createPopup],
        ["Alt+X", closeWindow],
        ["Alt+Up", increaseOpacity],
        ["Alt+Down", decreaseOpacity],
        ["Alt+T", toggleTheme]
    ];

    shortcuts.forEach(([key, callback]) => {
        const registered = globalShortcut.register(key, callback);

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