
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {

    // ------------------------------------
    // SETTINGS
    // ------------------------------------

    getSettings: () => {
        return ipcRenderer.invoke("get-settings");
    },

    // ------------------------------------
    // THEME
    // ------------------------------------

    onToggleTheme: (callback) => {

        const listener = (_event, theme) => {
            callback(theme);
        };

        ipcRenderer.on("toggle-theme", listener);

        // Return cleanup function
        return () => {
            ipcRenderer.removeListener("toggle-theme", listener);
        };
    },

    // ------------------------------------
    // GEMINI API KEY
    // ------------------------------------

    saveGeminiKey: (apiKey) => {
        return ipcRenderer.invoke("save-gemini-key", apiKey);
    },

    hasGeminiKey: () => {
        return ipcRenderer.invoke("has-gemini-key");
    },

    // ------------------------------------
    // SEND CHAT MESSAGE
    // ------------------------------------

    sendMessage: (payload) => {
        return ipcRenderer.invoke("send-message", payload);
    }

});
