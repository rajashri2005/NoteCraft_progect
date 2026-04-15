import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import { getNotes, createNote, updateNote, deleteNote, togglePin, getStats } from './services/api';

const CATEGORIES = [
  { value: 'personal',  label: 'Personal',  emoji: '✦',  color: '#6366f1' },
  { value: 'work',      label: 'Work',       emoji: '⬡',  color: '#10b981' },
  { value: 'study',     label: 'Study',      emoji: '◈',  color: '#f59e0b' },
  { value: 'ideas',     label: 'Ideas',      emoji: '✧',  color: '#ec4899' },
  { value: 'shopping',  label: 'Shopping',   emoji: '◉',  color: '#ef4444' },
  { value: 'health',    label: 'Health',     emoji: '⬟',  color: '#14b8a6' },
  { value: 'travel',    label: 'Travel',     emoji: '◆',  color: '#3b82f6' },
  { value: 'important', label: 'Important',  emoji: '★',  color: '#a855f7' },
];

const getCat = (val) => CATEGORIES.find(c => c.value === val) || CATEGORIES[0];

function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(139,92,246,${p.alpha})`;
        ctx.fill();
      });
      particles.forEach((a, i) => particles.slice(i + 1).forEach(b => {
        const dx = a.x - b.x, dy = a.y - b.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(139,92,246,${0.15 * (1 - d / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }));
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, []);
  return <canvas ref={canvasRef} className="particle-canvas" />;
}

function Toast({ message, type, onClose }) {
  useEffect(() => {
    if (message) { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }
  }, [message, onClose]);
  if (!message) return null;
  return (
    <div className={`toast toast-${type}`}>
      <span className="toast-icon">{type === 'success' ? '✦' : '✕'}</span>
      {message}
    </div>
  );
}

function NoteCard({ note, onEdit, onDelete, onPin, searchTerm }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);
  const cat = getCat(note.category);

  const handleMouseMove = (e) => {
    const rect = cardRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const x = ((e.clientY - cy) / (rect.height / 2)) * 8;
    const y = -((e.clientX - cx) / (rect.width / 2)) * 8;
    setTilt({ x, y });
  };

  const highlight = (text) => {
    if (!searchTerm) return text;
    const idx = text.toLowerCase().indexOf(searchTerm.toLowerCase());
    if (idx === -1) return text;
    return <>{text.slice(0, idx)}<mark className="highlight">{text.slice(idx, idx + searchTerm.length)}</mark>{text.slice(idx + searchTerm.length)}</>;
  };

  const formatDate = (date) => {
    const d = new Date(date), now = new Date();
    const diff = Math.floor((now - d) / 86400000);
    if (diff === 0) return `Today · ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    if (diff === 1) return `Yesterday · ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div
      ref={cardRef}
      className={`note-card ${note.pinned ? 'pinned' : ''} ${isHovered ? 'hovered' : ''}`}
      style={{ '--card-color': cat.color, transform: isHovered ? `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(10px)` : 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)' }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      {note.pinned && <div className="pin-badge">📌 Pinned</div>}
      <div className="card-glow" />
      <div className="card-top-bar" style={{ background: cat.color }} />
      <div className="card-body">
        <div className="card-category">
          <span className="cat-emoji" style={{ color: cat.color }}>{cat.emoji}</span>
          <span className="cat-label" style={{ color: cat.color }}>{cat.label}</span>
        </div>
        <h3 className="card-title">{highlight(note.title)}</h3>
        <p className="card-content">{highlight(note.content)}</p>
        <div className="card-footer">
          <span className="card-date">{formatDate(note.createdAt)}</span>
          <div className="card-actions">
            <button className="action-btn pin-btn" onClick={() => onPin(note._id, !note.pinned)} title={note.pinned ? 'Unpin' : 'Pin'}>
              {note.pinned ? '◈' : '◇'}
            </button>
            <button className="action-btn edit-btn" onClick={() => onEdit(note)} title="Edit">✎</button>
            <button className="action-btn del-btn" onClick={() => onDelete(note._id, note.title)} title="Delete">✕</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NoteForm({ editingNote, onSave, onCancel, saving }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('personal');

  useEffect(() => {
    if (editingNote) {
      setTitle(editingNote.title);
      setContent(editingNote.content);
      setCategory(editingNote.category || 'personal');
    } else {
      setTitle(''); setContent(''); setCategory('personal');
    }
  }, [editingNote]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onSave({ title: title.trim(), content: content.trim(), category });
  };

  return (
    <div className={`note-form-panel ${editingNote ? 'editing' : ''}`}>
      <div className="form-header">
        <div className="form-header-icon">{editingNote ? '✎' : '✦'}</div>
        <div>
          <h2 className="form-title">{editingNote ? 'Edit Note' : 'New Note'}</h2>
          <p className="form-subtitle">{editingNote ? 'Refine your thought' : 'Capture your idea'}</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="note-form-inner">
        <div className="field-group">
          <label className="field-label">Title</label>
          <input
            className="field-input"
            type="text"
            placeholder="Give it a great title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
            disabled={saving}
            required
          />
        </div>
        <div className="field-group">
          <label className="field-label">Category</label>
          <div className="cat-picker">
            {CATEGORIES.map(c => (
              <button
                key={c.value}
                type="button"
                className={`cat-pick-btn ${category === c.value ? 'active' : ''}`}
                style={{ '--c': c.color }}
                onClick={() => setCategory(c.value)}
              >
                <span className="cpb-emoji">{c.emoji}</span>
                <span className="cpb-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">Content</label>
          <textarea
            className="field-textarea"
            placeholder="Write your thoughts here..."
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={5}
            disabled={saving}
            required
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-save" disabled={saving}>
            {saving ? <span className="saving-dots"><span/><span/><span/></span> : (editingNote ? 'Update Note' : 'Save Note')}
          </button>
          {editingNote && (
            <button type="button" className="btn-cancel-form" onClick={onCancel}>Cancel</button>
          )}
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [toast, setToast] = useState({ message: '', type: '' });
  const [stats, setStats] = useState({ total: 0, pinned: 0 });
  const [showExport, setShowExport] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const exportRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => setToast({ message, type }), []);
  const clearToast = useCallback(() => setToast({ message: '', type: '' }), []);

  const fetchNotes = useCallback(async () => {
    try {
      const data = await getNotes();
      if (data.success) setNotes(data.data);
    } catch { showToast('Failed to load notes. Is backend running?', 'error'); }
    finally { setLoading(false); }
  }, [showToast]);

  const fetchStats = useCallback(async () => {
    try {
      const data = await getStats();
      if (data.success) setStats(data.data);
    } catch {}
  }, []);

  useEffect(() => { fetchNotes(); fetchStats(); }, [fetchNotes, fetchStats]);

  useEffect(() => {
    const handler = (e) => { if (showExport && !exportRef.current?.contains(e.target)) setShowExport(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showExport]);

  const handleSave = async (noteData) => {
    setSaving(true);
    try {
      if (editingNote) {
        const data = await updateNote(editingNote._id, noteData);
        if (data.success) {
          setNotes(prev => prev.map(n => n._id === editingNote._id ? data.data : n));
          showToast('Note updated!');
          setEditingNote(null);
        } else showToast(data.error, 'error');
      } else {
        const data = await createNote(noteData);
        if (data.success) {
          setNotes(prev => [data.data, ...prev]);
          showToast('Note created!');
        } else showToast(data.error, 'error');
      }
      await fetchStats();
    } catch { showToast('Failed to save note', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      const data = await deleteNote(id);
      if (data.success) {
        setNotes(prev => prev.filter(n => n._id !== id));
        if (editingNote?._id === id) setEditingNote(null);
        showToast('Note deleted');
        await fetchStats();
      }
    } catch { showToast('Failed to delete', 'error'); }
  };

  const handlePin = async (id, pinned) => {
    try {
      const data = await togglePin(id, pinned);
      if (data.success) {
        setNotes(prev => prev.map(n => n._id === id ? data.data : n).sort((a, b) => b.pinned - a.pinned || new Date(b.createdAt) - new Date(a.createdAt)));
        showToast(pinned ? 'Note pinned!' : 'Note unpinned');
        await fetchStats();
      }
    } catch { showToast('Failed to update pin', 'error'); }
  };

  const filteredNotes = notes
    .filter(n => selectedCategory === 'all' || n.category === selectedCategory)
    .filter(n => !searchTerm || n.title.toLowerCase().includes(searchTerm.toLowerCase()) || n.content.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === 'alpha') return a.title.localeCompare(b.title);
      if (sortBy === 'pinned') return b.pinned - a.pinned;
      return 0;
    });

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify({ exportDate: new Date().toISOString(), notes: filteredNotes }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `notecraft-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url); showToast(`Exported ${filteredNotes.length} notes`); setShowExport(false);
  };

  const exportTXT = () => {
    const text = filteredNotes.map((n, i) => `[${i + 1}] ${n.title}\nCategory: ${n.category}\nDate: ${new Date(n.createdAt).toLocaleString()}\n\n${n.content}\n\n${'─'.repeat(40)}`).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `notecraft-${Date.now()}.txt`; a.click();
    URL.revokeObjectURL(url); showToast(`Exported ${filteredNotes.length} notes`); setShowExport(false);
  };

  const exportCSV = () => {
    const rows = [['Title', 'Category', 'Content', 'Pinned', 'Created'], ...filteredNotes.map(n => [
      `"${n.title.replace(/"/g, '""')}"`, `"${n.category}"`, `"${n.content.replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      n.pinned, new Date(n.createdAt).toLocaleString()
    ])];
    const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `notecraft-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url); showToast(`Exported ${filteredNotes.length} notes`); setShowExport(false);
  };

  const catCount = (v) => v === 'all' ? notes.length : notes.filter(n => n.category === v).length;

  return (
    <div className="app">
      <ParticleCanvas />
      <Toast message={toast.message} type={toast.type} onClose={clearToast} />

      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <div className="nav-inner">
          <div className="brand">
            <div className="brand-icon">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="2" width="18" height="24" rx="3" fill="url(#ng)" />
                <rect x="8" y="8" width="10" height="1.5" rx="0.75" fill="white" fillOpacity="0.8"/>
                <rect x="8" y="12" width="10" height="1.5" rx="0.75" fill="white" fillOpacity="0.6"/>
                <rect x="8" y="16" width="6" height="1.5" rx="0.75" fill="white" fillOpacity="0.4"/>
                <circle cx="23" cy="23" r="7" fill="url(#ng2)"/>
                <path d="M23 19v4l3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <defs>
                  <linearGradient id="ng" x1="4" y1="2" x2="22" y2="26" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#818cf8"/><stop offset="1" stopColor="#6366f1"/>
                  </linearGradient>
                  <linearGradient id="ng2" x1="16" y1="16" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a78bfa"/><stop offset="1" stopColor="#7c3aed"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <h1 className="brand-name">NoteCraft</h1>
              <p className="brand-tagline">Your intelligent notes</p>
            </div>
          </div>

          <div className="nav-stats">
            <div className="stat-pill">
              <span className="stat-num">{notes.length}</span>
              <span className="stat-label">Notes</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num">{notes.filter(n => n.pinned).length}</span>
              <span className="stat-label">Pinned</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num">{CATEGORIES.filter(c => notes.some(n => n.category === c.value)).length}</span>
              <span className="stat-label">Categories</span>
            </div>
          </div>

          <div className="nav-actions">
            <div className="export-wrap" ref={exportRef}>
              <button className="nav-btn export-toggle" onClick={() => setShowExport(p => !p)}>
                <span>↓</span> Export
              </button>
              {showExport && (
                <div className="export-menu">
                  <button onClick={exportJSON}><span>{ }</span> JSON</button>
                  <button onClick={exportTXT}><span>T</span> Text (.txt)</button>
                  <button onClick={exportCSV}><span>⊞</span> CSV / Excel</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ── MAIN ── */}
      <main className="main-layout">

        {/* SIDEBAR - Form + Category Filter */}
        <aside className="sidebar">
          <NoteForm editingNote={editingNote} onSave={handleSave} onCancel={() => setEditingNote(null)} saving={saving} />

          <div className="category-filter-panel">
            <h3 className="panel-label">Categories</h3>
            <button
              className={`cat-filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              <span className="cf-emoji" style={{ color: '#94a3b8' }}>◈</span>
              <span className="cf-label">All Notes</span>
              <span className="cf-count">{catCount('all')}</span>
            </button>
            {CATEGORIES.map(c => (
              <button
                key={c.value}
                className={`cat-filter-btn ${selectedCategory === c.value ? 'active' : ''}`}
                style={{ '--cat-c': c.color }}
                onClick={() => setSelectedCategory(c.value)}
              >
                <span className="cf-emoji" style={{ color: c.color }}>{c.emoji}</span>
                <span className="cf-label">{c.label}</span>
                <span className="cf-count">{catCount(c.value)}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* CONTENT */}
        <section className="content-area">
          {/* Toolbar */}
          <div className="content-toolbar">
            <div className="search-box">
              <span className="search-ico">⌕</span>
              <input
                className="search-input"
                placeholder="Search notes..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              {searchTerm && <button className="search-clear" onClick={() => setSearchTerm('')}>✕</button>}
            </div>
            <div className="toolbar-right">
              <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="alpha">A → Z</option>
                <option value="pinned">Pinned first</option>
              </select>
              <div className="view-toggle">
                <button className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>⊞</button>
                <button className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>☰</button>
              </div>
            </div>
          </div>

          {/* Count */}
          {!loading && (
            <div className="results-meta">
              {searchTerm || selectedCategory !== 'all'
                ? <><span className="rm-count">{filteredNotes.length}</span> results{searchTerm && <> for "<em>{searchTerm}</em>"</>}</>
                : <><span className="rm-count">{filteredNotes.length}</span> notes</>
              }
            </div>
          )}

          {/* Notes */}
          {loading ? (
            <div className="loading-screen">
              <div className="loader-ring"><div/><div/><div/><div/></div>
              <p>Loading your notes...</p>
            </div>
          ) : filteredNotes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">◈</div>
              <h3>{searchTerm ? 'No results found' : 'No notes yet'}</h3>
              <p>{searchTerm ? `Try a different search term.` : 'Create your first note using the form.'}</p>
            </div>
          ) : (
            <div className={`notes-grid ${viewMode === 'list' ? 'list-mode' : ''}`}>
              {filteredNotes.map(note => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={n => { setEditingNote(n); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  onDelete={handleDelete}
                  onPin={handlePin}
                  searchTerm={searchTerm}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
