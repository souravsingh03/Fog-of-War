import React, { useEffect, useRef } from 'react';
import type { AppView } from '../../App';

interface Props { setView: (v: AppView) => void; }

export default function LandingPage({ setView }: Props) {
  const heroRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('fow-visible'); });
    }, {threshold:0.1});
    document.querySelectorAll('.fow-reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{paddingTop:64}}>
      <style>{`
        .fow-reveal{opacity:0;transform:translateY(24px);transition:all 0.8s ease-out;}
        .fow-reveal.fow-visible{opacity:1;transform:translateY(0);}
        .fow-d1{transition-delay:0.1s} .fow-d2{transition-delay:0.2s} .fow-d3{transition-delay:0.3s}
        .fow-wm{position:absolute;font-family:var(--font-serif);font-size:20vw;font-weight:700;color:var(--navy);opacity:0.035;z-index:0;pointer-events:none;line-height:0.8;left:50%;transform:translateX(-50%);white-space:nowrap;user-select:none;}
        .split-col-l{flex:1;padding:80px 8%;background:#0f172a;color:white;}
        .split-col-r{flex:1;padding:80px 8%;background:var(--bg-cream);color:var(--text-primary);border-left:1px solid var(--border);}
        .a-card-fow{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);padding:40px 32px;border-radius:16px;}
        @media(max-width:768px){.hero-h1{font-size:48px!important;}.split-flex{flex-direction:column!important;}.arg-grid{grid-template-columns:1fr!important;}}
      `}</style>

      {/* Hero */}
      <section style={{minHeight:'88vh',display:'flex',flexDirection:'column',justifyContent:'center',padding:'0 10%',position:'relative',overflow:'hidden'}}>
        <div className="fow-wm">FOG</div>
        <div style={{position:'relative',zIndex:1,maxWidth:900}}>
          <span style={{fontSize:12,color:'var(--navy)',letterSpacing:1,marginBottom:24,display:'block',fontFamily:'var(--font-mono)'}}>THE QUESTION EVERY TEACHER ASKS</span>
          <h1 className="hero-h1" style={{fontFamily:'var(--font-serif)',fontSize:'clamp(48px,7vw,92px)',lineHeight:1.05,marginBottom:32,color:'var(--navy)'}}>
            Where exactly<br/>have I lost them?
          </h1>
          <p className="fow-reveal fow-d1" style={{fontSize:20,color:'var(--text-secondary)',maxWidth:700,marginBottom:48}}>
            Tests tell you the score. They don't tell you which concept broke first, which student is pretending to understand, or which explanation almost worked. Fog of War does.
          </p>
          <div className="fow-reveal fow-d2" style={{display:'flex',gap:80,marginBottom:48,flexWrap:'wrap'}}>
            <div>
              <span style={{fontFamily:'var(--font-mono)',fontSize:64,color:'var(--text-primary)',display:'block',lineHeight:1,marginBottom:12}}>60%</span>
              <span style={{fontSize:13,color:'var(--text-secondary)',maxWidth:200,display:'block'}}>of students who are lost never raise their hand (OECD, 2022)</span>
            </div>
            <div>
              <span style={{fontFamily:'var(--font-mono)',fontSize:64,color:'var(--text-primary)',display:'block',lineHeight:1,marginBottom:12}}>3 min</span>
              <span style={{fontSize:13,color:'var(--text-secondary)',maxWidth:200,display:'block'}}>for a student to map their entire understanding of a unit</span>
            </div>
          </div>
          <div className="fow-reveal fow-d3" style={{display:'flex',gap:16,flexWrap:'wrap'}}>
            <button onClick={()=>setView('login-student')} style={{padding:'18px 40px',borderRadius:50,background:'#7c3aed',color:'white',border:'none',cursor:'pointer',fontSize:16,fontWeight:500,fontFamily:'var(--font-sans)'}}>Map my knowledge →</button>
            <button onClick={()=>setView('login-teacher')} style={{padding:'18px 40px',borderRadius:50,background:'transparent',color:'var(--navy)',border:'1px solid var(--navy)',cursor:'pointer',fontSize:16,fontWeight:500,fontFamily:'var(--font-sans)'}}>See teacher view →</button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{padding:'120px 10%',background:'var(--bg-cream)',position:'relative'}}>
        <div className="fow-wm" style={{top:'20%',fontSize:'15vw'}}>3 MIN</div>
        <h2 className="fow-reveal" style={{fontFamily:'var(--font-serif)',fontSize:42,marginBottom:80,textAlign:'center',color:'var(--navy)'}}>Three minutes. The whole picture.</h2>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:40,position:'relative',zIndex:1}}>
          {[
            {n:'01',t:'Students map confidence',d:'After each lesson, students spend 3 minutes rating confidence on each concept. Anonymous self-assessment — not a test, not a grade.'},
            {n:'02',t:'Maps merge into one view',d:'All student maps overlay into a class-wide graph. Concepts light up green where understanding is strong, gray where fog is thickest.'},
            {n:'03',t:'Teacher sees where to go next',d:'Alerts convert the fog map into specific next actions — re-teach, peer-explain, or move on. No interpretation required.'},
          ].map((s,i) => (
            <div key={i} className={`fow-reveal fow-d${i+1}`}>
              <span style={{fontFamily:'var(--font-mono)',fontSize:32,color:'var(--navy)',marginBottom:16,display:'block'}}>{s.n}</span>
              <h3 style={{fontFamily:'var(--font-serif)',fontSize:24,marginBottom:16}}>{s.t}</h3>
              <p style={{color:'var(--text-secondary)',fontSize:15}}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Split panel */}
      <div className="split-flex" style={{display:'flex',width:'100%'}}>
        <div className="split-col-l">
          <p style={{fontSize:13,textTransform:'uppercase',letterSpacing:1,marginBottom:48,opacity:0.6,fontFamily:'var(--font-sans)'}}>What a test tells you</p>
          {['Ahmed: 62%','Priya: 64%','Rohan: 71%'].map((t,i) => <div key={i} style={{fontFamily:'var(--font-serif)',fontSize:28,marginBottom:28,color:'white'}}>{t}</div>)}
          <p style={{fontSize:14,color:'#94a3b8'}}>You know they're not all getting it. You don't know where.</p>
        </div>
        <div className="split-col-r">
          <p style={{fontSize:13,textTransform:'uppercase',letterSpacing:1,marginBottom:48,opacity:0.6,fontFamily:'var(--font-sans)'}}>What Fog of War shows you</p>
          {[
            {t:'Ahmed: fog on Calvin Cycle only',c:'var(--conf-fog)',l:'FOGGY'},
            {t:'Priya: shaky on ATP production',c:'var(--conf-amber)',l:'SHAKY'},
            {t:'Rohan: confident, ready for next unit',c:'var(--conf-green)',l:'READY'},
          ].map((item,i) => (
            <div key={i} style={{fontFamily:'var(--font-serif)',fontSize:22,marginBottom:28,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:8}}>
              {item.t}
              <span style={{fontFamily:'var(--font-sans)',fontSize:11,padding:'4px 12px',borderRadius:50,background:item.c,color:'white',fontWeight:600}}>{item.l}</span>
            </div>
          ))}
          <p style={{fontSize:14,color:'var(--text-secondary)'}}>Same class. Completely different picture.</p>
        </div>
      </div>

      {/* Argument section */}
      <section style={{background:'#0f172a',color:'white',padding:'120px 10%',position:'relative',overflow:'hidden'}}>
        <div className="fow-wm" style={{color:'white',top:'10%',fontSize:'30vw'}}>60%</div>
        <div style={{position:'relative',zIndex:1,maxWidth:1000,margin:'0 auto'}}>
          <span className="fow-reveal" style={{color:'#7c3aed',fontSize:13,marginBottom:24,display:'block',fontFamily:'var(--font-mono)',letterSpacing:1}}>THE SILENT MAJORITY</span>
          <h2 className="fow-reveal fow-d1" style={{fontFamily:'var(--font-serif)',fontSize:'clamp(36px,6vw,72px)',lineHeight:1.1,marginBottom:80}}>60% of struggling students<br/>never raise their hand.</h2>
          <div className="arg-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:32,marginBottom:80}}>
            {[
              {n:'60%',t:'Students who are lost but never say so (OECD, 2022)'},
              {n:'3 min',t:'All it takes to map understanding of an entire unit'},
              {n:'1 view',t:'All student maps merged into a single actionable picture'},
            ].map((c,i) => (
              <div key={i} className={`a-card-fow fow-reveal fow-d${i+1}`}>
                <span style={{fontFamily:'var(--font-mono)',fontSize:48,display:'block',marginBottom:16,color:'white'}}>{c.n}</span>
                <p style={{fontSize:15,color:'#94a3b8'}}>{c.t}</p>
              </div>
            ))}
          </div>
          <p className="fow-reveal" style={{textAlign:'center',fontStyle:'italic',fontSize:24,opacity:0.9,fontFamily:'var(--font-serif)'}}>They're not disengaged. They're invisible. This makes them visible.</p>
        </div>
      </section>

      {/* Footer */}
      <footer style={{background:'var(--bg-cream)',padding:'80px 10% 40px',borderTop:'4px solid var(--navy)'}}>
        <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 1fr',gap:40,marginBottom:64}}>
          <div>
            <div style={{fontFamily:'var(--font-sans)',fontVariant:'small-caps',fontSize:20,fontWeight:600,color:'var(--navy)',marginBottom:12}}>Fog of War</div>
            <div style={{fontSize:16,color:'var(--text-secondary)',maxWidth:300,fontFamily:'var(--font-serif)'}}>See your whole class, not just the ones who raise their hand.</div>
          </div>
          <div>
            <h4 style={{fontSize:13,textTransform:'uppercase',letterSpacing:1,marginBottom:24,color:'var(--navy)'}}>For Teachers</h4>
            <p style={{color:'var(--text-secondary)',fontSize:14,marginBottom:12}}>Create a Map</p>
            <p style={{color:'var(--text-secondary)',fontSize:14,marginBottom:12}}>Methodology</p>
          </div>
          <div>
            <h4 style={{fontSize:13,textTransform:'uppercase',letterSpacing:1,marginBottom:24,color:'var(--navy)'}}>For Students</h4>
            <p style={{color:'var(--text-secondary)',fontSize:14,marginBottom:12}}>Privacy Policy</p>
            <p style={{color:'var(--text-secondary)',fontSize:14,marginBottom:12}}>How it helps</p>
          </div>
        </div>
        <div style={{borderTop:'1px solid var(--border)',paddingTop:24,textAlign:'center',fontSize:12,color:'var(--text-secondary)',fontFamily:'var(--font-mono)'}}>
          Anonymous by design · No grades · Open methodology
        </div>
      </footer>
    </div>
  );
}