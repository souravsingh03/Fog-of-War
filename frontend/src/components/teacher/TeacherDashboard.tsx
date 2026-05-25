import React, { useState, useEffect } from 'react';
import type { AuthUser, KnowledgeMap, AnalysisResponse } from '../../types/index';
import { api } from '../../services/api';
import KnowledgeGraph from '../shared/KnowledgeGraph';
import AnalysisCharts from './AnalysisCharts';
import CreateMapModal from './CreateMapModal';

interface Props { user: AuthUser; onLogout: () => void; }
type Tab = 'maps' | 'analysis';

export default function TeacherDashboard({ user, onLogout }: Props) {
  const [maps, setMaps] = useState<KnowledgeMap[]>([]);
  const [selectedMap, setSelectedMap] = useState<KnowledgeMap | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [tab, setTab] = useState<Tab>('maps');
  const [showCreate, setShowCreate] = useState(false);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [error, setError] = useState('');

  const loadMaps = () =>
    api.getMaps(user.token).then(setMaps).catch(() => setError('Could not load maps.'));

  useEffect(() => { loadMaps(); }, []);

  const openAnalysis = async (map: KnowledgeMap) => {
    setSelectedMap(map); setTab('analysis');
    setLoadingAnalysis(true); setAnalysis(null);
    try { setAnalysis(await api.getAnalysis(map.id, user.token)); }
    catch (e: any) { setError(e.message); }
    finally { setLoadingAnalysis(false); }
  };

  const handleDownloadPdf = async (mapId: number) => {
    try { await api.downloadPdf(mapId, user.token); }
    catch (e: any) { setError('PDF download failed: ' + e.message); }
  };

  const deleteMap = async (id: number) => {
    if (!confirm('Delete this map and all its submissions?')) return;
    try {
      await api.deleteMap(id, user.token);
      loadMaps();
      if (selectedMap?.id === id) { setSelectedMap(null); setTab('maps'); }
    } catch (e: any) { setError(e.message); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-cream)', paddingTop: 80 }}>
      <div style={{ background: 'var(--bg-cream)', borderBottom: '1px solid var(--border)', padding: '12px 5%', fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--navy)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{user.name}'s Dashboard · Teacher</span>
        <span style={{ opacity: 0.6 }}>{maps.length} maps created</span>
      </div>

      <div style={{ padding: '40px 5%', maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 42, color: 'var(--navy)', marginBottom: 8 }}>Your knowledge maps.</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>Create maps, collect student responses, download PDF reports.</p>
          </div>
          <button onClick={() => setShowCreate(true)} style={{ padding: '14px 32px', borderRadius: 50, background: 'var(--violet)', color: 'white', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: 'var(--font-sans)' }}>
            + Create New Map
          </button>
        </div>

        {error && <p style={{ color: 'var(--alert-red)', fontFamily: 'var(--font-mono)', fontSize: 13, marginBottom: 24 }}>{error}</p>}

        {selectedMap && (
          <div style={{ display: 'flex', gap: 4, marginBottom: 32, background: 'white', borderRadius: 14, padding: 4, width: 'fit-content', border: '1px solid var(--border)' }}>
            {(['maps', 'analysis'] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)} style={{ padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500, background: tab === t ? 'var(--navy)' : 'transparent', color: tab === t ? 'white' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                {t === 'maps' ? 'My Maps' : `Analysis: ${selectedMap.title}`}
              </button>
            ))}
          </div>
        )}

        {tab === 'maps' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 24 }}>
            {maps.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 80, color: 'var(--text-secondary)' }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 24, marginBottom: 12 }}>No maps yet.</div>
                <p style={{ fontSize: 15 }}>Create your first map to get started.</p>
              </div>
            )}
            {maps.map(m => (
              <div key={m.id} style={{ background: 'white', padding: 32, borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid var(--border)', transition: 'all 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-3px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = '')}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--navy)', letterSpacing: 1, marginBottom: 8 }}>{m.subject} · {m.grade}</div>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: 'var(--dark-navy)', marginBottom: 8 }}>{m.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20, minHeight: 40 }}>{m.description}</p>
                <div style={{ display: 'flex', gap: 16, marginBottom: 20, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
                  <span style={{ color: 'var(--conf-green)' }}>{m.nodes?.length || 0} concepts</span>
                  <span style={{ color: 'var(--navy)' }}>{m.submissionCount} submissions</span>
                  <span style={{ color: m.active ? 'var(--conf-green)' : 'var(--conf-fog)' }}>{m.active ? 'Active' : 'Inactive'}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button onClick={() => openAnalysis(m)} style={btnSm('var(--navy)', 'white')}>View Analysis</button>
                  <button onClick={() => handleDownloadPdf(m.id)} style={btnSm('var(--conf-green)', 'white')}>↓ PDF Report</button>
                  <button onClick={() => deleteMap(m.id)} style={{ ...btnSm('transparent', 'var(--alert-red)'), border: '1px solid var(--alert-red)' }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'analysis' && selectedMap && (
          <div>
            {loadingAnalysis && (
              <div style={{ textAlign: 'center', padding: 80, fontFamily: 'var(--font-serif)', fontSize: 24, color: 'var(--text-secondary)' }}>Reading the fog…</div>
            )}
            {analysis && !loadingAnalysis && (
              <>
                {/* Snapshot */}
                <div style={{ background: 'var(--dark-navy)', borderRadius: 20, padding: '40px 48px', marginBottom: 40, display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 24 }}>
                  {[
                    { n: String(analysis.totalSubmissions), l: 'Students submitted', c: 'white' },
                    { n: String(analysis.summary.criticalGaps), l: 'Critical gaps', c: '#dc2626' },
                    { n: String(analysis.summary.shakyNodes), l: 'Concepts to revisit', c: '#f59e0b' },
                    { n: String(analysis.summary.readyNodes), l: 'Ready to advance', c: '#10b981' },
                  ].map((s, i) => (
                    <div key={i}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 42, display: 'block', lineHeight: 1, marginBottom: 8, color: s.c }}>{s.n}</span>
                      <span style={{ fontSize: 13, color: '#94a3b8' }}>{s.l}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 32 }}>
                  <button onClick={() => handleDownloadPdf(selectedMap.id)} style={{ padding: '14px 28px', borderRadius: 50, background: 'var(--navy)', color: 'white', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500 }}>
                    ↓ Download PDF Report
                  </button>
                </div>

                {/* Graph */}
                <div style={{ background: 'white', borderRadius: 20, padding: 32, marginBottom: 32, border: '1px solid var(--border)' }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 24, color: 'var(--navy)', marginBottom: 4 }}>Knowledge landscape</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>Brighter = more understood. Hover nodes for breakdown.</p>
                  <KnowledgeGraph nodes={selectedMap.nodes} mode="teacher" analysis={analysis.nodeAnalyses} />
                </div>

                {/* Charts */}
                <AnalysisCharts analysis={analysis} />

                {/* Alerts */}
                <div style={{ marginTop: 40 }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 32, color: 'var(--navy)', marginBottom: 8 }}>What to do tomorrow.</h3>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: 32, fontSize: 15 }}>Not just what's unclear — what to do about it.</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 24 }}>
                    {analysis.alerts.map((a, i) => {
                      const bc = a.type === 'critical' ? '#dc2626' : a.type === 'shaky' ? '#d97706' : '#10b981';
                      return (
                        <div key={i} style={{ background: 'white', padding: 32, borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid var(--border)', borderLeft: `4px solid ${bc}` }}>
                          <span style={{ display: 'inline-block', padding: '4px 10px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, marginBottom: 16, background: `${bc}20`, color: bc }}>{a.badge}</span>
                          <h4 style={{ fontFamily: 'var(--font-sans)', fontSize: 18, marginBottom: 8 }}>{a.concept}</h4>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{a.stats}</div>
                          <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 18, color: 'var(--navy)', marginBottom: 12, lineHeight: 1.4 }}>{a.recommendation}</div>
                          <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: a.meta ? 16 : 0 }}>{a.action}</div>
                          {a.meta && <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#94a3b8' }}>{a.meta}</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {showCreate && (
        <CreateMapModal token={user.token} onClose={() => setShowCreate(false)} onCreated={() => { loadMaps(); setShowCreate(false); }} />
      )}
    </div>
  );
}

const btnSm = (bg: string, color: string): React.CSSProperties => ({
  padding: '8px 16px', borderRadius: 20, border: 'none', background: bg, color,
  cursor: 'pointer', fontSize: 13, fontFamily: 'var(--font-sans)', fontWeight: 500,
});