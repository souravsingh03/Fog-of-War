import React, { useState } from 'react';
import type { AppView } from '../../App';
import type { AuthUser } from '../../types/index';
import { api } from '../../services/api';

interface Props { role: 'TEACHER'|'STUDENT'; onLogin: (u: AuthUser) => void; setView: (v: AppView) => void; }

export default function LoginPage({ role, onLogin, setView }: Props) {
  const [tab, setTab] = useState<'login'|'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = async () => {
    setError(''); setLoading(true);
    try {
      const data = tab === 'login'
        ? await api.login(username, password)
        : await api.register(username, password, name, role);
      if (!data.success) { setError(data.error || 'Failed'); return; }
      onLogin({ userId: data.userId, name: data.name, role: data.role, token: data.token, username });
    } catch(e:any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const isTeacher = role === 'TEACHER';
  const accent = isTeacher ? 'var(--navy)' : 'var(--violet)';

  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',paddingTop:80,background:'var(--bg-cream)'}}>
      <div style={{width:'100%',maxWidth:440,background:'white',borderRadius:24,padding:48,boxShadow:'0 20px 60px rgba(0,0,0,0.08)',border:'1px solid var(--border)'}}>
        <div style={{marginBottom:32,textAlign:'center'}}>
          <p style={{fontFamily:'var(--font-mono)',fontSize:11,color:accent,letterSpacing:2,marginBottom:8}}>
            {isTeacher ? 'TEACHER PORTAL' : 'STUDENT PORTAL'}
          </p>
          <h2 style={{fontFamily:'var(--font-serif)',fontSize:32,color:'var(--dark-navy)'}}>
            {tab === 'login' ? 'Welcome back.' : 'Join the class.'}
          </h2>
        </div>

        <div style={{display:'flex',marginBottom:24,background:'var(--bg-cream)',borderRadius:12,padding:4}}>
          {(['login','register'] as const).map(t => (
            <button key={t} onClick={()=>setTab(t)} style={{flex:1,padding:'10px',borderRadius:10,border:'none',cursor:'pointer',fontFamily:'var(--font-sans)',fontSize:14,fontWeight:500,background:tab===t?accent:'transparent',color:tab===t?'white':'var(--text-secondary)',transition:'all 0.2s'}}>
              {t === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          ))}
        </div>

        {tab === 'register' && (
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" style={inputStyle} />
        )}
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Username" style={inputStyle} />
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password"
          style={inputStyle} onKeyDown={e=>e.key==='Enter'&&handle()} />

        {error && <p style={{color:'var(--alert-red)',fontSize:13,marginBottom:16,fontFamily:'var(--font-mono)'}}>{error}</p>}

        <button onClick={handle} disabled={loading} style={{width:'100%',padding:'16px',borderRadius:50,border:'none',background:accent,color:'white',fontSize:15,fontWeight:500,cursor:loading?'not-allowed':'pointer',fontFamily:'var(--font-sans)',opacity:loading?0.7:1,marginBottom:16}}>
          {loading ? 'Please wait...' : tab === 'login' ? 'Log In →' : 'Create Account →'}
        </button>

        {!isTeacher && (
          <div style={{background:'var(--bg-cream)',borderRadius:12,padding:16,marginBottom:16,fontFamily:'var(--font-mono)',fontSize:11,color:'var(--text-secondary)'}}>
            <strong style={{display:'block',marginBottom:4}}>DEMO STUDENT</strong>
            Username: student1 · Password: demo123
          </div>
        )}
        {isTeacher && (
          <div style={{background:'var(--bg-cream)',borderRadius:12,padding:16,marginBottom:16,fontFamily:'var(--font-mono)',fontSize:11,color:'var(--text-secondary)'}}>
            <strong style={{display:'block',marginBottom:4}}>DEMO TEACHER</strong>
            Username: teacher1 · Password: demo123
          </div>
        )}

        <p style={{textAlign:'center',fontSize:13,color:'var(--text-secondary)'}}>
          <button onClick={()=>setView('landing')} style={{background:'none',border:'none',color:'var(--navy)',cursor:'pointer',fontSize:13,textDecoration:'underline'}}>← Back to home</button>
        </p>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width:'100%',padding:'14px 16px',borderRadius:12,border:'1px solid var(--border)',
  fontSize:14,fontFamily:'var(--font-sans)',marginBottom:12,outline:'none',background:'var(--bg-cream)',
  color:'var(--text-primary)',
};