import React, {useEffect, useRef} from 'react';
import * as echarts from 'echarts';
import Plot from 'react-plotly.js';

const fmt=n=>Number(n||0).toLocaleString('ar-SY');

function EChart({option, height=360}){
  const ref=useRef(null);
  useEffect(()=>{
    if(!ref.current)return;
    const chart=echarts.init(ref.current);
    chart.setOption(option,{notMerge:true});
    const onResize=()=>chart.resize();
    window.addEventListener('resize',onResize);
    return()=>{window.removeEventListener('resize',onResize);chart.dispose();};
  },[option]);
  return <div ref={ref} style={{width:'100%',height}}/>;
}

export function Donut({data,title,colors}){
 const option={backgroundColor:'transparent',color:colors,tooltip:{trigger:'item',formatter:p=>`${p.name}<br/><b>${fmt(p.value)}</b> (${p.percent}%)`},title:{text:title,left:'center',top:10,textStyle:{color:'#e7f0f7',fontFamily:'Cairo',fontSize:16}},legend:{bottom:5,left:'center',textStyle:{color:'#aabccc',fontFamily:'Cairo',fontSize:11}},series:[{name:'القيمة',type:'pie',radius:['42%','68%'],center:['50%','52%'],avoidLabelOverlap:true,label:{color:'#d8e8ee',fontFamily:'Cairo',formatter:'{b}\n{d}%'},labelLine:{lineStyle:{color:'#5d7688'}},data}]};
 return <div className="chart-card"><EChart option={option}/></div>;
}

export function Bars({tree,colors}){
 const option={color:colors,grid:{left:70,right:25,top:25,bottom:45},tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},xAxis:{type:'category',data:tree.map(d=>d.name),axisLabel:{color:'#aabccc',fontFamily:'Cairo'}},yAxis:{type:'value',axisLabel:{color:'#71869a'}},series:[{type:'bar',data:tree.map((d,i)=>({value:d.value,itemStyle:{color:colors[i%colors.length],borderRadius:[5,5,0,0]}})),barWidth:'48%',label:{show:true,position:'top',color:'#b9d0da',fontFamily:'IBM Plex Mono'}}]};
 return <div className="chart-card"><EChart option={option}/></div>;
}

export function Hierarchy({tree,chart,colors,title}){
 const option={color:colors,tooltip:{trigger:'item',formatter:p=>`${p.name}<br/><b>${fmt(p.value)}</b>`},title:{text:title,left:'center',top:10,textStyle:{color:'#e7f0f7',fontFamily:'Cairo',fontSize:16}},series:[{type:chart,data:tree,top:55,bottom:20,left:15,right:15,label:{color:'#e7f0f7',fontFamily:'Cairo'},itemStyle:{borderColor:'#0a1828',borderWidth:2}}]};
 return <div className="chart-card"><EChart option={option}/></div>;
}

export function Marimekko({tree,colors,title}){
 const total=tree.reduce((s,d)=>s+d.value,0)||1; let cursor=0; const centers=tree.map(d=>{const c=cursor+d.value/2;cursor+=d.value;return c}); const cats=[...new Set(tree.flatMap(d=>(d.children||[{name:'الإجمالي'}]).map(c=>c.name)))];
 const traces=cats.map((cat,i)=>({type:'bar',name:cat,x:centers,y:tree.map(d=>{const f=(d.children||[{name:'الإجمالي',value:d.value}]).find(c=>c.name===cat);return f?f.value/d.value*100:0}),width:tree.map(d=>d.value*.96),marker:{color:colors[i%colors.length],line:{color:'#0a1828',width:2}},text:tree.map(d=>{const f=(d.children||[]).find(c=>c.name===cat);return f&&f.value/d.value>.12?`${Math.round(f.value/d.value*100)}%`:''}),textposition:'inside',hovertemplate:`${cat}<br>%{y:.1f}%<extra></extra>`}));
 return <div className="chart-card" style={{display:'block',padding:'16px'}}><Plot data={traces} layout={{paper_bgcolor:'transparent',plot_bgcolor:'transparent',title:{text:`${title} · Marimekko`,font:{family:'Cairo',color:'#e7f0f7',size:16}},barmode:'stack',xaxis:{tickvals:centers,ticktext:tree.map(d=>`${d.name} (${fmt(d.value)})`),tickfont:{family:'Cairo',color:'#9db2c1'},gridcolor:'#20384d'},yaxis:{range:[0,100],ticksuffix:'%',tickfont:{color:'#7d94a6'},gridcolor:'#20384d'},legend:{orientation:'h',y:1.12,font:{family:'Cairo',color:'#b7c9d6'}},margin:{t:75,b:70,l:55,r:20},autosize:true}} config={{responsive:true,displaylogo:false,toImageButtonOptions:{format:'png',filename:'arabic-bi-marimekko',scale:3}}} useResizeHandler style={{width:'100%',height:350}} /></div>;
}

