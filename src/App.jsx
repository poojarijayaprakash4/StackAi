
import { useEffect, useRef, useState } from "react";

import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";

function App() {
    // ------------------------------------
    // STATE
    // ------------------------------------

    const [theme, setTheme] = useState("light");

    const [messages, setMessages] = useState([]);

    const [input, setInput] = useState("");

    const [loading, setLoading] = useState(false);

    const [checkingApiKey, setCheckingApiKey] = useState(true);

    const [savingApiKey, setSavingApiKey] = useState(false);

    const [apiKeyExists, setApiKeyExists] = useState(false);

    const [apiKey, setApiKey] = useState("");

    const [error, setError] = useState("");

    const messagesEndRef = useRef(null);

    // ------------------------------------
    // INITIALIZE APPLICATION
    // ------------------------------------

    useEffect(() => {
        let mounted = true;

        const cleanup = window.electronAPI.onToggleTheme(
            (newTheme) => {
                if (mounted) {
                    setTheme(newTheme);
                }
            }
        );

        async function initializeApp() {
            try {
                const [settings, exists] = await Promise.all([
                    window.electronAPI.getSettings(),
                    window.electronAPI.hasGeminiKey()
                ]);

                if (!mounted) return;

                setTheme(settings.theme);
                setApiKeyExists(exists);

            } catch (error) {
                if (mounted) {
                    setError(error.message || "Failed to initialize application.");
                }

            } finally {
                if (mounted) {
                    setCheckingApiKey(false);
                }
            }
        }

        initializeApp();

        return () => {
            mounted = false;
            cleanup?.();
        };

    }, []);

    // ------------------------------------
    // AUTO SCROLL
    // ------------------------------------

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth"
        });

    }, [messages, loading]);

    // ------------------------------------
    // SAVE GEMINI API KEY
    // ------------------------------------

    async function handleSaveApiKey() {
        const trimmedKey = apiKey.trim();

        if (!trimmedKey) {
            setError("Please enter your Gemini API key.");
            return;
        }

        if (savingApiKey) return;

        setError("");
        setSavingApiKey(true);

        try {
            const result = await window.electronAPI.saveGeminiKey(
                trimmedKey
            );

            if (!result.success) {
                throw new Error(result.message);
            }

            setApiKeyExists(true);
            setApiKey("");

        } catch (error) {
            setError(error.message || "Failed to save API key.");

        } finally {
            setSavingApiKey(false);
        }
    }

    // ------------------------------------
    // SEND MESSAGE
    // ------------------------------------

    async function handleSendMessage() {
        const message = input.trim();

        if (!message || loading) return;

        if (!apiKeyExists) {
            setError("Please configure your Gemini API key first.");
            return;
        }

        setError("");

        // Previous conversation history
        const history = messages.map((item) => ({
            role: item.role,
            content: item.content
        }));

        // Display user message immediately
        setMessages((previous) => [
            ...previous,
            {
                role: "user",
                content: message
            }
        ]);

        setInput("");
        setLoading(true);

        try {
            const result = await window.electronAPI.sendMessage({
                message,
                history
            });

            if (!result.success) {
                throw new Error(result.message);
            }

            // Display Gemini response
            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: result.response
                }
            ]);

        } catch (error) {
            setError(error.message || "Failed to get Gemini response.");

        } finally {
            setLoading(false);
        }
    }

    // ------------------------------------
    // NEW CHAT
    // ------------------------------------

    function handleNewChat() {
        if (loading) return;

        setMessages([]);
        setInput("");
        setError("");
    }

    // ------------------------------------
    // THEME STYLES
    // ------------------------------------

    const dark = theme === "dark";

    const styles = {
        background: dark ? "#1e1e1e" : "#ffffff",
        color: dark ? "#ffffff" : "#222222",
        minHeight: "100vh",
        boxSizing: "border-box",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        transition: "background 0.3s, color 0.3s"
    };

    // ------------------------------------
    // INITIAL LOADING
    // ------------------------------------

    if (checkingApiKey) {
        return (
            <div style={{
                ...styles,
                justifyContent: "center",
                alignItems: "center"
            }}>
                <h3>Loading StackAI...</h3>
            </div>
        );
    }

    // ------------------------------------
    // API KEY CONFIGURATION
    // ------------------------------------

    if (!apiKeyExists) {
        return (
            <div style={styles}>

                <h2>Configure Gemini</h2>

                <p>
                    Enter your Gemini API key to start chatting.
                </p>

                <input
                    type="password"
                    value={apiKey}
                    onChange={(event) => setApiKey(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            handleSaveApiKey();
                        }
                    }}
                    placeholder="Enter Gemini API key"
                    autoComplete="off"
                    style={{
                        padding: "12px",
                        borderRadius: "8px",
                        border: "1px solid #999",
                        marginBottom: "12px"
                    }}
                />

                <button
                    onClick={handleSaveApiKey}
                    disabled={savingApiKey}
                    style={{
                        padding: "12px",
                        cursor: savingApiKey ? "not-allowed" : "pointer"
                    }}
                >
                    {savingApiKey ? "Saving..." : "Save API Key"}
                </button>

                {error && (
                    <p style={{ color: "#ef4444" }}>
                        {error}
                    </p>
                )}

            </div>
        );
    }

    // ------------------------------------
    // CHAT INTERFACE
    // ------------------------------------

    return (
        <div style={styles}>

            {/* HEADER */}

            <header style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: `1px solid ${dark ? "#444" : "#ddd"}`,
                paddingBottom: "12px"
            }}>

                <h2 style={{ margin: 0 }}>
                    StackAI
                </h2>

                <button
                    onClick={handleNewChat}
                    disabled={loading}
                >
                    + New Chat
                </button>

            </header>

            {/* MESSAGES */}

            <main style={{
                flex: 1,
                overflowY: "auto",
                paddingTop: "20px"
            }}>

                {messages.length === 0 && (
                    <div style={{
                        textAlign: "center",
                        marginTop: "50px"
                    }}>
                        <h2>Hello! How can I help?</h2>
                        <p>Powered by Gemini</p>
                    </div>
                )}

                {messages.map((message, index) => (
                    <ChatMessage
                        key={index}
                        message={message}
                    />
                ))}

                {loading && (
                    <p style={{
                        color: dark ? "#aaa" : "#666"
                    }}>
                        Gemini is thinking...
                    </p>
                )}

                <div ref={messagesEndRef} />

            </main>

            {/* ERROR */}

            {error && (
                <p style={{ color: "#ef4444" }}>
                    {error}
                </p>
            )}

            {/* CHAT INPUT */}

            <footer style={{
                paddingTop: "15px",
                borderTop: `1px solid ${dark ? "#444" : "#ddd"}`
            }}>

                <ChatInput
                    value={input}
                    onChange={setInput}
                    onSend={handleSendMessage}
                    loading={loading}
                />

                <p style={{
                    fontSize: "11px",
                    color: dark ? "#aaa" : "#777",
                    textAlign: "center"
                }}>
                    Gemini can make mistakes. Verify important information.
                </p>

            </footer>

        </div>
    );
}

export default App;
