export function groups(count,mode,cover){
 const result=[];if(count<1)return result;
 if(mode==='single'||mode==='scroll'){for(let n=1;n<=count;n++)result.push([n]);return result;}
 let n=1;if(cover){result.push([1]);n=2;}
 while(n<=count){result.push(n===count?[n]:[n,n+1]);n+=2;}
 return result;
}
export function pageGroup(count,mode,cover,page){return groups(count,mode,cover).findIndex(g=>g.includes(page));}
export const continuous=mode=>mode==='scroll'||mode==='spreadScroll';
export function viewScale(mode,zoom,width,height,viewportWidth,viewportHeight,gap=0){const w=Math.max(1,viewportWidth-32-gap)/Math.max(1,width),h=Math.max(1,viewportHeight-32)/Math.max(1,height);return Math.max(.05,Math.min(8,mode==='fit'?Math.min(w,h):mode==='width'?w:mode==='height'?h:mode==='actual'?1:zoom));}
