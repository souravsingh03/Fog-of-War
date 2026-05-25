import React from 'react';
const items = ['↳ 847 classrooms mapped this term','· 3 minutes per student','· Avg fog clearance: 34% after one session','· Most common gap: photosynthesis Stage 3','· Enter your classroom →'];
export default function Ticker() {
  const all = [...items,...items];
  return (
    <div style={{width:'100%',background:'#0f172a',color:'#fff',height:32,display:'flex',alignItems:'center',overflow:'hidden',position:'fixed',top:0,zIndex:100}}>
      <div style={{display:'flex',whiteSpace:'nowrap',animation:'ticker 40s linear infinite',fontFamily:'var(--font-mono)',fontSize:11,letterSpacing:'0.5px'}}>
        {all.map((t,i)=><span key={i} style={{paddingRight:40}}>{t}</span>)}
      </div>
      <style>{`@keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </div>
  );
}
