// Basic per-IP limit at the Netlify edge. Verify in the deploy log.
export const config = {
    path: "/api/portfolio-chat",
    rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ["ip", "domain"] }
};

function json(body, status = 200, extra = {}) {
    return Response.json(body, {
        status,
        headers: {
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
            ...extra
        }
    });
}

const MAX_BODY = 65536;
async function readBody(request) {
    if (Number(request.headers.get("content-length")) > MAX_BODY) {
        throw new RangeError();
    }
    if (!request.body) throw new SyntaxError();
    const reader = request.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let text = "";
    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > MAX_BODY) {
                await reader.cancel();
                throw new RangeError();
            }
            text += decoder.decode(value, { stream: true });
        }
        return JSON.parse(text + decoder.decode());
    } finally {
        reader.releaseLock();
    }
}

export default async (request) => {
    if (request.method !== "POST") {
        return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
    }
    const type = request.headers.get("content-type") || "";
    if (type.split(";")[0].trim().toLowerCase() !== "application/json") {
        return json({ error: "Please send JSON." }, 415);
    }
    if (request.headers.get("sec-fetch-site") === "cross-site") {
        return json({ error: "Please use the portfolio chat." }, 403);
    }
    let data;
    try {
        data = await readBody(request);
    } catch (error) {
        if (error instanceof RangeError) return json({ error: "Request too large." }, 413);
        return json({ error: "Invalid request." }, 400);
    }
    const { message, history = [] } = data ?? {};
    if (typeof message !== "string" || !message.trim() || message.length > 2000 ||
        !Array.isArray(history)) {
        return json({ error: "Please enter a valid message." }, 400);
    }

    // Only forward known fields. Limit the context sent to the provider.
    const safeHistory = history.slice(-8)
        .filter(item => item && ["user", "assistant"].includes(item.role)
            && typeof item.content === "string" && item.content.trim())
        .map(({ role, content }) => ({ role, content: content.slice(0, 2000) }));

    const apiKey = process.env.OPENAI_API_KEY;
    const unavailable = { error: "The AI assistant is temporarily unavailable." };
    if (!apiKey) return json(unavailable, 503);

    try {
        // Portfolio assistant instructions
        const instructions = `
You are the official AI portfolio assistant for Divine Kojo Gankui.

Your responsibilities:
- Answer questions about Divine, his skills, services and projects.
- Be professional, friendly and conversational.
- Keep answers clear and reasonably concise.
- Help visitors understand his work and how to contact him.
- Do not invent qualifications, clients, projects, prices or experience.
- If you do not know something, politely say so.
- If someone wants to hire Divine, encourage them to use the contact section.

You represent a professional software developer and graphic designer.
Only share personal or professional information that is provided
in the portfolio or conversation context.
        `;

        const response = await fetch("https://api.openai.com/v1/responses", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            signal: AbortSignal.timeout(20000),
            body: JSON.stringify({
                model: "gpt-4.1-mini",
                instructions,
                input: [...safeHistory, { role: "user", content: message.trim() }],
                max_output_tokens: 400,
                store: false
            })
        });
        if (!response.ok) {
            console.warn("AI service returned status", response.status);
            return json(unavailable, 502);
        }
        const result = await response.json();
        const answer = (result.output || [])
            .flatMap(item => item.content || [])
            .filter(item => item.type === "output_text" && typeof item.text === "string")
            .map(item => item.text)
            .join("\n").trim();
        return answer ? json({ reply: answer }) : json(unavailable, 502);
    } catch (error) {
        return json(unavailable, error?.name === "TimeoutError" ? 504 : 502);
    }
};
