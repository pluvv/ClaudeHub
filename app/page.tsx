"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import WorkspacePanel from "./components/WorkspacePanel";
import {
  ArrowUp, BookOpen, Copy, ExternalLink, FolderPlus, Menu,
  MessageSquare, MoreHorizontal, PanelLeftClose, Plus, Search, Sparkles,
  SquarePen, Trash2, Users, X, Download
} from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Conversation = { id: string; title: string; updatedAt: number; messages: Message[] };

const STORAGE_KEY = "claudehub-local-work-v2";

function makeConversation(): Conversation {
  return { id: crypto.randomUUID(), title: "New work session", updatedAt: Date.now(), messages: [] };
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [input, setInput] = useState("");
  const [entryRole, setEntryRole] = useState<"user" | "assistant">("user");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Conversation[];
        if (Array.isArray(parsed)) {
          setConversations(parsed);
          if (parsed.length) setActiveId(parsed[0].id);
        }
      }
    } catch {
      setNotice("Saved workspace data could not be read. You can import a backup or start a new session.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations, loaded]);

  useEffect(() => {
    if (loaded && !activeId && conversations.length) setActiveId(conversations[0].id);
  }, [loaded, activeId, conversations]);

  const active = conversations.find((item) => item.id === activeId);
  const filtered = useMemo(() => conversations
    .filter((item) => item.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt), [conversations, searchTerm]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.messages]);

  function newSession() {
    const item = makeConversation();
    setConversations((items) => [item, ...items]);
    setActiveId(item.id);
    setInput("");
    setNotice("");
  }

  function saveEntry(event?: FormEvent) {
    event?.preventDefault();
    const content = input.trim();
    if (!content) return;
    let targetId = activeId;
    if (!targetId || !conversations.some((item) => item.id === targetId)) {
      const item = makeConversation();
      targetId = item.id;
      setActiveId(item.id);
      setConversations((items) => [{ ...item, title: content.slice(0, 42) || "New work session", messages: [{ role: entryRole, content }] }, ...items]);
    } else {
      setConversations((items) => items.map((item) => item.id === targetId
        ? {
            ...item,
            title: item.messages.length ? item.title : content.slice(0, 42) || "New work session",
            updatedAt: Date.now(),
            messages: [...item.messages, { role: entryRole, content }],
          }
        : item));
    }
    setInput("");
    setNotice("Saved on this device.");
  }

  async function openClaudeWithPrompt() {
    const content = input.trim();
    if (!content) return;

    // Open the official Claude site directly from the click, so popup blockers
    // do not prevent the handoff. ClaudeHub never handles Claude credentials.
    window.open("https://claude.ai/new", "_blank", "noopener,noreferrer");

    let targetId = activeId;
    const existing = conversations.find((item) => item.id === targetId);
    if (!existing) {
      const item = makeConversation();
      targetId = item.id;
      setActiveId(item.id);
      setConversations((items) => [{
        ...item,
        title: content.slice(0, 42) || "New work session",
        messages: [{ role: "user", content }],
      }, ...items]);
    } else {
      setConversations((items) => items.map((item) => item.id === targetId
        ? {
            ...item,
            title: item.messages.length ? item.title : content.slice(0, 42) || "New work session",
            updatedAt: Date.now(),
            messages: [...item.messages, { role: "user", content }],
          }
        : item));
    }

    try {
      await navigator.clipboard.writeText(content);
      setNotice("Prompt saved and copied. Paste it into the Claude tab that just opened, then bring Claude's reply back here.");
      setInput("");
      setEntryRole("user");
    } catch {
      setNotice("Prompt saved and Claude opened. Clipboard access was blocked, so copy the saved prompt and paste it into Claude manually.");
    }
  }

  function deleteSession(id: string) {
    const remaining = conversations.filter((item) => item.id !== id);
    setConversations(remaining);
    setActiveId(remaining[0]?.id || "");
  }

  function sessionText(item: Conversation) {
    return `# ${item.title}\n\n${item.messages.map((message) => `${message.role === "user" ? "MY PROMPT / NOTE" : "CLAUDE RESPONSE"}\n${message.content}`).join("\n\n---\n\n")}\n`;
  }

  async function copyHandoff() {
    if (!active) return;
    const text = `Continue this work. Here is the conversation and context so far:\n\n${sessionText(active)}\nPlease continue from the latest point. Ask if anything important is missing.`;
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Context copied. Open one of your Claude accounts and paste it into the chat.");
    } catch {
      setNotice("Clipboard permission was blocked. Export this session as a Markdown file instead.");
    }
  }

  function exportSession(item: Conversation) {
    const blob = new Blob([sessionText(item)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "claudehub-session"}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function exportAll() {
    const blob = new Blob([JSON.stringify(conversations, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "claudehub-local-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="app-shell">
      {sidebarOpen && <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark"><Sparkles size={18} /></div>
          <span className="brand-name">claude<span>hub</span></span>
          <button className="icon-button sidebar-collapse" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}><PanelLeftClose size={17} /></button>
        </div>
        <button className="new-chat-button" onClick={newSession}><SquarePen size={16} /><span>New work session</span><kbd>＋</kbd></button>
        <label className="search-box"><Search size={15} /><input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search saved work" /></label>
        <div className="nav-label">YOUR WORKSPACE</div>
        <button className="nav-item active"><MessageSquare size={16} /> Saved work</button>
        <button className="nav-item" onClick={() => setWorkspaceOpen(true)}><FolderPlus size={16} /> Projects</button>
        <button className="nav-item" onClick={() => setWorkspaceOpen(true)}><Users size={16} /> Accounts A–D</button>
        <div className="history-heading"><span>SAVED SESSIONS</span><MoreHorizontal size={16} /></div>
        <div className="conversation-list">
          {filtered.map((item) => <div key={item.id} className={item.id === activeId ? "conversation active-conversation" : "conversation"}>
            <button className="conversation-select" onClick={() => { setActiveId(item.id); setNotice(""); }}>
              <span className="conversation-title">{item.title}</span>
              <span className="conversation-date">{new Date(item.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
            </button>
            <button className="delete-conversation" aria-label="Delete saved session" onClick={() => deleteSession(item.id)}><Trash2 size={13} /></button>
          </div>)}
          {!filtered.length && <p className="empty-search">No saved sessions yet</p>}
        </div>
        <div className="sidebar-bottom">
          <div className="account-card">
            <div className="avatar">CH</div>
            <div className="account-copy"><strong>Local workspace</strong><span>No API · No extra billing</span></div>
            <button className="icon-button" onClick={exportAll} aria-label="Export local backup"><Download size={16} /></button>
          </div>
          <button className="help-link" onClick={() => setWorkspaceOpen(true)}><BookOpen size={15} /> Projects & account setup</button>
        </div>
      </aside>}

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && <button className="icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar"><Menu size={18} /></button>}
            <span className="workspace-label">ClaudeHub</span><span className="crumb-divider">/</span><span className="current-crumb">Local workspace</span>
          </div>
          <div className="topbar-right">
            <span className="connection-dot" style={{ background: "#6b9b75" }} /><span className="connection-label">Saved locally · No API required</span>
            <a className="open-claude-button" href="https://claude.ai/new" target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open Claude.ai</a>
          </div>
        </header>

        <div className="chat-scroll">
          {!active?.messages.length ? <div className="welcome">
            <div className="welcome-orb"><Sparkles size={24} /></div>
            <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
            <h1>Your work. Your accounts.<br /><em>All in one place.</em></h1>
            <p className="welcome-subtitle">Save prompts, Claude replies, project notes and handoffs on your own device. No API key or paid service.</p>
            <div className="prompt-grid">
              {[
                ["✳", "Save a project brief", "Store goals, requirements and constraints."],
                ["⌘", "Save a useful prompt", "Keep prompts ready for any Claude account."],
                ["↗", "Continue your work", "Copy context and paste it into another account."],
                ["▤", "Keep Claude's answer", "Paste a response here so it stays in your archive."],
              ].map(([icon, title, prompt]) => <button key={title} className="prompt-card" onClick={() => { setEntryRole(title === "Keep Claude's answer" ? "assistant" : "user"); setInput(prompt); }}><span className="prompt-icon">{icon}</span><strong>{title}</strong><span>{prompt}</span></button>)}
            </div>
            <div className="welcome-actions"><button className="primary-button" onClick={newSession}><Plus size={15} /> Create a work session</button><button className="secondary-button" onClick={() => setWorkspaceOpen(true)}><Users size={15} /> Set up accounts A–D</button></div>
          </div> : <div className="messages">
            <div className="session-heading"><div><p className="eyebrow">SAVED LOCALLY</p><h2>{active.title}</h2></div><div className="session-actions"><button className="secondary-button" onClick={() => exportSession(active)}><Download size={14} /> Export</button><button className="primary-button" onClick={copyHandoff}><Copy size={14} /> Copy handoff</button></div></div>
            {active.messages.map((message, index) => <article key={index} className={message.role === "user" ? "message user-message" : "message assistant-message"}>
              <div className="message-avatar">{message.role === "user" ? "You" : <Sparkles size={15} />}</div>
              <div className="message-body"><div className="message-author">{message.role === "user" ? "Your prompt / note" : "Claude response"}</div><div className="message-text">{message.content}</div></div>
            </article>)}
            <div ref={endRef} />
          </div>}
          {notice && <div className="local-notice"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={14} /></button></div>}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={saveEntry}>
            <div className="entry-role-switch">
              <button type="button" className={entryRole === "user" ? "role-choice selected" : "role-choice"} onClick={() => setEntryRole("user")}>My prompt / note</button>
              <button type="button" className={entryRole === "assistant" ? "role-choice selected" : "role-choice"} onClick={() => setEntryRole("assistant")}>Claude's response</button>
            </div>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste a prompt, Claude response, or project note to save locally…" rows={3} />
            <div className="composer-footer">
              <div className="composer-controls"><span className="local-save-label"><span className="connection-dot" style={{ background: "#6b9b75" }} /> Stored in this browser</span></div>
              <div className="composer-actions">
                <button className="ask-claude-button" type="button" onClick={openClaudeWithPrompt} disabled={!input.trim()}><ExternalLink size={13} /> Ask Claude</button>
                <button className="send-button" type="submit" disabled={!input.trim()} aria-label="Save entry" title="Save locally"><ArrowUp size={17} /></button>
              </div>
            </div>
          </form>
          <p className="composer-disclaimer">Ask Claude opens the official Claude website and copies your prompt. Paste it there, then save Claude's reply here. No API or extra billing.</p>
        </div>
      </section>

      {workspaceOpen && <WorkspacePanel onClose={() => setWorkspaceOpen(false)} />}
    </main>
  );
}
