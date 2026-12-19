/* Loads the page's scripts in order. A script that fails on a shaky connection is fetched again (up to 4 tries)
   instead of leaving the page stuck on "Loading 3D engine…". */
(()=>{'use strict';
const FILES=['vendor/three/three.min.js','vendor/three/controls/OrbitControls.js','vendor/three/loaders/GLTFLoader.js','vendor/three/loaders/OBJLoader.js','vendor/three/loaders/STLLoader.js','sofa.js','chair.js','app.js'];
const TRIES=4,wait=ms=>new Promise(r=>setTimeout(r,ms));
const one=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=res;s.onerror=()=>{s.remove();rej(new Error(src))};document.body.appendChild(s)});
async function get(f){for(let i=0;i<TRIES;i++){try{return await one(i?f+(f.includes('?')?'&':'?')+'retry='+i:f)}catch(e){if(i===TRIES-1)throw e;await wait(600*(i+1))}}}
(async()=>{for(const f of FILES){try{await get(f)}catch(e){
 const el=document.getElementById('info');
 if(el){el.textContent='Could not load the 3D engine (the connection dropped). ';const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Reload';b.onclick=()=>location.reload();el.append(b)}
 return}}})();
})();
