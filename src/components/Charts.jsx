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

const metricText=(value,total,mode)=>{const pct=total?Math.round(value/total*100):0;return mode==='count'?fmt(value):mode==='percent'?`${pct}%`:`${fmt(value)} · ${pct}%`;};

export function Hierarchy({tree,chart,colors,title,displayMode='both'}){
 const total=tree.reduce((s,d)=>s+d.value,0)||1;
 const label={color:'#e7f0f7',fontFamily:'Cairo',formatter:p=>`${p.name}\n${metricText(p.value,total,displayMode)}`};
 const option={color:colors,tooltip:{trigger:'item',formatter:p=>`${p.name}<br/><b>${metricText(p.value,total,displayMode)}</b>`},title:{text:title,left:'center',top:10,textStyle:{color:'#e7f0f7',fontFamily:'Cairo',fontSize:16}},series:[{type:chart,data:tree,top:55,bottom:20,left:15,right:15,label,itemStyle:{borderColor:'#0a1828',borderWidth:2}}]};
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

const normalizeMapName=name=>String(name??'').trim().replace(/\s+/g,' ').replace(/^مدينة\s+/,'')||'غير محدد';
const geoCenter=feature=>{const rings=feature.geometry.type==='Polygon'?feature.geometry.coordinates:[].concat(...feature.geometry.coordinates);const points=(rings[0]||[]);let x=0,y=0,n=0;points.forEach(p=>{if(Array.isArray(p)&&p.length>=2){x+=p[0];y+=p[1];n++}});return n?[x/n,y/n]:[36,35]};

export function MapMock({tree,colors,displayMode='both'}){
 const geo={...syriaGeoJSON,features:syriaGeoJSON.features.map(f=>({...f,properties:{...f.properties,name:f.properties.NAME_ARA}}))};
 echarts.registerMap('syria-governorates',geo);
 const byName=new Map(tree.map(d=>[normalizeMapName(d.name),d]));
 const findNode=name=>byName.get(normalizeMapName(name))||tree.find(d=>normalizeMapName(d.name).includes(normalizeMapName(name))||normalizeMapName(name).includes(normalizeMapName(d.name)));
 const data=geo.features.map((feature,i)=>{const d=findNode(feature.properties.name);return {name:feature.properties.name,value:d?.value||0,itemStyle:{areaColor:colors[i%colors.length]}}});
 const max=Math.max(...data.map(d=>d.value),1);
 const pies=geo.features.map((feature,i)=>{const d=findNode(feature.properties.name), children=d?.children||[];if(!d||children.length<2)return null;const center=geoCenter(feature), total=d.value||1;return {type:'pie',coordinateSystem:'geo',center,radius:[0,Math.max(2.2,Math.min(5.2,Math.sqrt(d.value/max)*5.2))],z:10,avoidLabelOverlap:true,tooltip:{formatter:p=>`${feature.properties.name} · ${p.name}<br/><b>${metricText(p.value,total,displayMode)}</b>`},label:{show:true,color:'#fff',fontFamily:'Cairo',fontSize:7,formatter:p=>`${p.name}\n${metricText(p.value,total,displayMode)}`},labelLine:{show:false},itemStyle:{borderColor:'#07111f',borderWidth:1},data:children.map((c,j)=>({name:c.name,value:c.value,itemStyle:{color:j===0?'#2f80c9':'#d52f52'}}))};}).filter(Boolean);
 const option={backgroundColor:'transparent',tooltip:{trigger:'item',formatter:p=>`<b>${p.name}</b><br/>${metricText(p.value,max,displayMode)}`},visualMap:{show:false,min:0,max, inRange:{color:['#15344b','#1b647a','#27d3c2']}},geo:{map:'syria-governorates',roam:true,zoom:1.22,layoutCenter:['50%','52%'],layoutSize:'112%',silent:true,itemStyle:{areaColor:'#17334a',borderColor:'#9bd8d5',borderWidth:1},emphasis:{itemStyle:{areaColor:'#27d3c2'}}},series:[{name:'المحافظات السورية',type:'map',map:'syria-governorates',data,label:{show:true,color:'#f4fbfc',fontFamily:'Cairo',fontSize:9,formatter:p=>`${p.name}\n${metricText(p.value,max,displayMode)}`},itemStyle:{areaColor:'#17334a',borderColor:'#9bd8d5',borderWidth:1},emphasis:{label:{show:true,color:'#fff',fontWeight:'bold'},itemStyle:{areaColor:'#27d3c2',borderColor:'#fff',borderWidth:1.5}}},...pies]};
 return <div className="syria-map-card" dir="rtl"><div className="map-heading"><div><strong>خريطة سوريا</strong><span>المحافظة مقسمة حسب الطبقة الثانية · العدد والنسبة</span></div><span className="map-status"><i/> طبقتان تفاعليتان</span></div><div className="syria-map-wrap real-map"><EChart option={option} height={330}/></div><div className="map-legend"><span><i style={{background:'#2f80c9'}}/> ذكور</span><span><i style={{background:'#d52f52'}}/> إناث</span>{tree.slice(0,3).map((d,i)=><span key={d.name}><i style={{background:colors[i%colors.length]}}/>{d.name} <b>{metricText(d.value,max,displayMode)}</b></span>)}</div></div>;
 }
