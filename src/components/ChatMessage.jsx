
function ChatMessage({ message }) {

    const isUser = message.role === "user";

    return (
        <div
            style={{
                display: "flex",
                justifyContent: isUser ? "flex-end" : "flex-start",
                marginBottom: "16px"
            }}
        >

            <div
                style={{
                    maxWidth: "85%",
                    padding: "12px 16px",
                    borderRadius: "12px",
                    background: isUser ? "#2563eb" : "#e5e7eb",
                    color: isUser ? "#ffffff" : "#222222",
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                    lineHeight: "1.6"
                }}
            >
                <strong>
                    {isUser ? "You" : "Gemini"}
                </strong>

                <div style={{ marginTop: "6px" }}>
                    {message.content}
                </div>

            </div>

        </div>
    );
}

export default ChatMessage;
