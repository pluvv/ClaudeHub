"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, Check, Copy, FolderOpen, Plus, Trash2, Users, BookOpen, X } from "lucide-react";

type Project = { id: string; name: string; instructions: string; notes: string; updatedAt: number };
type Account = { id: string; label: string; status: "available" | "used" | "limited"; resetAt: string };
const PROJECTS_KEY = "claudehub-projects-v1";
const ACCOUNTS_KEY = "claudehub-accounts-v1";
const DEFAULT_ACCOUNTS: Account[] = ["A", "B", "C", "D"].map((label) => ({ id: label, label, status: "available", resetAt: "" }));

export default function WorkspacePanel({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<"projects" | "accounts" | "context">("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [activeProject, setActiveProject] = useState("");
  const [draftName, setDraftName] = useState("");
  const [notice, setNotice] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const p = localStorage.getItem(PROJECTS_KEY);
      const a = localStorage.getItem(ACCOUNTS_KEY);
      if (p) setProjects(JSON.parse(p));
      if (a) {
        const parsed = JSON.parse(a) as Account[];
        if (Array.isArray(parsed) && parsed.length === 4) setAccounts(parsed);
      }
    } catch { /* Recover with an empty local workspace if stored data is invalid. */ }
    finally { setLoaded(true); }
  }, []);

  useEffect(() => { if (loaded) localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects)); }, [projects, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); }, [accounts, loaded]);

  const selected = projects.find((p) => p.id === activeProject);
  const availableCount = useMemo(() => accounts.filter((a) => a.status === "available").length, [accounts]);

  function createProject() {
    const name = draftName.trim();
    if (!name) return;
    const project = { id: crypto.randomUUID(), name, instructions: "", notes: "", updatedAt: Date.now() };
    setProjects((items) => [project, ...items]);
    setActiveProject(project.id);
    setDraftName("");
  }

  function updateProject(field: "name" | "instructions" | "notes", value: string) {
    setProjects((items) => items.map((p) => p.id === activeProject ? { ...p, [field]: value, updatedAt: Date.now() } : p));
  }

  function exportProject() {
    if (!selected) return;
    const content = `# ${selected.name}\n\n## Project instructions\n${selected.instructions || "None"}\n\n## Project notes / progress\n${selected.notes || "None"}\n\nExported from ClaudeHub.\n`;
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${selected.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "project"}-context.md`;
    a.click(); URL.revokeObjectURL(url);
  }

  function copyContext() {
    const text = projects.map((p) => `# ${p.name}\nInstructions: ${p.instructions || "None"}\nProgress: ${p.notes || "None"}`).join("\n\n---\n\n");
    void navigator.clipboard.writeText(text || "No project context saved yet.").then(() => {
      setNotice("Project context copied. Paste it into your next Claude conversation.");
      window.setTimeout(() => setNotice(""), 3500);
    }).catch(() => setNotice("Clipboard access was blocked. Use the project export instead."));
  }

  return (
    <div className="workspace-overlay">
      <section className="workspace-panel">
        <header className="workspace-panel-header">
          <div><p className="eyebrow">CLAUDEHUB WORKSPACE</p><h2>Projects & accounts</h2><p className="workspace-panel-subtitle">Keep project context and manually track your four Claude.ai accounts.</p></div>
          <button className="icon-button" onClick={onClose} aria-label="Close workspace"><X size={18} /></button>
        </header>
        <nav className="workspace-tabs">
          <button className={tab === "projects" ? "workspace-tab selected" : "workspace-tab"} onClick={() => setTab("projects")}><FolderOpen size={15}/> Projects</button>
          <button className={tab === "accounts" ? "workspace-tab selected" : "workspace-tab"} onClick={() => setTab("accounts")}><Users size={15}/> Accounts A–D</button>
          <button className={tab === "context" ? "workspace-tab selected" : "workspace-tab"} onClick={() => setTab("context")}><BookOpen size={15}/> Context</button>
        </nav>

        {tab === "projects" && <div className="workspace-content">
          <div className="project-create"><input value={draftName} onChange={(e) => setDraftName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && createProject()} placeholder="New project name" /><button className="primary-button" onClick={createProject} disabled={!draftName.trim()}><Plus size={14}/> Create project</button></div>
          <div className="project-layout">
            <div className="project-list">{projects.map((p) => <button key={p.id} className={p.id === activeProject ? "project-list-item active" : "project-list-item"} onClick={() => setActiveProject(p.id)}><FolderOpen size={14}/><span>{p.name}</span></button>)}{!projects.length && <p className="workspace-empty">No projects yet. Create one to keep reusable instructions and progress notes.</p>}</div>
            {selected ? <div className="project-editor">
              <div className="project-editor-title"><input value={selected.name} onChange={(e) => updateProject("name", e.target.value)} aria-label="Project name"/><button className="icon-button" aria-label="Delete project" onClick={() => { setProjects((items) => items.filter((p) => p.id !== selected.id)); setActiveProject(""); }}><Trash2 size={15}/></button></div>
              <label>Project instructions<textarea value={selected.instructions} onChange={(e) => updateProject("instructions", e.target.value)} placeholder="Goals, rules, preferred tools, constraints…" rows={4}/></label>
              <label>Progress and important context<textarea value={selected.notes} onChange={(e) => updateProject("notes", e.target.value)} placeholder="What has been completed? What should Claude know next time?" rows={7}/></label>
              <button className="secondary-button" onClick={exportProject}><ArrowDownToLine size={14}/> Export project context</button>
            </div> : <div className="project-editor workspace-empty">Select a project to edit its instructions and progress notes.</div>}
          </div>
        </div>}

        {tab === "accounts" && <div className="workspace-content">
          <div className="account-summary"><strong>{availableCount} of 4</strong><span>accounts marked available</span></div>
          <p className="workspace-note">This tracker is manual. To keep four Claude logins separate, create four Chrome profiles, sign one Claude account into each, then use the matching launcher in the launchers folder. ClaudeHub never reads passwords, cookies, or account sessions.</p>
          <div className="account-tracker">{accounts.map((account) => <div className="tracked-account" key={account.id}>
            <div className="tracked-account-avatar">{account.label}</div><div className="tracked-account-copy"><strong>Account {account.label}</strong><span>Manual status</span></div>
            <select aria-label={`Account ${account.label} status`} value={account.status} onChange={(e) => setAccounts((items) => items.map((a) => a.id === account.id ? { ...a, status: e.target.value as Account["status"] } : a))}>
              <option value="available">Available</option><option value="used">In use</option><option value="limited">Limit reached</option>
            </select>
            <input aria-label={`Account ${account.label} reset time`} type="datetime-local" value={account.resetAt} onChange={(e) => setAccounts((items) => items.map((a) => a.id === account.id ? { ...a, resetAt: e.target.value } : a))}/>
          </div>)}</div>
          <p className="workspace-note">The launcher files open Chrome profiles named Default, Profile 1, Profile 2 and Profile 3. Sign into the matching Claude account in each profile once. Status and reset times remain notes you enter yourself.</p>
        </div>}

        {tab === "context" && <div className="workspace-content context-content">
          <div className="context-icon"><BookOpen size={22}/></div><h3>Carry your work between accounts</h3>
          <p>Save the important instructions and progress in Projects, then copy or export them before opening a conversation in another Claude.ai account. This gives the next conversation a reliable handoff instead of relying on chat history from a different account.</p>
          <div className="context-steps"><span>1</span> Save project goals, constraints, files, and current progress in a Project.<span>2</span> Copy the context pack or export the project as Markdown.<span>3</span> Paste it into the next Claude conversation and continue.</div>
          <button className="primary-button" onClick={copyContext}><Copy size={14}/> Copy all project context</button>
          {notice && <p className="workspace-notice"><Check size={14}/>{notice}</p>}
          <p className="workspace-note">Projects and account status are stored in this browser on this device. Export important context regularly; this version does not sync between devices.</p>
        </div>}
      </section>
    </div>
  );
}
