export function extractPreviews(bytes){
 const text=new TextDecoder('latin1').decode(bytes);const found=[],seen=new Set();
 const pattern=/<(?:[\w.-]+:)?image(?:\s[^>]*)?>([\s\S]*?)<\/(?:[\w.-]+:)?image\s*>/gi;
 for(const m of text.matchAll(pattern)){let b64=m[1].replace(/&#x(?:0*a|0*d|0*20);|&#(?:10|13|32);|\s+/gi,'');if(!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)||b64.length<64||seen.has(b64))continue;let raw;try{raw=atob(b64);}catch{continue;}if(raw.charCodeAt(0)!==255||raw.charCodeAt(1)!==216||raw.charCodeAt(2)!==255)continue;seen.add(b64);found.push(Uint8Array.from(raw,c=>c.charCodeAt(0)));if(found.length>=500)break;}
 return found;
}
