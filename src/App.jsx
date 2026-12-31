
import { useEffect, useRef, useState } from "react";

import ChatMessage from "./components/ChatMessage";
import ChatInput from "./components/ChatInput";

function App() {
    // ------------------------------------
    // STATE
    // ------------------------------------

    const [theme, setTheme] = useState(null);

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

                setTheme(
                    ["light", "dark"].includes(settings?.theme)
                        ? settings.theme
                        : "light"
                );

                setApiKeyExists(exists);

            } catch (error) {
                if (mounted) {
                    setError(
                        error.message ||
                        "Failed to initialize application."
                    );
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
            setError(
                error.message || "Failed to save API key."
            );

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

        // Get previous conversation history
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
            setError(
                error.message || "Failed to get Gemini response."
            );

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
    // THEME
    // ------------------------------------

    const dark = theme === "dark";

    const styles = {
        background: dark ? "#171717" : "#ffffff",
        color: dark ? "#f5f5f5" : "#202124",
        width: "100%",
        height: "100vh",
        boxSizing: "border-box",
        margin: 0,
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
        transition: "background 0.25s, color 0.25s"
    };

    // ------------------------------------
    // INITIAL LOADING
    // ------------------------------------

    if (checkingApiKey) {
        return null;
        // (
        //     <div
        //         style={{
        //             width: "100%",
        //             height: "100vh",
        //             display: "flex",
        //             justifyContent: "center",
        //             alignItems: "center",
        //             background: "#171717",
        //             color: "#ffffff",
        //             fontFamily: "Arial, sans-serif"
        //         }}
        //     >
        //         <p>Loading...</p>
        //     </div>
        // );
    }

    // ------------------------------------
    // API KEY CONFIGURATION
    // ------------------------------------

    if (!apiKeyExists) {
        return (
            <div
                className={dark ? "app dark" : "app light"}
                style={{
                    ...styles,
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "25px"
                }}
            >
                <div className="api-key-card">

                    <h2>Configure Gemini API</h2>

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
                        className="api-key-input"
                    />

                    <button
                        className="api-key-button"
                        onClick={handleSaveApiKey}
                        disabled={savingApiKey}
                    >
                        {savingApiKey ? "Saving..." : "Save API Key"}
                    </button>

                    {error && (
                        <p className="error-message">
                            {error}
                        </p>
                    )}

                </div>
            </div>
        );
    }

    // ------------------------------------
    // CHAT INTERFACE
    // ------------------------------------

    return (
        <div
            style={styles}
            className={dark ? "app dark" : "app light"}
        >

            {/* FULL-SCREEN CHAT BODY */}

            <main className="chat-main">

                <div className="chat-container">

                    {messages.length === 0 && (
                        <div className="welcome-screen">
                            <div className="welcome-icon">✦</div>
                            <h1>How can I help you today?</h1>
                            <p>Ask anything, explore ideas, or write code.</p>
                        </div>
                    )}

                    {messages.map((message, index) => (
                        <ChatMessage
                            key={index}
                            message={message}
                            dark={dark}
                        />
                    ))}

                    {loading && (
                        <div className="thinking-indicator">
                            Gemini is thinking...
                        </div>
                    )}

                    <div ref={messagesEndRef} />

                </div>

            </main>

            {/* FLOATING BOTTOM INPUT */}

            {error && (
                <div className="chat-error">
                    {error}
                    <button onClick={() => setError("")}>×</button>
                </div>
            )}

            <footer className="floating-composer">

                <div className="composer">

                    <button
                        className="new-chat-button"
                        onClick={handleNewChat}
                        disabled={loading}
                    >
                        <span className="new-chat-icon">+</span>
                        <span>New Chat</span>
                    </button>

                    <div className="composer-input">
                        <ChatInput
                            value={input}
                            onChange={setInput}
                            onSend={handleSendMessage}
                            loading={loading}
                            dark={dark}
                        />
                    </div>

                </div>

                <p className="composer-disclaimer">
                    Gemini can make mistakes. Verify important information.
                </p>

            </footer>

        </div>
    );
}

export default App;
