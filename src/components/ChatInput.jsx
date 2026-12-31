
function ChatInput({ value, onChange, onSend, loading }) {

    function handleKeyDown(event) {

        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();

            if (!loading) {
                onSend();
            }
        }
    }

    return (
        <div style={{
            display: "flex",
            gap: "10px",
            alignItems: "flex-end"
        }}>

            <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Gemini anything..."
                rows={2}
                disabled={loading}
                style={{
                    flex: 1,
                    padding: "12px",
                    resize: "vertical",
                    borderRadius: "10px",
                    border: "1px solid #999",
                    fontSize: "15px",
                    fontFamily: "inherit"
                }}
            />

            <button
                onClick={onSend}
                disabled={loading || !value.trim()}
                style={{
                    padding: "12px 18px",
                    background: "#2563eb",
                    color: "white",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer"
                }}
            >
                Send
            </button>

        </div>
    );
}

export default ChatInput;
