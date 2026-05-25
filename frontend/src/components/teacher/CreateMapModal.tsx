import React, { useState } from 'react';
import { api } from '../../services/api';

interface NodeDraft { label: string; subLabel: string; parentIndex: number | null; posX: number; posY: number; }
interface Props { token: string; onClose: () => void; onCreated: () => void; }

const PRESETS: Record<string, NodeDraft[]> = {
  blank: [],
  photosynthesis: [
    {label:'Photosynthesis',subLabel:'',parentIndex:null,posX:400,posY:50},
    {label:'Light Reactions',subLabel:'',parentIndex:0,posX:220,posY:180},
    {label:'Dark Reactions',subLabel:'(Calvin Cycle)',parentIndex:0,posX:580,posY:180},
    {label:'Chlorophyll &',subLabel:'Light Absorption',parentIndex:1,posX:120,posY:330},
    {label:'ATP & NADPH',subLabel:'Production',parentIndex:1,posX:320,posY:330},
    {label:'Carbon Fixation',subLabel:'',parentIndex:2,posX:480,posY:330},
    {label:'Glucose Synthesis',subLabel:'',parentIndex:2,posX:680,posY:330},
  ],
  algebra: [
    {label:'Algebra',subLabel:'Fundamentals',parentIndex:null,posX:400,posY:50},
    {label:'Variables &',subLabel:'Expressions',parentIndex:0,posX:200,posY:180},
    {label:'Equations &',subLabel:'Inequalities',parentIndex:0,posX:600,posY:180},
    {label:'Linear',subLabel:'Equations',parentIndex:1,posX:120,posY:330},
    {label:'Polynomials',subLabel:'',parentIndex:1,posX:300,posY:330},
    {label:'Systems of',subLabel:'Equations',parentIndex:2,posX:500,posY:330},
    {label:'Quadratic',subLabel:'Equations',parentIndex:2,posX:700,posY:330},
  ],
};

