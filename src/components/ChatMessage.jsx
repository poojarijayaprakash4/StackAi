
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

// ------------------------------------
// EXTRACT CODE TEXT
// ------------------------------------

function getCodeText(node) {
    if (node == null || typeof node === "boolean") {
        return "";
    }

    if (typeof node === "string" || typeof node === "number") {
        return String(node);
    }

    if (Array.isArray(node)) {
        return node.map(getCodeText).join("");
    }

    if (React.isValidElement(node)) {
        return getCodeText(node.props.children);
    }

    return "";
}

// ------------------------------------
// CODE BLOCK
// ------------------------------------

function CodeBlock({ children }) {
    const [copied, setCopied] = useState(false);

    const codeElement = React.Children.toArray(children).find(
        (child) =>
            React.isValidElement(child) &&
            child.type === "code"
    );

    const codeText = getCodeText(codeElement?.props?.children);

    const className = codeElement?.props?.className || "";

    const language =
        className.match(/language-([\w-]+)/)?.[1] || "text";

    async function handleCopy() {
        try {
            await navigator.clipboard.writeText(codeText);

            setCopied(true);

            window.setTimeout(() => {
                setCopied(false);
            }, 2000);

        } catch (error) {
            console.error("Unable to copy code:", error);
        }
    }

    return (
        <div className="code-block">

            <div className="code-header">

                <span className="code-language">
                    {language.toUpperCase()}
                </span>

                <button
                    type="button"
                    className="copy-button"
                    onClick={handleCopy}
                    title="Copy code"
                >
                    {copied ? (
                        <>
                            <span>✓</span> Copied!
                        </>
                    ) : (
                        <>
                            <span>▢</span> Copy
                        </>
                    )}
                </button>

            </div>

            <pre>
                {children}
            </pre>

        </div>
    );
}

// ------------------------------------
// CHAT MESSAGE
// ------------------------------------

function ChatMessage({ message, dark }) {

    const isUser = message.role === "user";

    return (
        <div
            className={`chat-message ${
                isUser ? "user-message" : "assistant-message"
            }`}
        >

            <div
                className={`message-bubble ${
                    isUser
                        ? "user-bubble"
                        : dark
                            ? "assistant-bubble dark"
                            : "assistant-bubble light"
                }`}
            >

                {/* MESSAGE HEADER */}

                {/* <div className="message-header">

                    <strong>
                        {isUser ? "You" : "Gemini"}
                    </strong>

                </div> */}

                {/* MESSAGE CONTENT */}

                <div className="message-content">

                    {isUser ? (

                        <div className="user-text">
                            {message.content}
                        </div>

                    ) : (

                        <div className="markdown-content">

                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                rehypePlugins={[rehypeHighlight]}
                                components={{
                                    pre: CodeBlock
                                }}
                            >
                                {message.content}
                            </ReactMarkdown>

                        </div>

                    )}

                </div>

            </div>

        </div>
    );
}

export default ChatMessage;
