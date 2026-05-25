import React from 'react';
import type { AnalysisResponse } from '../../types/index';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Cell, PieChart, Pie
} from 'recharts';

interface Props { analysis: AnalysisResponse; }

export default function AnalysisCharts({ analysis }: Props) {
  const barData = analysis.nodeAnalyses.map(n => ({
    name: n.label + (n.subLabel ? ' ' + n.subLabel : ''),
    'Got It': n.greenPct,
    'Getting There': n.amberPct,
    'Foggy': n.fogPct,
  }));

  const radarData = analysis.nodeAnalyses.map(n => ({
    concept: n.label,
    confidence: n.greenPct,
    fullMark: 100,
  }));

  const pieData = [
    { name: 'Confident', value: analysis.nodeAnalyses.reduce((s,n)=>s+n.greenPct,0) / Math.max(1,analysis.nodeAnalyses.length) },
    { name: 'Getting There', value: analysis.nodeAnalyses.reduce((s,n)=>s+n.amberPct,0) / Math.max(1,analysis.nodeAnalyses.length) },
    { name: 'Foggy', value: analysis.nodeAnalyses.reduce((s,n)=>s+n.fogPct,0) / Math.max(1,analysis.nodeAnalyses.length) },
  ];
  const PIE_COLORS = ['#10b981','#f59e0b','#94a3b8'];

  const cardStyle: React.CSSProperties = {
    background:'white',borderRadius:20,padding:32,border:'1px solid var(--border)',boxShadow:'0 4px 20px rgba(0,0,0,0.04)',
  };

  return (
    <div>
      <h3 style={{fontFamily:'var(--font-serif)',fontSize:32,color:'var(--navy)',marginBottom:32}}>Where the class stands, concept by concept</h3>

      {/* Stacked bar */}
      <div style={{...cardStyle,marginBottom:32}}>
        <h4 style={{fontFamily:'var(--font-serif)',fontSize:20,color:'var(--navy)',marginBottom:4}}>Confidence breakdown per concept</h4>
        <p style={{color:'var(--text-secondary)',fontSize:13,marginBottom:24}}>Stacked bars show the split of confident / getting there / foggy per topic.</p>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={barData} margin={{top:0,right:20,left:0,bottom:60}}>
            <XAxis dataKey="name" angle={-30} textAnchor="end" tick={{fontSize:11,fontFamily:'var(--font-mono)',fill:'#6b6b6b'}} interval={0}/>
            <YAxis tick={{fontSize:11,fontFamily:'var(--font-mono)',fill:'#6b6b6b'}} domain={[0,100]} unit="%"/>
            <Tooltip formatter={(v:any,n:any)=>[`${v}%`,n]} contentStyle={{fontFamily:'var(--font-sans)',fontSize:12,borderRadius:8,border:'1px solid var(--border)'}}/>
            <Legend wrapperStyle={{fontFamily:'var(--font-sans)',fontSize:12,paddingTop:16}}/>
            <Bar dataKey="Got It" stackId="a" fill="#10b981" radius={[0,0,0,0]}/>
            <Bar dataKey="Getting There" stackId="a" fill="#f59e0b"/>
            <Bar dataKey="Foggy" stackId="a" fill="#94a3b8" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Radar + Pie side by side */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:32,marginBottom:32}}>
        <div style={cardStyle}>
          <h4 style={{fontFamily:'var(--font-serif)',fontSize:20,color:'var(--navy)',marginBottom:4}}>Confidence radar</h4>
          <p style={{color:'var(--text-secondary)',fontSize:13,marginBottom:16}}>Larger area = stronger class understanding overall.</p>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0"/>
              <PolarAngleAxis dataKey="concept" tick={{fontSize:11,fontFamily:'var(--font-mono)',fill:'#6b6b6b'}}/>
              <PolarRadiusAxis angle={30} domain={[0,100]} tick={{fontSize:10,fill:'#94a3b8'}}/>
              <Radar name="Confidence %" dataKey="confidence" stroke="#1e3a5f" fill="#1e3a5f" fillOpacity={0.25}/>
              <Tooltip formatter={(v:any)=>[`${v}%`,'Confidence']} contentStyle={{fontFamily:'var(--font-sans)',fontSize:12,borderRadius:8}}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div style={cardStyle}>
          <h4 style={{fontFamily:'var(--font-serif)',fontSize:20,color:'var(--navy)',marginBottom:4}}>Class-wide split</h4>
          <p style={{color:'var(--text-secondary)',fontSize:13,marginBottom:16}}>Average distribution across all concepts.</p>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({name,value})=>`${name} ${Math.round(value)}%`} labelLine={false}>
                {pieData.map((_,i)=><Cell key={i} fill={PIE_COLORS[i]}/>)}
              </Pie>
              <Tooltip formatter={(v:any)=>[`${Math.round(v as number)}%`]} contentStyle={{fontFamily:'var(--font-sans)',fontSize:12,borderRadius:8}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}