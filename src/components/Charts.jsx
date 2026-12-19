import React, {useEffect, useRef, useState} from 'react';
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

export function Donut({data,title,colors,labelColor="#d8e8ee",labelFontSize=2,valueColor="#d8e8ee",valueFontSize=2,showLayerNames=true}){
 const option={backgroundColor:'transparent',color:colors,tooltip:{trigger:'item',formatter:p=>`${p.name}<br/><b>${fmt(p.value)}</b> (${p.percent}%)`},title:{text:title,left:'center',top:10,textStyle:{color:labelColor,fontFamily:'Cairo',fontSize:labelFontSize}},legend:{bottom:5,left:'center',textStyle:{color:labelColor,fontFamily:'Cairo',fontSize:labelFontSize}},series:[{name:'القيمة',type:'pie',radius:['42%','68%'],center:['50%','52%'],avoidLabelOverlap:true,label:{color:valueColor,fontFamily:'Cairo',fontSize:valueFontSize,formatter:'{b}\n{d}%'},labelLine:{lineStyle:{color:'#5d7688'}},data}]};
 return <div className="chart-card"><EChart option={option}/></div>;
}

export function Bars({tree,colors,labelColor="#b9d0da",labelFontSize=11,valueColor="#b9d0da",valueFontSize=11}){
 const option={color:colors,grid:{left:70,right:25,top:25,bottom:45},tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},xAxis:{type:'category',data:tree.map(d=>d.name),axisLabel:{color:labelColor,fontFamily:'Cairo',fontSize:labelFontSize}},yAxis:{type:'value',axisLabel:{color:'#71869a'}},series:[{type:'bar',data:tree.map((d,i)=>({value:d.value,itemStyle:{color:colors[i%colors.length],borderRadius:[5,5,0,0]}})),barWidth:'48%',label:{show:true,position:'top',color:valueColor,fontSize:valueFontSize,fontFamily:'IBM Plex Mono'}}]};
 return <div className="chart-card"><EChart option={option}/></div>;
}

const metricText=(value,total,mode)=>{const pct=total?Math.round(value/total*100):0;return mode==='none'?'':mode==='count'?fmt(value):mode==='percent'?`${pct}%`:`${fmt(value)} · ${pct}%`;};

export function Hierarchy({tree,chart,colors,title,displayMode='both',labelColor='#e7f0f7',labelFontSize=16,valueColor='#e5f5ff',valueFontSize=12}){
 const total=tree.reduce((s,d)=>s+d.value,0)||1;
 const label={color:valueColor,fontSize:valueFontSize,fontFamily:'Cairo',formatter:p=>`${p.name}\n${metricText(p.value,total,displayMode)}`};
 const option={color:colors,tooltip:{trigger:'item',formatter:p=>`${p.name}<br/><b>${metricText(p.value,total,displayMode)}</b>`},title:{text:title,left:'center',top:10,textStyle:{color:'#e7f0f7',fontFamily:'Cairo',fontSize:16}},series:[{type:chart,data:tree,top:55,bottom:20,left:15,right:15,label,itemStyle:{borderColor:'#0a1828',borderWidth:2}}]};
 return <div className="chart-card"><EChart option={option}/></div>;
}

export function Marimekko({tree,colors,title,labelColor="#e7f0f7",labelFontSize=12,valueColor="#e5f5ff",valueFontSize=11}){
 const total=tree.reduce((s,d)=>s+d.value,0)||1; let cursor=0; const centers=tree.map(d=>{const c=cursor+d.value/2;cursor+=d.value;return c}); const cats=[...new Set(tree.flatMap(d=>(d.children||[{name:'الإجمالي'}]).map(c=>c.name)))];
 const traces=cats.map((cat,i)=>({type:'bar',name:cat,x:centers,y:tree.map(d=>{const f=(d.children||[{name:'الإجمالي',value:d.value}]).find(c=>c.name===cat);return f?f.value/d.value*100:0}),width:tree.map(d=>d.value*.96),marker:{color:colors[i%colors.length],line:{color:'#0a1828',width:2}},text:tree.map(d=>{const f=(d.children||[]).find(c=>c.name===cat);return f&&f.value/d.value>.12?`${Math.round(f.value/d.value*100)}%`:''}),textposition:'inside',textfont:{color:valueColor,size:valueFontSize},hovertemplate:`${cat}<br>%{y:.1f}%<extra></extra>`}));
 return <div className="chart-card" style={{display:'block',padding:'16px'}}><Plot data={traces} layout={{paper_bgcolor:'transparent',plot_bgcolor:'transparent',title:{text:`${title} · Marimekko`,font:{family:'Cairo',color:labelColor,size:labelFontSize}},barmode:'stack',xaxis:{tickvals:centers,ticktext:tree.map(d=>`${d.name} (${fmt(d.value)})`),tickfont:{family:'Cairo',color:labelColor,size:labelFontSize},gridcolor:'#20384d'},yaxis:{range:[0,100],ticksuffix:'%',tickfont:{color:labelColor,size:labelFontSize},gridcolor:'#20384d'},legend:{orientation:'h',y:1.12,font:{family:'Cairo',color:labelColor,size:labelFontSize}},margin:{t:75,b:70,l:55,r:20},autosize:true}} config={{responsive:true,displaylogo:false,toImageButtonOptions:{format:'png',filename:'arabic-bi-marimekko',scale:3}}} useResizeHandler style={{width:'100%',height:350}} /></div>;
}

