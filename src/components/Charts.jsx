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

export function Bubbles({tree,colors}){ const option={color:colors,tooltip:{trigger:'item',formatter:p=>`${p.name}<br/><b>${fmt(p.value)}</b>`},series:[{type:'scatter',symbolSize:v=>Math.max(45,Math.min(125,25+v/9)),data:tree.map((d,i)=>({name:d.name,value:[i%4,Math.floor(i/4),d.value],itemStyle:{color:colors[i%colors.length]}})),label:{show:true,formatter:p=>`${p.name}\n${fmt(p.value[2])}`,color:'#07111f',fontFamily:'Cairo',fontWeight:'bold'},xAxisIndex:0}]};
 return <div className="chart-card"><EChart option={{...option,xAxis:{min:-1,max:4,show:false},yAxis:{min:-1,max:3,show:false},grid:{top:25,bottom:10,left:10,right:10}}}/></div>;
}

export function MapMock({tree,colors}){return <div className="map-view"><div className="syria-shape"><div className="map-label">خريطة توزيع المحافظات</div>{tree.slice(0,8).map((d,i)=><div className="map-dot" key={d.name} style={{left:`${18+(i*11)%70}%`,top:`${22+(i*17)%56}%`,background:colors[i%colors.length]}}><span>{d.name}</span><b>{fmt(d.value)}</b></div>)}</div><div className="map-note"><span className="live-dot"/> طبقة جغرافية تفاعلية — البيانات جاهزة للربط بملف GeoJSON</div></div>}
