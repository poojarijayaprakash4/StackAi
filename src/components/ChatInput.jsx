
function ChatInput({ value, onChange, onSend, loading }) {

    function handleKeyDown(event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();

            if (!loading && value.trim()) {
                onSend();
            }
        }
    }

    return (
        <div className="chat-input-wrapper">

            <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Gemini anything..."
                rows={1}
                disabled={loading}
                className="chat-textarea"
                aria-label="Message Gemini"
            />

            <button
                type="button"
                onClick={onSend}
                disabled={loading || !value.trim()}
                className="send-button"
                title="Send message"
                aria-label="Send message"
            >
                {loading ? (
                    <span className="send-loading">...</span>
                ) : (
                    <span>↑</span>
                )}
            </button>

        </div>
    );
}

export default ChatInput;
