import { useEffect, useState } from "react";

function App() {

    const isPopup = new URLSearchParams(
        window.location.search
    ).get("popup");

    const [theme, setTheme] = useState("light");

    // ------------------------------------
    // THEME MANAGEMENT
    // ------------------------------------

    useEffect(() => {

        // Listen for theme changes from Electron
        const cleanup = window.electronAPI.onToggleTheme((newTheme) => {
            setTheme(newTheme);
        });

        // Get the saved theme when the window opens
        window.electronAPI.getSettings().then((settings) => {
            setTheme(settings.theme);
        });

        return cleanup;

    }, []);

    // ------------------------------------
    // STYLES
    // ------------------------------------

    const styles = {
        background: theme === "light" ? "#ffffff" : "#222222",
        color: theme === "light" ? "#222222" : "#ffffff",
        minHeight: "100vh",
        padding: "30px",
        boxSizing: "border-box",
        transition: "background 0.3s, color 0.3s"
    };

    // ------------------------------------
    // POPUP WINDOW
    // ------------------------------------

    if (isPopup) {
        return (
            <div style={styles}>
                <h2>Popup Window</h2>

                <p>Opened using Alt + C</p>

                <p>Press Alt + T to change theme.</p>

                <h3>Current Theme: {theme}</h3>
            </div>
        );
    }

    // ------------------------------------
    // MAIN WINDOW
    // ------------------------------------

    return (
        <div style={styles}>

            <h1>Home Page</h1>

            <p>Welcome to Electron!</p>

            <h3>Keyboard Shortcuts</h3>

            <ul>
                <li>Alt + C : Open Popup</li>
                <li>Alt + X : Close / Hide Window</li>
                <li>Alt + Up : Increase Opacity</li>
                <li>Alt + Down : Decrease Opacity</li>
                <li>Alt + T : Toggle Theme</li>
            </ul>

            <h3>Current Theme: {theme}</h3>

        </div>
    );
}

export default App;