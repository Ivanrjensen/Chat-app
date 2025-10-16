import "./Chat.css";
import React, { useEffect, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { fetchMessages, createMessage, deleteMessage } from "../lib/api";
import { loadAuth } from "../lib/auth";

const s = (v) => (v == null ? "" : String(v));

function resolveUserId(m) {
  return (
    m.userId ??
    m.user_id ??
    m.user?.id ??
    m.userID ??
    m.ownerId ??
    m.authorId ??
    null
  );
}
function resolveUsername(m) {
  return m.username ?? m.user?.username ?? m.author?.username ?? null;
}
function resolveEmail(m) {
  return m.email ?? m.user?.email ?? m.author?.email ?? null;
}
function isMine(msg, me) {
  return (
    s(resolveUserId(msg)) === s(me?.id) ||
    s(resolveUsername(msg)).toLowerCase() === s(me?.username).toLowerCase() ||
    s(resolveEmail(msg)).toLowerCase() === s(me?.email).toLowerCase()
  );
}

export default function Chat() {
  const auth = loadAuth();
  const me = auth?.user || {};
  const username = me.username || "Användare";

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [deletingIds, setDeletingIds] = useState(new Set());

  const listRef = useRef(null);

  async function load() {
    setErrMsg("");
    try {
      const res = await fetchMessages();
      const data = Array.isArray(res) ? res : res?.data ?? [];
      setMessages(data);
      requestAnimationFrame(() => {
        listRef.current?.lastElementChild?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
      });
    } catch (err) {
      setErrMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Kunde inte hämta meddelanden"
      );
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function send(e) {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setErrMsg("");
    try {
      await createMessage({ text: trimmed });
      setText("");
      await load();
    } catch (err) {
      setErrMsg(
        err?.response?.data?.message ||
          err?.message ||
          "Kunde inte skicka meddelandet"
      );
    } finally {
      setLoading(false);
    }
  }

  async function remove(id, msg) {
    if (!isMine(msg, me)) return;
    if (!id || id === "__demo__") return;
    if (deletingIds.has(id)) return;

    setDeletingIds((prev) => new Set(prev).add(id));
    setErrMsg("");

    setMessages((prev) => prev.filter((x) => x.id !== id));

    try {
      await deleteMessage(id);
    } catch (err) {
      const status = err?.response?.status;
      if (status !== 404 && status !== 410) {
        setErrMsg(
          err?.response?.data?.message ||
            err?.message ||
            "Kunde inte radera meddelandet"
        );
        await load();
      }
    } finally {
      setDeletingIds((prev) => {
        const s = new Set(prev);
        s.delete(id);
        return s;
      });
    }
  }

  const needsDemo =
    messages.length === 0 || messages.every((m) => isMine(m, me));

  const demoMsg = {
    id: "__demo__",
    text: "Tjena! jag är inte riktig.",
    user: { id: "demo-user", username: "Klasskompis" },
    _demo: true,
  };

  const displayMessages = needsDemo ? [demoMsg, ...messages] : messages;

  return (
    <div className="chat-root">
      <div className="chat-container">
        <div className="chat-header">
          <h2>Chatta</h2>
        </div>

        {errMsg && (
          <p style={{ color: "#ff7171", margin: "8px 0" }}>{errMsg}</p>
        )}

        {displayMessages.length === 0 ? (
          <div className="card chat-empty">Skriv här!</div>
        ) : (
          <ul className="chat-list" ref={listRef}>
            {displayMessages.map((m) => {
              const mine = isMine(m, me);
              const author =
                m.user?.username || m.username || m.user?.email || null;

              return (
                <li
                  key={m.id ?? `${m.text}-${Math.random()}`}
                  className={`msg ${mine ? "mine" : "other"}`}
                >
                  <div
                    className="bubble"
                    dangerouslySetInnerHTML={{
                      __html: DOMPurify.sanitize(m.text ?? ""),
                    }}
                  />

                  {!mine && author && (
                    <div
                      className="text-muted"
                      style={{ fontSize: 12, marginTop: 2, textAlign: "left" }}
                    >
                      {author}
                      {m._demo ? " • (demo)" : ""}
                    </div>
                  )}

                  {mine && !m._demo && (
                    <button
                      className="delete"
                      title="Ta bort meddelande"
                      aria-label="Ta bort meddelande"
                      onClick={() => remove(m.id, m)}
                      disabled={deletingIds.has(m.id)}
                      type="button"
                    >
                      X
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <form className="chat-input" onSubmit={send}>
          <input
            id="message"
            name="message"
            className="input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Skriv ett meddelande…"
            autoComplete="off"
            aria-label="Skriv ett meddelande"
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
