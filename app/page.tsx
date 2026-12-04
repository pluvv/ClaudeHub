"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import WorkspacePanel from "./components/WorkspacePanel";
import {
  ArrowUp, ChevronDown, CircleHelp, Command, FolderPlus, Menu, MessageSquare,
  MoreHorizontal, PanelLeftClose, Plus, Search, Settings2, Sparkles, SquarePen,
  Trash2, X, Users
} from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Conversation = { id: string; title: string; updatedAt: number; messages: Message[] };

const STORAGE_KEY = "claudehub-conversations-v1";
const MODEL_OPTIONS = [
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", note: "Balanced · Recommended" },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", note: "Advanced reasoning and coding" },
  { id: "claude-fable-5-2", name: "Claude Fable 5.2", note: "Demanding reasoning" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", note: "Fast responses" },
];

function makeConversation(): Conversation {
  return { id: crypto.randomUUID(), title: "New conversation", updatedAt: Date.now(), messages: [] };
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [input, setInput] = useState("");
  const [model, setModel] = useState(MODEL_OPTIONS[0].id);
  const [effort, setEffort] = useState("high");
  const [modelMenu, setModelMenu] = useState(false);
  const [effortMenu, setEffortMenu] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Conversation[];
        if (Array.isArray(parsed) && parsed.length) {
          setConversations(parsed);
          setActiveId(parsed[0].id);
          return;
        }
      }
    } catch { /* Ignore damaged local history and start clean. */ }
    const first = makeConversation();
    setConversations([first]);
    setActiveId(first.id);
  }, []);

  useEffect(() => {
    if (conversations.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  const active = conversations.find((conversation) => conversation.id === activeId);
  const selectedModel = MODEL_OPTIONS.find((option) => option.id === model) || MODEL_OPTIONS[0];
  const filtered = useMemo(() => conversations
    .filter((conversation) => conversation.title.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt), [conversations, searchTerm]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [active?.messages, busy]);

  function updateActive(messages: Message[]) {
    setConversations((items) => items.map((item) => item.id === activeId
      ? { ...item, messages, updatedAt: Date.now(), title: item.messages.length ? item.title : (messages[0]?.content.slice(0, 42) || "New conversation") }
      : item));
  }

  function newChat() {
    const conversation = makeConversation();
    setConversations((items) => [conversation, ...items]);
    setActiveId(conversation.id);
    setInput("");
    setError("");
  }

  function deleteChat(id: string) {
    const remaining = conversations.filter((item) => item.id !== id);
    if (!remaining.length) {
      const fresh = makeConversation();
      setConversations([fresh]);
      setActiveId(fresh.id);
    } else {
      setConversations(remaining);
      if (activeId === id) setActiveId(remaining[0].id);
    }
  }

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const prompt = input.trim();
    if (!prompt || busy || !active) return;
    const nextMessages = [...active.messages, { role: "user" as const, content: prompt }];
    updateActive(nextMessages);
    setInput("");
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, model, effort }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      updateActive([...nextMessages, { role: "assistant", content: data.text || "I couldn't generate a text response." }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reach Claude right now.");
    } finally {
      setBusy(false);
    }
  }

  function exportChats() {
    const blob = new Blob([JSON.stringify(conversations, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "claudehub-conversations.json";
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
        <button className="new-chat-button" onClick={newChat}><SquarePen size={16} /> <span>New chat</span><kbd>⌘ K</kbd></button>
        <label className="search-box"><Search size={15} /><input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search conversations" /></label>
        <div className="nav-label">WORKSPACE</div>
        <button className="nav-item active"><MessageSquare size={16} /> Chats</button>
        <button className="nav-item" onClick={() => setWorkspaceOpen(true)}><FolderPlus size={16} /> Projects</button>
        <button className="nav-item" onClick={() => setWorkspaceOpen(true)}><Users size={16} /> Accounts A–D</button>
        <div className="history-heading"><span>RECENTS</span><MoreHorizontal size={16} /></div>
        <div className="conversation-list">
          {filtered.map((conversation) => <div key={conversation.id} className={conversation.id === activeId ? "conversation active-conversation" : "conversation"}>
            <button className="conversation-select" onClick={() => { setActiveId(conversation.id); setError(""); }}>
              <span className="conversation-title">{conversation.title}</span>
              <span className="conversation-date">{new Date(conversation.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
            </button>
            <button className="delete-conversation" aria-label="Delete conversation" onClick={() => deleteChat(conversation.id)}><Trash2 size={13} /></button>
          </div>)}
          {!filtered.length && <p className="empty-search">No matching chats</p>}
        </div>
        <div className="sidebar-bottom">
          <div className="account-card">
            <div className="avatar">CH</div>
            <div className="account-copy"><strong>ClaudeHub workspace</strong><span>Local workspace</span></div>
            <button className="icon-button" onClick={() => setSettingsOpen(true)} aria-label="Workspace settings"><Settings2 size={16} /></button>
          </div>
          <button className="help-link" onClick={() => setSettingsOpen(true)}><CircleHelp size={15} /> Help & settings</button>
        </div>
      </aside>}

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && <button className="icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar"><Menu size={18} /></button>}
            <span className="workspace-label">Workspace</span><span className="crumb-divider">/</span><span className="current-crumb">Chat</span>
          </div>
          <div className="topbar-right">
            <span className="connection-dot" /><span className="connection-label">API connection ready to configure</span>
            <button className="icon-button" aria-label="Settings" onClick={() => setSettingsOpen(true)}><Settings2 size={17} /></button>
          </div>
        </header>

        <div className="chat-scroll">
          {!active?.messages.length ? <div className="welcome">
            <div className="welcome-orb"><Sparkles size={24} /></div>
            <p className="eyebrow">YOUR AI WORKSPACE</p>
            <h1>What can I help you<br /><em>think through?</em></h1>
            <p className="welcome-subtitle">A calmer space for ideas, deep work, and everything in between.</p>
            <div className="prompt-grid">
              {[
                ["✳", "Explore an idea", "Help me think through a new idea..."],
                ["⌘", "Write something", "Help me draft a clear, thoughtful..."],
                ["↗", "Solve a problem", "I’m stuck on a problem. Help me..."],
                ["▤", "Understand a topic", "Explain a complex topic simply..."],
              ].map(([icon, title, prompt]) => <button key={title} className="prompt-card" onClick={() => setInput(prompt)}><span className="prompt-icon">{icon}</span><strong>{title}</strong><span>{prompt}</span></button>)}
            </div>
          </div> : <div className="messages">
            {active.messages.map((message, index) => <article key={index} className={message.role === "user" ? "message user-message" : "message assistant-message"}>
              <div className="message-avatar">{message.role === "user" ? "Y" : <Sparkles size={15} />}</div>
              <div className="message-body"><div className="message-author">{message.role === "user" ? "You" : "Claude"}</div><div className="message-text">{message.content}</div></div>
            </article>)}
            {busy && <article className="message assistant-message"><div className="message-avatar"><Sparkles size={15} /></div><div className="message-body"><div className="message-author">Claude</div><div className="typing"><i /><i /><i /></div></div></article>}
            <div ref={endRef} />
          </div>}
          {error && <div className="error-banner"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error"><X size={15} /></button></div>}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={sendMessage}>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Message Claude..." rows={2} />
            <div className="composer-footer">
              <div className="composer-controls">
                <div className="dropdown-wrap">
                  <button type="button" className="model-trigger" onClick={() => { setModelMenu(!modelMenu); setEffortMenu(false); }}><span className="model-spark">✳</span>{selectedModel.name}<ChevronDown size={13} /></button>
                  {modelMenu && <div className="dropdown-menu model-dropdown">{MODEL_OPTIONS.map((option) => <button type="button" key={option.id} className="dropdown-option" onClick={() => { setModel(option.id); setModelMenu(false); }}><span><strong>{option.name}</strong><small>{option.note}</small></span>{model === option.id && <span className="selected-check">✓</span>}</button>)}</div>}
                </div>
                <div className="dropdown-wrap">
                  <button type="button" className="effort-trigger" onClick={() => { setEffortMenu(!effortMenu); setModelMenu(false); }}>Thinking: {effort}<ChevronDown size={12} /></button>
                  {effortMenu && <div className="dropdown-menu effort-dropdown">{["low", "medium", "high", "xhigh", "max"].map((value) => <button type="button" className="dropdown-option compact-option" key={value} onClick={() => { setEffort(value); setEffortMenu(false); }}>{value}{effort === value && <span className="selected-check">✓</span>}</button>)}</div>}
                </div>
              </div>
              <button className="send-button" type="submit" disabled={!input.trim() || busy} aria-label="Send message"><ArrowUp size={17} /></button>
            </div>
          </form>
          <p className="composer-disclaimer">ClaudeHub uses the Anthropic API when configured. API usage is billed separately from Claude.ai plans.</p>
        </div>
      </section>

      {workspaceOpen && <WorkspacePanel onClose={() => setWorkspaceOpen(false)} />}

      {settingsOpen && <div className="modal-backdrop" onClick={() => setSettingsOpen(false)}>
        <section className="settings-modal" onClick={(event) => event.stopPropagation()}>
          <div className="modal-heading"><div><p className="eyebrow">PREFERENCES</p><h2>Workspace settings</h2></div><button className="icon-button" onClick={() => setSettingsOpen(false)}><X size={18} /></button></div>
          <div className="settings-section"><h3>API connection</h3><p>ClaudeHub connects through Anthropic’s official API. Your API key stays on the server and is never sent to the browser.</p><div className="status-row"><span className="status-indicator" /> Configure <code>ANTHROPIC_API_KEYS</code> in your environment</div></div>
          <div className="settings-section"><h3>Conversation data</h3><p>Chats are currently saved in this browser only. Export a backup before clearing browser data.</p><button className="secondary-button" onClick={exportChats}>Export conversations (.json)</button></div>
          <div className="settings-section"><h3>Four-account setup</h3><p>ClaudeHub can track four Claude.ai accounts manually, but it cannot combine or automate their consumer subscription sessions. API key failover is separate and uses API billing.</p></div>
          <div className="modal-footer"><span>ClaudeHub · Early access</span><button className="primary-button" onClick={() => setSettingsOpen(false)}>Done</button></div>
        </section>
      </div>}
    </main>
  );
}