const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {

    getSettings: () => ipcRenderer.invoke("get-settings"),

    onToggleTheme: (callback) => {
        const listener = (event, theme) => {
            callback(theme);
        };

        ipcRenderer.on("toggle-theme", listener);

        return () => {
            ipcRenderer.removeListener("toggle-theme", listener);
        };
    }

});