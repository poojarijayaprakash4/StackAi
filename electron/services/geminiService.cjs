
// let GoogleGenAI;

// async function getSDK() {
//     if (!GoogleGenAI) {
//         const sdk = await import("@google/genai");
//         GoogleGenAI = sdk.GoogleGenAI;
//     }

//     return GoogleGenAI;
// }


async function generateResponse(apiKey, message, history = []) {
    if (!apiKey) {
        throw new Error("Gemini API key is not configured.");
    }

    if (!message || typeof message !== "string") {
        throw new Error("Please enter a valid message.");
    }

    // Load Google's ES Module SDK from this CommonJS file.
    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({ apiKey });

    const contents = history.map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.content }]
    }));

    contents.push({
        role: "user",
        parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents
    });

    return response.text || "Gemini returned an empty response.";
}

module.exports = {
    generateResponse
};


module.exports = {
    generateResponse
};
