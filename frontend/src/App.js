import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";

// ── Password strength ──────────────────────────────────────
function getStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Weak",   color: "#e74c3c", width: "20%" };
  if (score <= 3) return { label: "Fair",   color: "#f39c12", width: "55%" };
  return             { label: "Strong", color: "#27ae60", width: "100%" };
}

// ── Generate password ──────────────────────────────────────
function generatePassword(length = 16) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
}

export default function App() {
  const [token, setToken]         = useState(localStorage.getItem("sv_token") || "");
  const [username, setUsername]   = useState(localStorage.getItem("sv_user") || "");
  const [page, setPage]           = useState(token ? "vault" : "login");
  const [entries, setEntries]     = useState([]);
  const [form, setForm]           = useState({ siteName:"", siteUrl:"", username:"", password:"", category:"General" });
  const [authForm, setAuthForm]   = useState({ username:"", email:"", password:"" });
  const [showPw, setShowPw]       = useState({});
  const [msg, setMsg]             = useState("");
  const [adding, setAdding]       = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => { if (token) fetchVault(); }, [token]);

  async function fetchVault() {
    try {
      const res = await axios.get(`${API}/vault`, { headers });
      setEntries(res.data);
    } catch { logout(); }
  }

  async function login(e) {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/login`, { email: authForm.email, password: authForm.password });
      localStorage.setItem("sv_token", res.data.token);
      localStorage.setItem("sv_user", res.data.username);
      setToken(res.data.token); setUsername(res.data.username); setPage("vault");
    } catch (err) { setMsg(err.response?.data?.message || "Login failed"); }
  }

  async function register(e) {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/register`, authForm);
      localStorage.setItem("sv_token", res.data.token);
      localStorage.setItem("sv_user", res.data.username);
      setToken(res.data.token); setUsername(res.data.username); setPage("vault");
    } catch (err) { setMsg(err.response?.data?.message || "Registration failed"); }
  }

  async function addEntry(e) {
    e.preventDefault();
    try {
      await axios.post(`${API}/vault`, form, { headers });
      setForm({ siteName:"", siteUrl:"", username:"", password:"", category:"General" });
      setAdding(false); fetchVault();
    } catch (err) { setMsg(err.response?.data?.message || "Error saving"); }
  }

  async function deleteEntry(id) {
    if (!window.confirm("Delete this entry?")) return;
    await axios.delete(`${API}/vault/${id}`, { headers });
    fetchVault();
  }

  function logout() {
    localStorage.clear(); setToken(""); setUsername(""); setPage("login"); setEntries([]);
  }

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
    setMsg("Copied to clipboard!");
    setTimeout(() => setMsg(""), 2000);
  }

  const strength = getStrength(form.password);

  // ── AUTH PAGE ─────────────────────────────────────────────
  if (page === "login" || page === "register") {
    return (
      <div className="auth-bg">
        <div className="auth-card">
          <div className="logo">🔐 SecureVault</div>
          <p className="tagline">Your passwords, encrypted & safe</p>
          <div className="auth-tabs">
            <button className={page==="login"?"active":""} onClick={() => { setPage("login"); setMsg(""); }}>Login</button>
            <button className={page==="register"?"active":""} onClick={() => { setPage("register"); setMsg(""); }}>Register</button>
          </div>
          {msg && <div className="msg error">{msg}</div>}
          <form onSubmit={page==="login" ? login : register}>
            {page==="register" && (
              <input placeholder="Username" value={authForm.username}
                onChange={e => setAuthForm({...authForm, username: e.target.value})} required />
            )}
            <input type="email" placeholder="Email" value={authForm.email}
              onChange={e => setAuthForm({...authForm, email: e.target.value})} required />
            <input type="password" placeholder="Password" value={authForm.password}
              onChange={e => setAuthForm({...authForm, password: e.target.value})} required />
            <button type="submit" className="btn-primary">
              {page==="login" ? "Login" : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ── VAULT PAGE ────────────────────────────────────────────
  return (
    <div className="app">
      <header className="header">
        <div className="logo">🔐 SecureVault</div>
        <div className="header-right">
          <span className="welcome">Hi, {username}</span>
          <button className="btn-logout" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="main">
        {msg && <div className="msg success">{msg}</div>}

        <div className="vault-header">
          <h2>My Vault <span className="count">{entries.length} entries</span></h2>
          <button className="btn-primary" onClick={() => setAdding(!adding)}>
            {adding ? "Cancel" : "+ Add Password"}
          </button>
        </div>

        {adding && (
          <form className="add-form" onSubmit={addEntry}>
            <div className="form-grid">
              <input placeholder="Site Name *" value={form.siteName}
                onChange={e => setForm({...form, siteName: e.target.value})} required />
              <input placeholder="Site URL" value={form.siteUrl}
                onChange={e => setForm({...form, siteUrl: e.target.value})} />
              <input placeholder="Username / Email *" value={form.username}
                onChange={e => setForm({...form, username: e.target.value})} required />
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {["General","Social","Work","Finance","Shopping"].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="pw-row">
              <input type="text" placeholder="Password *" value={form.password}
                onChange={e => setForm({...form, password: e.target.value})} required />
              <button type="button" className="btn-gen" onClick={() => setForm({...form, password: generatePassword()})}>
                Generate
              </button>
            </div>
            {form.password && (
              <div className="strength-bar">
                <div className="bar-fill" style={{ width: strength.width, background: strength.color }} />
                <span style={{ color: strength.color }}>{strength.label}</span>
              </div>
            )}
            <button type="submit" className="btn-primary">Save Password</button>
          </form>
        )}

        <div className="entries">
          {entries.length === 0 && <div className="empty">No passwords saved yet. Add your first one!</div>}
          {entries.map(e => (
            <div className="entry-card" key={e._id}>
              <div className="entry-icon">{e.siteName[0].toUpperCase()}</div>
              <div className="entry-info">
                <div className="entry-site">{e.siteName}
                  <span className="badge">{e.category}</span>
                </div>
                <div className="entry-user">{e.username}</div>
                <div className="entry-pw">
                  <span>{showPw[e._id] ? e.password : "•".repeat(12)}</span>
                </div>
              </div>
              <div className="entry-actions">
                <button onClick={() => setShowPw({...showPw, [e._id]: !showPw[e._id]})}>
                  {showPw[e._id] ? "Hide" : "Show"}
                </button>
                <button onClick={() => copyToClipboard(e.password)}>Copy</button>
                <button className="btn-del" onClick={() => deleteEntry(e._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
