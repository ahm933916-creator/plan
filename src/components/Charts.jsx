import React, {useEffect, useRef} from 'react';
import * as echarts from 'echarts';
import Plot from 'react-plotly.js';
import syriaGeoJSON from '../data/syria-governorates.json';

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

export function MapMock({tree,colors}){
 const geo={...syriaGeoJSON,features:syriaGeoJSON.features.map(f=>({...f,properties:{...f.properties,name:f.properties.NAME_ARA}}))};
 echarts.registerMap('syria-governorates',geo);
 const byName=new Map(tree.map(d=>[d.name,d.value]));
 const data=geo.features.map((feature,i)=>({name:feature.properties.name,value:byName.get(feature.properties.name)||0,itemStyle:{areaColor:colors[i%colors.length]}}));
 const option={backgroundColor:'transparent',tooltip:{trigger:'item',formatter:p=>`<b>${p.name}</b><br/>القيمة: <strong>${fmt(p.value)}</strong>`},visualMap:{show:false,min:0,max:Math.max(...data.map(d=>d.value),1),inRange:{color:['#17344b','#1f7890','#27d3c2']}},series:[{name:'المحافظات السورية',type:'map',map:'syria-governorates',roam:true,zoom:1.05,layoutCenter:['50%','52%'],layoutSize:'105%',data,label:{show:true,color:'#f4fbfc',fontFamily:'Cairo',fontSize:10,formatter:p=>`${p.name}\n${fmt(p.value)}`},itemStyle:{areaColor:'#17334a',borderColor:'#9bd8d5',borderWidth:1},emphasis:{label:{show:true,color:'#fff',fontWeight:'bold'},itemStyle:{areaColor:'#27d3c2',borderColor:'#fff',borderWidth:1.5}}}]};
 return <div className="syria-map-card" dir="rtl"><div className="map-heading"><div><strong>خريطة سوريا</strong><span>توزيع القيم حسب المحافظة · حدود إدارية فعلية</span></div><span className="map-status"><i/> بيانات تفاعلية</span></div><div className="syria-map-wrap real-map"><EChart option={option} height={330}/></div><div className="map-legend">{tree.slice(0,5).map((d,i)=><span key={d.name}><i style={{background:colors[i%colors.length]}}/>{d.name} <b>{fmt(d.value)}</b></span>)}</div></div>;
}