export function Bubbles({tree,colors}){
 const items=tree.slice(0,14), max=Math.max(...items.map(d=>d.value),1), total=items.reduce((s,d)=>s+d.value,0)||1;
 return <div className="circle-network" dir="rtl">
  <div className="circle-network-head"><div><strong>توزيع الفئات</strong><span>شبكة حلقات دائرية متعددة</span></div><b>{fmt(total)} <small>الإجمالي</small></b></div>
  <div className="circle-grid">{items.map((d,i)=>{const pct=Math.max(8,Math.round(d.value/max*100)), color=colors[i%colors.length], second=colors[(i+1)%colors.length]; return <div className="circle-card" key={`${d.name}-${i}`}>
   <strong>{d.name}</strong><small>{fmt(d.value)} سجل</small>
   <div className="circle-ring" style={{background:`conic-gradient(${color} 0 ${pct*3.6}deg, ${second} ${pct*3.6}deg ${Math.min(99,pct+22)*3.6}deg, #20384d ${Math.min(99,pct+22)*3.6}deg 360deg)`}}><div className="circle-hole"><b>{fmt(d.value)}</b><span>{Math.round(d.value/total*100)}%</span></div></div>
   <div className="circle-meta"><i style={{background:color}}/>حصة الفئة <b>{Math.round(d.value/total*100)}%</b></div>
  </div>})}</div>
 </div>;
}

const mapPositions={دمشق:[53,57],'ريف دمشق':[48,68],القنيطرة:[35,72],درعا:[39,84],السويداء:[60,84],حمص:[55,44],حماة:[54,32],طرطوس:[37,42],اللاذقية:[29,30],إدلب:[35,17],حلب:[57,14],الرقة:[75,25],'دير الزور':[84,40],الحسكة:[82,13]};
const fallbackPositions=[[52,56],[45,68],[35,80],[57,42],[42,30],[61,18],[77,28],[83,48]];

export function MapMock({tree,colors}){
 const max=Math.max(...tree.map(d=>d.value),1);
 return <div className="syria-map-card" dir="rtl"><div className="map-heading"><div><strong>خريطة سوريا</strong><span>توزيع القيم حسب المحافظة</span></div><span className="map-status"><i/> بيانات تفاعلية</span></div>
  <div className="syria-map-wrap"><svg className="syria-map" viewBox="0 0 100 100" role="img" aria-label="خريطة سوريا"><defs><linearGradient id="syriaFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1b6170"/><stop offset="1" stopColor="#123449"/></linearGradient><filter id="mapGlow"><feGaussianBlur stdDeviation="1.6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
   <path className="syria-outline" d="M9 18L24 9 45 10 62 5 79 12 92 25 88 39 94 52 84 64 75 78 58 82 45 94 29 87 19 76 12 62 16 48 8 35Z"/>
   <path className="map-border" d="M24 9L25 31 16 48M45 10L51 28 43 44 45 62 29 87M62 5L60 27 71 39 58 55 58 82M79 12L71 39 84 64M12 62L29 59 45 62 58 55 75 78M19 76L29 59 16 48M88 39L75 46 84 64"/>
   {tree.map((d,i)=>{const pos=mapPositions[d.name]||fallbackPositions[i%fallbackPositions.length], size=3+((d.value/max)*4); return <g key={`${d.name}-${i}`} className="map-point" filter="url(#mapGlow)" transform={`translate(${pos[0]} ${pos[1]})`}><circle r={size+2} className="map-point-halo" style={{fill:colors[i%colors.length]}}/><circle r={size} className="map-point-core" style={{fill:colors[i%colors.length]}}/><text y={-size-3} textAnchor="middle">{d.name}</text><title>{d.name}: {fmt(d.value)}</title></g>})}
  </svg></div><div className="map-legend">{tree.slice(0,5).map((d,i)=><span key={d.name}><i style={{background:colors[i%colors.length]}}/>{d.name} <b>{fmt(d.value)}</b></span>)}</div>
 </div>;
}