export function Bubbles({tree,colors,labelColor="#edf5f8",labelFontSize=13,valueColor="#f1f8fb",valueFontSize=15}){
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
const geoRings=feature=>feature.geometry.type==='Polygon'?feature.geometry.coordinates:[].concat(...feature.geometry.coordinates);
const projectPoint=([lon,lat],bounds)=>[8+(lon-bounds.minX)/(bounds.maxX-bounds.minX)*84,92-(lat-bounds.minY)/(bounds.maxY-bounds.minY)*84];
const pathForFeature=(feature,bounds)=>geoRings(feature).map(ring=>ring.map((p,i)=>`${i?'L':'M'}${projectPoint(p,bounds).map(v=>v.toFixed(2)).join(' ')}`).join(' ')+' Z').join(' ');
const featureBounds=geo=>{const pts=geo.features.flatMap(f=>geoRings(f).flat());return {minX:Math.min(...pts.map(p=>p[0])),maxX:Math.max(...pts.map(p=>p[0])),minY:Math.min(...pts.map(p=>p[1])),maxY:Math.max(...pts.map(p=>p[1]))}};
const featureCenter=(feature,bounds)=>{const b=featureBounds({features:[feature]});return projectPoint([(b.minX+b.maxX)/2,(b.minY+b.maxY)/2],bounds)};

export function MapMock({tree,colors,displayMode='both',showProvinceNames=true,mapColors=['#2f80c9','#d52f52'],areaPercent=100,legendPosition='bottom',labelColor='#f8ffff',labelFontSize=2,provinceLabelColor=labelColor,provinceLabelFontSize=labelFontSize,layerLabelColor=labelColor,layerLabelFontSize=labelFontSize,valueColor='#e5f5ff',valueFontSize=2,showLayerNames=true}){
 const [selected,setSelected]=useState(null),[fullscreen,setFullscreen]=useState(false);
 const geo={...syriaGeoJSON,features:syriaGeoJSON.features.map(f=>({...f,properties:{...f.properties,name:f.properties.NAME_ARA}}))};
 const byName=new Map(tree.map(d=>[normalizeMapName(d.name),d]));
 const findNode=name=>byName.get(normalizeMapName(name))||tree.find(d=>normalizeMapName(d.name).includes(normalizeMapName(name))||normalizeMapName(name).includes(normalizeMapName(d.name)));
 const bounds=featureBounds(geo);
 const childRatio=d=>{const children=d?.children||[];const male=children.find(c=>/ذكر|male/i.test(c.name))?.value??children[0]?.value??0;return {male,total:d?.value||0,pct:d?.value?male/d.value:0,children}};
 const selectedInfo=selected?childRatio(findNode(selected)):null;
 const areaScale=Math.max(25,Math.min(200,areaPercent))/100;
 const metric=(value,pct)=>displayMode==='percent'?`${pct}%`:displayMode==='count'?fmt(value):`${fmt(value)} · ${pct}%`;
 return <div className={`syria-map-card ${fullscreen?'map-fullscreen':''}`} dir="rtl">
  <div className="map-heading"><div><strong>خريطة سوريا · توزيع داخل المحافظة</strong><span>الاسم أولًا والقيم أسفله، مع سهم للمحافظات الصغيرة</span></div><div className="map-actions"><button className="map-action" onClick={()=>setFullscreen(!fullscreen)}>{fullscreen?'تصغير':'ملء الشاشة'}</button><button className="map-action" onClick={()=>setSelected(null)} disabled={!selected}>إعادة الضبط</button></div></div>
  <div className="syria-map-wrap real-map svg-map-wrap"><svg className="syria-real-svg" style={{"--label-color":provinceLabelColor,"--label-size":`${provinceLabelFontSize}px`,"--layer-color":layerLabelColor,"--layer-size":`${layerLabelFontSize}px`,"--value-color":valueColor,"--value-size":`${valueFontSize}px`,width:`${areaScale*100}%`,height:`${areaScale*100}%`,maxWidth:'none',maxHeight:'none'}} viewBox="0 0 100 100" role="img" aria-label="خريطة سوريا مقسمة حسب الجنس">
   <defs>{geo.features.map((feature,i)=><clipPath id={`province-${i}`} key={`clip-${i}`}><path d={pathForFeature(feature,bounds)} /></clipPath>)}<marker id="map-arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="2.2" markerHeight="2.2" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#67b6ef"/></marker><marker id="map-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="2.2" markerHeight="2.2" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#f38a99"/></marker></defs>
   {geo.features.map((feature,i)=>{const d=findNode(feature.properties.name),info=childRatio(d),hasData=Boolean(d&&info.total>0),path=pathForFeature(feature,bounds),center=featureCenter(feature,bounds),ratio=Math.max(0,Math.min(1,info.pct)),provinceBox=featureBounds({features:[feature]}),boxX=projectPoint([provinceBox.minX,bounds.minY],bounds)[0],boxW=projectPoint([provinceBox.maxX,bounds.minY],bounds)[0]-boxX,boxH=Math.abs(projectPoint([bounds.minX,provinceBox.maxY],bounds)[1]-projectPoint([bounds.minX,provinceBox.minY],bounds)[1]),active=selected===feature.properties.name,malePct=Math.round(ratio*100),femalePct=100-malePct,femaleValue=Math.max(0,info.total-info.male);return <g key={feature.properties.name} className={active?'province-group active':'province-group'} onClick={()=>setSelected(feature.properties.name)}><path d={path} fill={hasData?mapColors[1]:'#fff'} stroke="#8ccdcc" strokeWidth={active?'.7':'.42'} fillRule="evenodd"/>{hasData&&<><rect x={boxX} y="0" width={boxW*ratio} height="100" fill={mapColors[0]} clipPath={`url(#province-${i})`}/><line x1={boxX+boxW*ratio} y1="0" x2={boxX+boxW*ratio} y2="100" stroke="#f4ffff" strokeWidth=".22" clipPath={`url(#province-${i})`}/></>}<path d={path} fill="none" stroke="#b7dedd" strokeWidth={active?'.55':'.28'} fillRule="evenodd"/><title>{feature.properties.name}: {hasData?[info.male>0?`ذكور ${fmt(info.male)} (${malePct}%)`:null,femaleValue>0?`إناث ${fmt(femaleValue)} (${femalePct}%)`:null].filter(Boolean).join('، '):'لا توجد بيانات في الجدول'}</title></g>})}
   {geo.features.map((feature,i)=>{const d=findNode(feature.properties.name),info=childRatio(d),hasData=Boolean(d&&info.total>0),provinceBox=featureBounds({features:[feature]}),boxX=projectPoint([provinceBox.minX,bounds.minY],bounds)[0],boxW=projectPoint([provinceBox.maxX,bounds.minY],bounds)[0]-boxX,boxH=Math.abs(projectPoint([bounds.minX,provinceBox.maxY],bounds)[1]-projectPoint([bounds.minX,provinceBox.minY],bounds)[1]),center=featureCenter(feature,bounds),malePct=Math.round((info.pct||0)*100),femalePct=100-malePct,femaleValue=Math.max(0,info.total-info.male),smallProvince=boxW<12||boxH<9,edgeDistances={left:center[0]-8,right:92-center[0],top:center[1]-8,bottom:92-center[1]},edge=Object.keys(edgeDistances).sort((a,b)=>edgeDistances[a]-edgeDistances[b])[0],horizontal=edge==='left'||edge==='right',provinceName=String(feature.properties.name||''),specialNudge=/^درعا$/.test(provinceName)?10:/مدينة دمشق|^دمشق$/.test(provinceName)?-10:0,blueX=smallProvince?(horizontal?(edge==='left'?-1:101):center[0]-3):center[0]-Math.max(3,boxW*.18),redX=smallProvince?(horizontal?(edge==='left'?-7:107):center[0]+4):center[0]+Math.max(3,boxW*.18),blueY=smallProvince?(horizontal?center[1]-2+specialNudge:edge==='top'?-1+specialNudge:101+specialNudge):center[1]+1,redY=smallProvince?(horizontal?center[1]+5+specialNudge:edge==='top'?-7+specialNudge:107+specialNudge):center[1]+5,valueAnchor=smallProvince?(edge==='left'?'end':edge==='right'?'start':'middle'):'middle',blueEndX=horizontal?(edge==='left'?-1:101):blueX,redEndX=horizontal?(edge==='left'?-7:107):redX,blueEndY=horizontal?blueY:(edge==='top'?-1:101),redEndY=horizontal?redY:(edge==='top'?-7:107),arrowBlue=`M${center[0]},${center[1]+1} L${blueEndX},${blueEndY}`,arrowRed=`M${center[0]},${center[1]+3} L${redEndX},${redEndY}`,maleLabel=metric(info.male,malePct),femaleLabel=metric(femaleValue,femalePct);return <g key={`labels-${feature.properties.name}`} className="map-label-overlay">{!showProvinceNames&&<text x={center[0]} y={center[1]-4} textAnchor="middle" className="province-label" style={{fill:provinceLabelColor,fontSize:`${provinceLabelFontSize}px`}}><tspan x={center[0]}>{feature.properties.name}</tspan></text>}{hasData&&displayMode!=='none'&&<>{smallProvince&&info.male>0&&<path d={arrowBlue} className="value-callout blue-callout" markerEnd="url(#map-arrow-blue)"/>}{smallProvince&&femaleValue>0&&<path d={arrowRed} className="value-callout red-callout" markerEnd="url(#map-arrow-red)"/>}{info.male>0&&<text x={blueX} y={blueY} textAnchor={valueAnchor} className="segment-label blue-label">{showProvinceNames&&<tspan className="province-name-label" style={{fill:provinceLabelColor,fontSize:`${provinceLabelFontSize}px`}} x={blueX} dy="0">{feature.properties.name}</tspan>}<tspan x={blueX} dy={showProvinceNames?'1.8':'0'}>{maleLabel}</tspan>{showLayerNames&&<tspan x={blueX} dy="1.8" className="layer-name-label" style={{fill:layerLabelColor,fontSize:`${layerLabelFontSize}px`}}>ذكور</tspan>}</text>}{femaleValue>0&&<text x={redX} y={redY} textAnchor={valueAnchor} className="segment-label red-label">{showProvinceNames&&<tspan className="province-name-label" style={{fill:provinceLabelColor,fontSize:`${provinceLabelFontSize}px`}} x={redX} dy="0">{feature.properties.name}</tspan>}<tspan x={redX} dy={showProvinceNames?'1.8':'0'}>{femaleLabel}</tspan>{showLayerNames&&<tspan x={redX} dy="1.8" className="layer-name-label" style={{fill:layerLabelColor,fontSize:`${layerLabelFontSize}px`}}>إناث</tspan>}</text>}</>}{!hasData&&showProvinceNames&&<text x={center[0]} y={center[1]-1} textAnchor="middle" className="province-label empty-label">{feature.properties.name}</text>}{!hasData&&showProvinceNames&&<text x={center[0]} y={center[1]+2} textAnchor="middle" className="segment-label empty-label">لا توجد بيانات</text>}</g>})}</svg></div><div className={`map-legend ${legendPosition}`}><span><i style={{background:mapColors[0]}}/> ذكور</span><span><i style={{background:mapColors[1]}}/> إناث</span><span>انقر على محافظة لعرض التفاصيل</span></div>{selected&&<div className="province-detail"><div><strong>{selected}</strong><small>تفاصيل الطبقة الثانية</small></div><div className="detail-stat blue"><b>{fmt(selectedInfo.male)}</b><span>ذكور · {selectedInfo.total?Math.round(selectedInfo.male/selectedInfo.total*100):0}%</span></div><div className="detail-stat red"><b>{fmt(Math.max(0,selectedInfo.total-selectedInfo.male))}</b><span>إناث · {selectedInfo.total?Math.round((selectedInfo.total-selectedInfo.male)/selectedInfo.total*100):0}%</span></div><div className="detail-stat total"><b>{fmt(selectedInfo.total)}</b><span>الإجمالي</span></div></div>}</div>;
}
