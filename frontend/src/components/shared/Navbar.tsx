import React, { useEffect, useState } from 'react';
import type { AppView } from '../../App';
import type { AuthUser } from '../../types/index';

interface Props { view: AppView; setView: (v: AppView) => void; user: AuthUser | null; onLogout: () => void; }
const B = (bg:string,color:string): React.CSSProperties => ({padding:'10px 24px',borderRadius:50,fontSize:14,fontWeight:500,background:bg,color,border:'none',cursor:'pointer',fontFamily:'var(--font-sans)'});

export default function Navbar({ view, setView, user, onLogout }: Props) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', h);
    return () => window.removeEventListener('scroll', h);
  }, []);
  return (
    <nav style={{position:'fixed',top:32,width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',padding:'20px 5%',zIndex:99,transition:'all 0.3s',background:scrolled?'rgba(255,255,255,0.95)':'transparent',boxShadow:scrolled?'0 4px 20px rgba(0,0,0,0.05)':'none'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,cursor:'pointer'}} onClick={()=>setView('landing')}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--navy)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.5 19C19.985 19 22 16.985 22 14.5C22 12.13 20.17 10.18 17.86 10.02C17.3 6.64 14.33 4 10.8 4C7.03 4 3.98 6.96 3.82 10.68C1.65 11.45 0 13.53 0 16C0 18.76 2.24 21 5 21H17.5Z" opacity="0.6"/>
        </svg>
        <span style={{fontFamily:'var(--font-sans)',fontVariant:'small-caps',fontWeight:600,letterSpacing:1,color:'var(--navy)',fontSize:15}}>Fog of War</span>
      </div>
      <div style={{display:'flex',gap:12,alignItems:'center'}}>
        {user ? (
          <>
            <span style={{fontSize:13,color:'var(--text-secondary)',fontFamily:'var(--font-mono)'}}>{user.name} · {user.role}</span>
            <button onClick={()=>setView(user.role==='TEACHER'?'teacher':'student')} style={B('#1e3a5f','white')}>Dashboard</button>
            <button onClick={onLogout} style={{...B('transparent','var(--navy)'),border:'1px solid var(--navy)'}}>Log out</button>
          </>
        ) : (
          <>
            <button onClick={()=>setView('login-student')} style={{...B('transparent','#7c3aed'),border:'1px solid #7c3aed'}}>I'm a Student</button>
            <button onClick={()=>setView('login-teacher')} style={B('#1e3a5f','white')}>I'm a Teacher</button>
          </>
        )}
      </div>
    </nav>
  );
}