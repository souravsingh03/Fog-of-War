import React, { useState, useEffect } from 'react';
import type { AuthUser, KnowledgeMap, ConfidenceLevel } from '../../types/index';
import { api } from '../../services/api';
import KnowledgeGraph from '../shared/KnowledgeGraph';

interface Props { user: AuthUser | null; onLogout: () => void; }

export default function StudentPortal({ user }: Props) {
  const [maps, setMaps] = useState<KnowledgeMap[]>([]);
  const [selectedMap, setSelectedMap] = useState<KnowledgeMap | null>(null);
  const [ratings, setRatings] = useState<Record<number, string>>({});
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getActiveMaps().then(setMaps).catch(() => setError('Could not load maps.'));
  }, []);

  const selectMap = (m: KnowledgeMap) => {
    setSelectedMap(m);
    setRatings({});
    setActiveNodeId(null);
    setSubmitted(false);
    setPanelOpen(false);
  };

  const handleNodeClick = (id: number) => {
    setActiveNodeId(id);
    setPanelOpen(true);
  };

  const submitRating = (confidence: ConfidenceLevel) => {
    if (!activeNodeId || !selectedMap) return;
    setRatings(prev => ({ ...prev, [activeNodeId]: confidence }));
    setPanelOpen(false);
    setActiveNodeId(null);
  };

  const handleSubmit = async () => {
    if (!selectedMap) return;
    setSubmitting(true);
    try {
      const sessionId = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`;
      await api.submit({
        mapId: selectedMap.id,
        sessionId,
        ratings: Object.entries(ratings).map(([nodeId, confidence]) => ({
          nodeId: Number(nodeId), confidence,
        })),
      }, user?.token);
      setSubmitted(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const ratedCount = Object.keys(ratings).length;
  const totalNodes = selectedMap?.nodes?.length || 0;
  const allRated = totalNodes > 0 && ratedCount >= totalNodes;
  const activeNodeLabel = selectedMap?.nodes?.find(n => n.id === activeNodeId);
  const label = activeNodeLabel
    ? activeNodeLabel.label + (activeNodeLabel.subLabel ? ' ' + activeNodeLabel.subLabel : '')
    : '';

  if (!selectedMap) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: 100, background: 'var(--bg-cream)' }}>
        <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 5%' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--navy)', letterSpacing: 2, display: 'block', marginBottom: 16 }}>STUDENT PORTAL</span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 42, color: 'var(--navy)', marginBottom: 12 }}>Select your class map.</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>Choose the map your teacher has shared for today's session.</p>
          </div>
          {error && <p style={{ color: 'var(--alert-red)', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: 13, marginBottom: 24 }}>{error}</p>}
          {maps.length === 0 && !error && (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)', fontFamily: 'var(--font-serif)', fontSize: 20 }}>
              No active maps right now. Ask your teacher to activate one.
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 24 }}>
            {maps.map(m => (
              <div key={m.id} onClick={() => selectMap(m)}
                style={{ background: 'white', padding: 32, borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid var(--border)', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-4px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = '')}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--navy)', letterSpacing: 1, marginBottom: 8 }}>{m.subject} · {m.grade}</div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: 'var(--dark-navy)', marginBottom: 8 }}>{m.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{m.description}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{m.teacherName}</span>
                  <span style={{ fontSize: 12, color: 'var(--conf-green)', fontFamily: 'var(--font-mono)' }}>{m.nodes?.length || 0} concepts</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-cream)', paddingTop: 80 }}>
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '12px 5%', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--navy)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{selectedMap.grade} · {selectedMap.subject} · {selectedMap.title}</span>
        <button onClick={() => setSelectedMap(null)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 20, padding: '4px 16px', cursor: 'pointer', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>← Back</button>
      </div>

      {submitted ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', textAlign: 'center', padding: '0 5%' }}>
          <svg width="80" height="80" viewBox="0 0 50 50" style={{ marginBottom: 24 }}>
            <circle cx="25" cy="25" r="23" fill="none" stroke="var(--navy)" strokeWidth="2" />
            <path d="M14 27l7 7 16-16" fill="none" stroke="var(--navy)" strokeWidth="3" strokeLinecap="round"
              style={{ strokeDasharray: 60, strokeDashoffset: 0, animation: 'drawCheck 0.6s ease forwards' }} />
          </svg>
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: 'var(--navy)', marginBottom: 12 }}>Your map has been added to the class.</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>Thank you for being honest.</p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#94a3b8', marginBottom: 32 }}>Your teacher sees the class average — not your individual map.</p>
          <button onClick={() => { setSelectedMap(null); setSubmitted(false); }} style={{ padding: '14px 32px', borderRadius: 50, background: 'var(--navy)', color: 'white', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14 }}>Map another class →</button>
          <style>{`@keyframes drawCheck{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}`}</style>
        </div>
      ) : (
        <>
          <div style={{ textAlign: 'center', padding: '40px 5% 0', maxWidth: 600, margin: '0 auto' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: 'var(--navy)', marginBottom: 12 }}>How well do you understand each concept?</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 24 }}>Be honest. No one sees your name. This helps your teacher help you.</p>
            <div style={{ marginBottom: 8, fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--navy)' }}>{ratedCount} of {totalNodes} concepts rated</div>
            <div style={{ width: '100%', maxWidth: 400, margin: '0 auto 8px', height: 4, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${totalNodes > 0 ? (ratedCount / totalNodes) * 100 : 0}%`, background: 'var(--navy)', transition: 'width 0.4s ease', borderRadius: 2 }} />
            </div>
          </div>

          <div style={{ maxWidth: 900, margin: '32px auto', padding: '0 5%' }}>
            <KnowledgeGraph nodes={selectedMap.nodes} mode="student" ratings={ratings} onNodeClick={handleNodeClick} activeNodeId={activeNodeId} />
          </div>

          {allRated && !panelOpen && (
            <div style={{ textAlign: 'center', padding: '0 0 80px' }}>
              <button onClick={handleSubmit} disabled={submitting}
                style={{ padding: '18px 48px', borderRadius: 50, background: 'var(--navy)', color: 'white', border: 'none', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: 16, fontWeight: 500, fontFamily: 'var(--font-sans)', opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Submitting...' : 'Submit my map →'}
              </button>
            </div>
          )}

          {/* Slide-up confidence panel */}
          <div style={{ position: 'fixed', bottom: panelOpen ? 0 : '-100%', left: '50%', transform: 'translateX(-50%)', width: '90%', maxWidth: 560, background: 'white', borderRadius: '24px 24px 0 0', boxShadow: '0 -10px 40px rgba(0,0,0,0.1)', padding: '32px 40px', zIndex: 50, transition: 'bottom 0.3s cubic-bezier(0.16,1,0.3,1)', border: '1px solid var(--border)', borderBottom: 'none' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: 'var(--navy)', marginBottom: 24, textAlign: 'center' }}>{label}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
              {([
                { c: 'GREEN' as ConfidenceLevel, bg: '#10b981', icon: '✓', t: "I've got this" },
                { c: 'AMBER' as ConfidenceLevel, bg: '#f59e0b', icon: '~', t: 'Getting there' },
                { c: 'FOG' as ConfidenceLevel, bg: '#94a3b8', icon: '☁', t: 'Still foggy' },
              ]).map(btn => (
                <button key={btn.c} onClick={() => submitRating(btn.c)}
                  style={{ padding: '16px 12px', borderRadius: 12, border: 'none', background: btn.bg, color: 'white', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 600, fontFamily: 'var(--font-sans)', transition: 'transform 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.03)')}
                  onMouseLeave={e => (e.currentTarget.style.transform = '')}>
                  <span style={{ fontSize: 20 }}>{btn.icon}</span>
                  {btn.t}
                </button>
              ))}
            </div>
            <button onClick={() => { setPanelOpen(false); setActiveNodeId(null); }} style={{ width: '100%', marginTop: 16, padding: '12px', border: 'none', background: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-sans)' }}>Cancel</button>
          </div>
        </>
      )}
    </div>
  );
}