export default function CreateMapModal({ token, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [grade, setGrade] = useState('');
  const [description, setDescription] = useState('');
  const [nodes, setNodes] = useState<NodeDraft[]>([]);
  const [preset, setPreset] = useState('blank');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const applyPreset = (p: string) => {
    setPreset(p);
    setNodes(PRESETS[p] ? [...PRESETS[p]] : []);
  };

  const addNode = () => setNodes(n => [...n, {label:'New Concept',subLabel:'',parentIndex:null,posX:400,posY:50+n.length*120}]);
  const removeNode = (i: number) => setNodes(n => n.filter((_,idx)=>idx!==i));
  const updateNode = (i: number, field: keyof NodeDraft, val: string | number | null) =>
    setNodes(n => n.map((node,idx) => idx===i ? {...node,[field]:val} : node));

  const save = async () => {
    if (!title.trim() || nodes.length === 0) { setError('Title and at least one concept required.'); return; }
    setSaving(true);
    setError('');
    try {
      const nodePayload = nodes.map((n,i) => ({
        label: n.label, subLabel: n.subLabel || '',
        parentId: n.parentIndex !== null ? null : null, // resolved below
        posX: n.posX, posY: n.posY, displayOrder: i,
      }));
      // First save without parentId to get IDs, then a second pass isn't possible via this API
      // So we encode parentIndex as a temporary parentId (backend will use it as ordering hint)
      await api.createMap({
        title, subject, grade, description, active: true,
        nodes: nodes.map((n,i) => ({
          label: n.label, subLabel: n.subLabel || '',
          parentId: n.parentIndex !== null ? -(n.parentIndex + 1) : null,
          posX: n.posX, posY: n.posY, displayOrder: i,
        }))
      }, token);
      onCreated();
    } catch(e:any) { setError(e.message); setSaving(false); }
  };

  const overlay: React.CSSProperties = {position:'fixed',inset:0,background:'rgba(15,23,42,0.6)',zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:20};
  const box: React.CSSProperties = {background:'white',borderRadius:24,width:'100%',maxWidth:720,maxHeight:'90vh',overflowY:'auto',padding:48,position:'relative'};

  return (
    <div style={overlay} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={box}>
        <button onClick={onClose} style={{position:'absolute',top:20,right:20,background:'none',border:'none',fontSize:24,cursor:'pointer',color:'var(--text-secondary)'}}>×</button>
        <h2 style={{fontFamily:'var(--font-serif)',fontSize:32,color:'var(--navy)',marginBottom:8}}>Create a new map</h2>
        <p style={{color:'var(--text-secondary)',marginBottom:32,fontSize:15}}>Define the concepts you want students to map their confidence on.</p>

        {/* Presets */}
        <div style={{marginBottom:24}}>
          <label style={lbl}>Start from a preset</label>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            {Object.keys(PRESETS).map(p => (
              <button key={p} onClick={()=>applyPreset(p)}
                style={{padding:'8px 20px',borderRadius:20,border:'1px solid var(--border)',cursor:'pointer',fontSize:13,fontFamily:'var(--font-sans)',background:preset===p?'var(--navy)':'white',color:preset===p?'white':'var(--text-primary)',transition:'all 0.15s'}}>
                {p === 'blank' ? 'Blank' : p === 'photosynthesis' ? 'Photosynthesis (Bio)' : 'Algebra (Math)'}
              </button>
            ))}
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
          <div><label style={lbl}>Map Title *</label><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Unit 3: Photosynthesis" style={inp}/></div>
          <div><label style={lbl}>Subject</label><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Biology" style={inp}/></div>
          <div><label style={lbl}>Grade / Class</label><input value={grade} onChange={e=>setGrade(e.target.value)} placeholder="Grade 10" style={inp}/></div>
          <div><label style={lbl}>Description</label><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Brief description…" style={inp}/></div>
        </div>

        {/* Nodes */}
        <div style={{marginBottom:24}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
            <label style={{...lbl,marginBottom:0}}>Concepts ({nodes.length})</label>
            <button onClick={addNode} style={{padding:'6px 16px',borderRadius:20,background:'var(--violet)',color:'white',border:'none',cursor:'pointer',fontSize:13,fontFamily:'var(--font-sans)'}}>+ Add Concept</button>
          </div>
          {nodes.length === 0 && <p style={{color:'var(--text-secondary)',fontSize:14,textAlign:'center',padding:24,background:'var(--bg-cream)',borderRadius:12}}>No concepts yet. Add one or pick a preset above.</p>}
          {nodes.map((n,i)=>(
            <div key={i} style={{background:'var(--bg-cream)',borderRadius:12,padding:16,marginBottom:8,display:'grid',gridTemplateColumns:'2fr 1.5fr 1fr auto',gap:8,alignItems:'center'}}>
              <input value={n.label} onChange={e=>updateNode(i,'label',e.target.value)} placeholder="Concept label" style={{...inp,marginBottom:0,padding:'8px 12px'}}/>
              <input value={n.subLabel} onChange={e=>updateNode(i,'subLabel',e.target.value)} placeholder="Sub-label (optional)" style={{...inp,marginBottom:0,padding:'8px 12px'}}/>
              <select value={n.parentIndex===null?'':(String(n.parentIndex))}
                onChange={e=>updateNode(i,'parentIndex',e.target.value===''?null:Number(e.target.value))}
                style={{...inp,marginBottom:0,padding:'8px 12px'}}>
                <option value="">No parent (root)</option>
                {nodes.map((_,j)=>j!==i&&<option key={j} value={j}>{nodes[j].label} (#{j+1})</option>)}
              </select>
              <button onClick={()=>removeNode(i)} style={{padding:'8px 12px',borderRadius:8,border:'none',background:'#fee2e2',color:'#dc2626',cursor:'pointer',fontSize:13}}>×</button>
            </div>
          ))}
        </div>

        {error && <p style={{color:'var(--alert-red)',fontFamily:'var(--font-mono)',fontSize:13,marginBottom:16}}>{error}</p>}
        <div style={{display:'flex',gap:12,justifyContent:'flex-end'}}>
          <button onClick={onClose} style={{padding:'12px 28px',borderRadius:50,border:'1px solid var(--border)',background:'white',cursor:'pointer',fontFamily:'var(--font-sans)',fontSize:14}}>Cancel</button>
          <button onClick={save} disabled={saving} style={{padding:'12px 28px',borderRadius:50,background:'var(--navy)',color:'white',border:'none',cursor:saving?'not-allowed':'pointer',fontFamily:'var(--font-sans)',fontSize:14,fontWeight:500,opacity:saving?0.7:1}}>
            {saving ? 'Saving…' : 'Create Map →'}
          </button>
        </div>
      </div>
    </div>
  );
}
const lbl: React.CSSProperties = {display:'block',fontSize:12,fontFamily:'var(--font-mono)',color:'var(--navy)',letterSpacing:1,marginBottom:6,textTransform:'uppercase'};
const inp: React.CSSProperties = {width:'100%',padding:'12px 14px',borderRadius:10,border:'1px solid var(--border)',fontSize:14,fontFamily:'var(--font-sans)',marginBottom:16,outline:'none',background:'white',color:'var(--text-primary)'};