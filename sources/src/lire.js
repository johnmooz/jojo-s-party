export const lire=async n=>{const f=window.__FICHIERS?.[n];if(f)return f;const r=await fetch('donnees/'+n);if(!r.ok)throw Error(n+' '+r.status);return r.arrayBuffer()};
