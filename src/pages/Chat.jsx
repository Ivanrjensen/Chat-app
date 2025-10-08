import "./Chat.css";
import React, { useEffect, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { fetchMessages, createMessage, deleteMessage } from "../lib/api";
import { loadAuth } from "../lib/auth";

export default function Chat() {
  const auth = loadAuth();
  const myId = auth?.user?.id;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const listRef = useRef(null);

  async function load() {
    const res = await fetchMessages();
    const data = res?.data ?? res ?? [];
    setMessages(Array.isArray(data) ? data : []);
    // scrolla till botten efter render
    requestAnimationFrame(() => {
      listRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth" });
    });
  }

  useEffect(() => {
    load();
  }, []);

  async function send(e) {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setLoading(true);
    try {
      await createMessage({ text: trimmed });
      setText("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    await deleteMessage(id);
    await load();
  }

  return (
    <div className="chat-root">
      <div className="chat-container">

        <div className="chat-header">
          <h2>Chat</h2>
          <div className="text-muted">
            Inloggad som <strong>{auth?.user?.username}</strong>
          </div>
        </div>

        <ul className="chat-list" ref={listRef}>
          {messages.map((m) => {
            const mine = m.userId === myId;
            return (
              <li key={m.id} className={`msg ${mine ? "mine" : "other"}`}>
                <div
                  className="bubble"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(m.text),
                  }}
                />
                {mine && (
                  <button
                    className="delete"
                    onClick={() => remove(m.id)}
                    title="Ta bort meddelande"
                    aria-label="Ta bort meddelande"
                  >
                    🗑
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        <form className="chat-input" onSubmit={send}>
          <input
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Skriv ett meddelande…"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e);
            }}
          />
          <button className="btn" disabled={loading}>
            {loading ? "Skickar…" : "Skicka"}
          </button>
        </form>
      </div>
    </div>
  );
}

