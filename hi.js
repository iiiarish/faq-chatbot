import { useState, useRef, useEffect } from "react";

const FAQ_DATA = [
  { q: "What is your return policy?", a: "You can return any item within 30 days of purchase for a full refund, provided it's in its original condition with the receipt." },
  { q: "How long does shipping take?", a: "Standard shipping takes 5–7 business days. Express shipping (2–3 days) is available at checkout for an additional fee." },
  { q: "Do you offer international shipping?", a: "Yes! We ship to over 50 countries. International orders typically arrive within 10–20 business days depending on customs." },
  { q: "How do I track my order?", a: "Once your order ships, you'll receive a tracking number via email. You can use it on our website or the carrier's site to follow your package." },
  { q: "Can I change or cancel my order?", a: "Orders can be modified or cancelled within 2 hours of placement. After that, they enter processing and can no longer be changed." },
  { q: "What payment methods do you accept?", a: "We accept Visa, MasterCard, American Express, PayPal, Apple Pay, and Google Pay. All transactions are secured with SSL encryption." },
  { q: "Is my personal data safe?", a: "Absolutely. We never sell your data to third parties. All information is encrypted and stored securely per GDPR and CCPA regulations." },
  { q: "How do I contact customer support?", a: "You can reach us via live chat (Mon–Fri, 9am–6pm EST), email at support@example.com, or call us at 1-800-555-0199." },
  { q: "Do you have a loyalty program?", a: "Yes! Every purchase earns you points. 100 points = $1 discount. You can redeem points at checkout once you've accumulated 500." },
  { q: "What if my item arrives damaged?", a: "We're sorry to hear that! Take a photo of the damage and contact us within 48 hours. We'll send a replacement or issue a full refund immediately." },
];

const SYSTEM_PROMPT = `You are a helpful FAQ chatbot assistant. You have access to the following FAQ database:

${FAQ_DATA.map((f, i) => `${i + 1}. Q: ${f.q}\n   A: ${f.a}`).join("\n\n")}

When a user asks a question:
1. Find the most relevant FAQ(s) from the list above
2. Answer naturally using the FAQ content — don't just copy-paste, but be conversational
3. If the question doesn't match any FAQ, say so politely and suggest they contact support
4. Keep answers concise and friendly
5. You may combine info from multiple FAQs if relevant`;

