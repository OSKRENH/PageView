import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';
const graphics=new Set(['Image','EPS','EPSImage','PDF','ImportedPage','PICT','WMF','SVG','Graphic']);
const frames=new Set(['Rectangle','Oval','Polygon']);
const local=n=>n.localName||n.nodeName.split(':').pop();
const elements=n=>Array.from(n.childNodes||[]).filter(x=>x.nodeType===1);
const direct=(n,name)=>elements(n).find(x=>local(x)===name);
const descendants=(n,name)=>Array.from(n.getElementsByTagName('*')).filter(x=>local(x)===name);
function filename(s){try{s=decodeURIComponent(s);}catch{}return s.replace(/\\/g,'/').split('/').pop().split('?')[0].toLowerCase();}
function line(doc,frame,id,a,b){
 const n=doc.createElement('GraphicLine');
 for(const k of ['ItemTransform','ItemLayer','Visible','Locked','AppliedObjectStyle'])if(frame.hasAttribute(k))n.setAttribute(k,frame.getAttribute(k));
 for(const [k,v] of Object.entries({Self:id,Name:'$ID/',ContentType:'Unassigned',FillColor:'Swatch/None',StrokeColor:'Color/Black',StrokeTint:'35',StrokeWeight:'0.5',Visible:'true'}))n.setAttribute(k,v);
 const props=doc.createElement('Properties'),path=doc.createElement('PathGeometry'),geom=doc.createElement('GeometryPathType'),array=doc.createElement('PathPointArray');geom.setAttribute('PathOpen','true');
 for(const p of [a,b]){const pt=doc.createElement('PathPointType');for(const k of ['Anchor','LeftDirection','RightDirection'])pt.setAttribute(k,p);array.appendChild(pt);}
 geom.appendChild(array);path.appendChild(geom);props.appendChild(path);n.appendChild(props);return n;
}
export function framePlaceholders(xml,{all=false,available=[],parser=new DOMParser(),serializer=new XMLSerializer(),prefix='pv'}={}){
 const doc=parser.parseFromString(xml,'application/xml');
 if(doc.getElementsByTagName('parsererror').length)throw Error('Повреждённый XML IDML');
 const names=new Set(available.map(filename));
 let count=0;const items=Array.from(doc.getElementsByTagName('*')).filter(n=>frames.has(local(n)));
 const used=new Set(Array.from(doc.getElementsByTagName('*')).map(n=>n.getAttribute('Self')).filter(Boolean));
 const unique=id=>{while(used.has(id))id+='x';used.add(id);return id;};
 for(const frame of items){
   const placed=elements(frame).filter(n=>graphics.has(local(n)));
   if(!placed.length&&frame.getAttribute('ContentType')!=='GraphicType')continue;
   if(frame.getAttribute('Visible')==='false')continue;
   const missing=placed.length===0||placed.some(g=>{
     const link=descendants(g,'Link')[0];if(!link)return false;
     const uri=link.getAttribute('LinkResourceURI')||link.getAttribute('LinkResourceName')||'';
     if(link.getAttribute('LinkResourceState')==='Embedded'||link.getAttribute('StoredState')==='Embedded'||(link.getAttribute('LinkResourceURI')||'').startsWith('embedded:'))return false;
     return !!uri&&!names.has(filename(uri));
   });
   if(!all&&!missing)continue;
   for(const g of placed)frame.removeChild(g);
   frame.setAttribute('ContentType','Unassigned');frame.setAttribute('FillColor','Swatch/None');frame.setAttribute('StrokeColor','Color/Black');frame.setAttribute('StrokeTint','35');frame.setAttribute('StrokeWeight','0.5');
   const p=direct(frame,'Properties'),path=p&&direct(p,'PathGeometry'),geoms=path?elements(path).filter(x=>local(x)==='GeometryPathType'):[];
   // Use actual frame corners rather than picture bounds; cloned transforms also handle rotation and groups.
   if(local(frame)==='Rectangle'&&geoms.length===1){
     const pts=descendants(geoms[0],'PathPointType').map(x=>x.getAttribute('Anchor'));
     if(pts.length===4&&pts.every(x=>x&&x.trim().split(/\s+/).length===2)){
       const id=prefix+'_'+count;
       // Anchored frames inside stories cannot accept siblings safely.
       if(['Spread','MasterSpread','Group'].includes(local(frame.parentNode))){
         const after=frame.nextSibling;
         frame.parentNode.insertBefore(line(doc,frame,unique(id+'a'),pts[0],pts[2]),after);
         frame.parentNode.insertBefore(line(doc,frame,unique(id+'b'),pts[1],pts[3]),after);
       }
     }
   }
   count++;
 }
 return {xml:count?serializer.serializeToString(doc):xml,count};
}
export function preparePlaceholders(bytes,options={}){
 const files=unzipSync(bytes);let count=0,i=0;
 for(const [name,data] of Object.entries(files)){
   if(!/^(Spreads|MasterSpreads|Stories)\/[^/]+\.xml$/i.test(name))continue;
   const r=framePlaceholders(strFromU8(data),{...options,prefix:'pv'+(++i)});if(r.count){files[name]=strToU8(r.xml);count+=r.count;}
 }
 if(!count)return {bytes,count};
 // Keep IDML MIME entry first and stored; all modifications are only to an in-memory copy.
 const {mimetype,...rest}=files;
 return {bytes:zipSync(mimetype?{mimetype:[mimetype,{level:0}],...rest}:rest,{level:3}),count};
}
