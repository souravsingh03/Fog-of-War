import React from 'react';
import type { MapNode, NodeAnalysis } from '../../types/index';

interface Props {
  nodes: MapNode[];
  mode: 'student' | 'teacher';
  ratings?: Record<number, string>;
  analysis?: NodeAnalysis[];
  onNodeClick?: (id: number) => void;
  activeNodeId?: number | null;
}

const CONF_COLORS: Record<string, string> = {
  GREEN: '#10b981', AMBER: '#f59e0b', FOG: '#94a3b8', empty: '#e2e8f0',
};

export default function KnowledgeGraph({ nodes, mode, ratings={}, analysis, onNodeClick, activeNodeId }: Props) {
  if (!nodes || nodes.length === 0) return <div style={{textAlign:'center',padding:40,color:'var(--text-secondary)'}}>No concepts yet.</div>;

  const W = 820, H = 480, RW = 145, RH = 52;

  const getNodeColor = (node: MapNode): string => {
    if (mode === 'teacher' && analysis) {
      const a = analysis.find(x => x.nodeId === node.id);
      return a ? a.fillColor : '#e2e8f0';
    }
    if (mode === 'student' && ratings[node.id]) return CONF_COLORS[ratings[node.id]] || '#e2e8f0';
    return '#e2e8f0';
  };

  const getTextColor = (node: MapNode): string => {
    const c = getNodeColor(node);
    return (c === '#e2e8f0' || c === '#94a3b8') && mode === 'student' ? 'var(--text-primary)' : 'white';
  };

  return (
    <div style={{position:'relative',width:'100%',height:H,overflowX:'auto'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{width:'100%',height:'100%'}}>
        <defs>
          <marker id="arrowhead" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#cbd5e1"/>
          </marker>
        </defs>

        {/* Edges */}
        {nodes.map(node => {
          if (!node.parentId) return null;
          const parent = nodes.find(n => n.id === node.parentId);
          if (!parent) return null;
          const x1 = parent.posX, y1 = parent.posY + RH/2;
          const x2 = node.posX, y2 = node.posY - RH/2;
          return (
            <line key={`e-${node.id}`} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke="#cbd5e1" strokeWidth={1.5} markerEnd="url(#arrowhead)" />
          );
        })}

        {/* Nodes */}
        {nodes.map(node => {
          const fill = getNodeColor(node);
          const textCol = getTextColor(node);
          const isActive = activeNodeId === node.id;
          const rated = mode === 'student' && !!ratings[node.id];
          const hasLabel2 = node.subLabel && node.subLabel.trim();

          let teacherAnalysis = null;
          if (mode === 'teacher' && analysis) {
            teacherAnalysis = analysis.find(x => x.nodeId === node.id) || null;
          }

          return (
            <g key={node.id} transform={`translate(${node.posX},${node.posY})`}
              style={{cursor: mode === 'student' ? 'pointer' : 'default'}}
              onClick={() => mode === 'student' && onNodeClick?.(node.id)}>
              <rect x={-RW/2} y={-RH/2} width={RW} height={RH} rx={12}
                fill={fill}
                stroke={isActive ? '#1e3a5f' : (rated ? 'none' : '#cbd5e1')}
                strokeWidth={isActive ? 3 : 1.5}
                strokeDasharray={!rated && !isActive && mode === 'student' ? '4 4' : 'none'}
                style={{transition:'all 0.3s'}}
              />
              {mode === 'teacher' && teacherAnalysis ? (
                <>
                  <text y={hasLabel2 ? -14 : -8} textAnchor="middle" dominantBaseline="middle"
                    fill="rgba(255,255,255,0.85)" fontSize={11} fontFamily="var(--font-sans)" fontWeight={500}>{node.label}</text>
                  {hasLabel2 && <text y={-2} textAnchor="middle" dominantBaseline="middle"
                    fill="rgba(255,255,255,0.85)" fontSize={11} fontFamily="var(--font-sans)">{node.subLabel}</text>}
                  <text y={16} textAnchor="middle" dominantBaseline="middle"
                    fill="white" fontSize={20} fontWeight={700} fontFamily="var(--font-mono)">{teacherAnalysis.greenPct}%</text>
                </>
              ) : (
                <>
                  <text y={hasLabel2 ? -8 : 0} textAnchor="middle" dominantBaseline="middle"
                    fill={textCol} fontSize={13} fontFamily="var(--font-sans)" fontWeight={500}>{node.label}</text>
                  {hasLabel2 && <text y={8} textAnchor="middle" dominantBaseline="middle"
                    fill={textCol} fontSize={12} fontFamily="var(--font-sans)">{node.subLabel}</text>}
                </>
              )}
            </g>
          );
        })}
      </svg>

      {/* Teacher legend */}
      {mode === 'teacher' && (
        <div style={{position:'absolute',bottom:12,right:12,background:'white',padding:12,borderRadius:8,border:'1px solid var(--border)',boxShadow:'0 4px 15px rgba(0,0,0,0.05)'}}>
          {[['#10b981','Understood (80%+)'],['#34d399','Solid (50-79%)'],['#f59e0b','Shaky (30-49%)'],['#94a3b8','Fog zone (<30%)']].map(([c,l])=>(
            <div key={l} style={{display:'flex',alignItems:'center',gap:8,marginBottom:6,fontFamily:'var(--font-mono)',fontSize:10,color:'var(--text-secondary)'}}>
              <div style={{width:12,height:12,borderRadius:2,background:c}}/>
              {l}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}