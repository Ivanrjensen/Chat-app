import "./Chat.css";
import React, { useEffect, useMemo, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { createMessage, deleteMessage, fetchMessages } from "../lib/api";
import { loadAuth } from "../lib/auth";

export default function Chat() {
  const auth = loadAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  async function load() {
    const { data } = await fetchMessages();
    setMessages(data || []);
    setTimeout(
      () =>
        listRef.current?.scrollTo({
          top: listRef.current.scrollHeight,
          behavior: "smooth",
        }),
      50
    );
  }

  useEffect(() => {
    load();
  }, []);

  async function send() {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const clean = DOMPurify.sanitize(text.trim(), {
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [],
      });
      await createMessage({ message: clean });
      setText("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    await deleteMessage(id);
    setMessages((msgs) => msgs.filter((m) => (m.id || m._id) !== id));
  }

  const meId = auth?.user?.id;
  const items = useMemo(
    () =>
      (messages || []).map((m) => ({
        id: m.id || m._id || m.messageId || Math.random().toString(36).slice(2),
        uid: m.userId || m.user_id || m.user?.id,
        user: m.username || m.user?.username || "Okänd",
        avatar: m.avatar || m.user?.avatar || "https://i.pravatar.cc/200",
        text: m.message,
        mine: (m.userId || m.user_id || m.user?.id) === meId,
      })),
    [messages, meId]
  );

  return (
    <div className="card chat-container">
      <div className="chat-header">
        <h2>Chat</h2>
        <div className="chat-user">
          <img className="chat-user-avatar" src={auth?.user?.avatar} alt="" />
          <strong>{auth?.user?.username}</strong>
        </div>
      </div>

      <div ref={listRef} className="chat-list">
        {items.map((m) => (
          <div key={m.id} className={`chat-row ${m.mine ? "mine" : "other"}`}>
            <div className="chat-bubble-wrap">
              <div className={`chat-bubble ${m.mine ? "mine" : "other"}`}>
                <img className="chat-bubble-avatar" src={m.avatar} alt="" />
                <div className={`chat-bubble-box ${m.mine ? "mine" : "other"}`}>
                  {!m.mine && <div className="chat-bubble-user">{m.user}</div>}
                  <div className="chat-text">{m.text}</div>
                  {m.mine && (
                    <div className="bubble-actions">
                      <button className="btn" onClick={() => remove(m.id)}>
                        Radera
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="chat-input-row">
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Skriv ett meddelande..."
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
        />
        <button className="btn btn-primary" disabled={loading} onClick={send}>
          Skicka
        </button>
      </div>
    </div>
  );
}