export default function FAQChatbot() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi there! 👋 I'm your FAQ assistant. Ask me anything about orders, shipping, returns, or our policies!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });
      const data = await response.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "Oops! Something went wrong. Please try again." }]);
    }
    setLoading(false);
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function quickAsk(q) {
    setInput(q);
    setActiveTab("chat");
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0e1a 0%, #0d1525 50%, #0a1020 100%)",
      fontFamily: "'Inter', system-ui, sans-serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "24px 16px",
    }}>
      {/* Header */}
      <div style={{ width: "100%", maxWidth: 820, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: "linear-gradient(135deg, #00d4ff, #0077ff)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, boxShadow: "0 0 20px rgba(0,212,255,0.4)"
          }}>🤖</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 20, letterSpacing: "-0.3px" }}>FAQ Assistant</div>
            <div style={{ color: "#00d4ff", fontSize: 12, fontFamily: "monospace", letterSpacing: "0.05em" }}>
              <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: "50%", background: "#00d4ff", marginRight: 5, boxShadow: "0 0 6px #00d4ff", verticalAlign: "middle" }}></span>
              ONLINE · {FAQ_DATA.length} FAQs loaded
            </div>
          </div>
        </div>
      </div>

      {/* Main panel */}
      <div style={{
        width: "100%", maxWidth: 820,
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(0,212,255,0.15)",
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(0,212,255,0.05)",
        display: "flex", flexDirection: "column",
        height: "calc(100vh - 160px)", minHeight: 500,
      }}>
        {/* Tabs */}
        <div style={{
          display: "flex", borderBottom: "1px solid rgba(0,212,255,0.1)",
          background: "rgba(0,0,0,0.2)"
        }}>
          {["chat", "faq"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{
              padding: "14px 24px",
              background: activeTab === tab ? "rgba(0,212,255,0.1)" : "transparent",
              color: activeTab === tab ? "#00d4ff" : "#556",
              border: "none", borderBottom: activeTab === tab ? "2px solid #00d4ff" : "2px solid transparent",
              cursor: "pointer", fontWeight: 600, fontSize: 13, letterSpacing: "0.05em",
              textTransform: "uppercase", transition: "all 0.2s",
            }}>
              {tab === "chat" ? "💬 Chat" : "📋 Browse FAQs"}
            </button>
          ))}
        </div>

        {/* Chat tab */}
        {activeTab === "chat" && (
          <>
            <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 8px", display: "flex", flexDirection: "column", gap: 12 }}>
              {messages.map((msg, i) => (
                <div key={i} style={{
                  display: "flex",
                  justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                }}>
                  {msg.role === "assistant" && (
                    <div style={{
                      width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                      background: "linear-gradient(135deg, #00d4ff, #0077ff)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 13, marginRight: 8, marginTop: 2,
                    }}>🤖</div>
                  )}
                  <div style={{
                    maxWidth: "72%",
                    background: msg.role === "user"
                      ? "linear-gradient(135deg, #0077ff, #005fcc)"
                      : "rgba(255,255,255,0.06)",
                    border: msg.role === "user"
                      ? "1px solid rgba(0,119,255,0.4)"
                      : "1px solid rgba(255,255,255,0.08)",
                    borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                    padding: "10px 14px",
                    color: "#e8eaf0",
                    fontSize: 14,
                    lineHeight: 1.6,
                    boxShadow: msg.role === "user" ? "0 4px 20px rgba(0,119,255,0.2)" : "none",
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "linear-gradient(135deg, #00d4ff, #0077ff)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13
                  }}>🤖</div>
                  <div style={{
                    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "18px 18px 18px 4px", padding: "12px 16px",
                    display: "flex", gap: 4, alignItems: "center"
                  }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 6, height: 6, borderRadius: "50%", background: "#00d4ff",
                        animation: "pulse 1.2s ease-in-out infinite",
                        animationDelay: `${i * 0.2}s`,
                        opacity: 0.7,
                      }}></div>
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(0,212,255,0.1)", background: "rgba(0,0,0,0.2)" }}>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask a question…"
                  style={{
                    flex: 1, background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(0,212,255,0.2)",
                    borderRadius: 12, padding: "11px 16px",
                    color: "#e8eaf0", fontSize: 14, outline: "none",
                    transition: "border-color 0.2s",
                  }}
                  onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.5)"}
                  onBlur={e => e.target.style.borderColor = "rgba(0,212,255,0.2)"}
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  style={{
                    background: loading || !input.trim()
                      ? "rgba(0,212,255,0.15)"
                      : "linear-gradient(135deg, #00d4ff, #0077ff)",
                    border: "none", borderRadius: 12,
                    color: loading || !input.trim() ? "#556" : "#fff",
                    padding: "11px 20px", cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                    fontWeight: 600, fontSize: 14, transition: "all 0.2s",
                    boxShadow: !loading && input.trim() ? "0 4px 15px rgba(0,119,255,0.3)" : "none",
                  }}
                >
                  Send ↑
                </button>
              </div>
              <div style={{ color: "#334", fontSize: 11, marginTop: 6, textAlign: "center", fontFamily: "monospace" }}>
                Powered by Claude · Press Enter to send
              </div>
            </div>
          </>
        )}

        {/* FAQ Browse tab */}
        {activeTab === "faq" && (
          <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
            <div style={{ color: "#7a8aaa", fontSize: 13, marginBottom: 16 }}>
              Click any question to ask it in the chat.
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {FAQ_DATA.map((faq, i) => (
                <div key={i} style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(0,212,255,0.1)",
                  borderRadius: 12, overflow: "hidden",
                  transition: "border-color 0.2s",
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(0,212,255,0.3)"}
                  onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(0,212,255,0.1)"}
                >
                  <button onClick={() => quickAsk(faq.q)} style={{
                    width: "100%", textAlign: "left", background: "none", border: "none",
                    padding: "12px 16px", cursor: "pointer", display: "flex", gap: 12, alignItems: "flex-start",
                  }}>
                    <span style={{ color: "#00d4ff", fontFamily: "monospace", fontSize: 12, marginTop: 2, flexShrink: 0 }}>
                      Q{String(i + 1).padStart(2, "0")}
                    </span>
                    <span style={{ color: "#c8d0e0", fontWeight: 600, fontSize: 14 }}>{faq.q}</span>
                  </button>
                  <div style={{ padding: "0 16px 12px 44px", color: "#7a8aaa", fontSize: 13, lineHeight: 1.6 }}>
                    {faq.a}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50% { transform: scale(1.3); opacity: 1; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(0,212,255,0.2); border-radius: 4px; }
      `}</style>
    </div>
  );
}