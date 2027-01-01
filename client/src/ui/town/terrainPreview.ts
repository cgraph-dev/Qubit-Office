// Cache only baked terrain. The hashed application entry changes with the
// renderer. Occupants, hit testing, lights and vehicles are always live.
type Surface='streets'|'island';
const bucket='qubit-city-land-v1';
function key(surface:Surface){
  const entry=document.querySelector<HTMLScriptElement>('script[type=module][src*="/bundle/main-"]');
  if(!entry || !import.meta.env.PROD || !globalThis.caches || !globalThis.createImageBitmap)return;
  const url=new URL(entry.src);
  url.searchParams.set('terrain',surface);
  url.searchParams.set('lang',document.documentElement.lang);
  return url.href;
}

const pending=new Map<Surface,Promise<ImageBitmap|undefined>>();
// Start decoding while the town chunk and its routing data initialize.
export function preloadTerrain(){
  for(const name of ['island','streets'] as const)pending.set(name,decode(name));
}

export async function readLand(surface:Surface,width:number,height:number){
  const task=pending.get(surface)??decode(surface);
  pending.delete(surface);
  const image=await task;
  if(image?.width===width && image.height===height)return image;
  image?.close();
}

// A first visit has no local terrain. Start with the packaged overview and
// render native streets on top. Never write the lossy overview to the cache.
const packaged=new WeakSet<ImageBitmap>();
export function isPackaged(image?:ImageBitmap){return !!image&&packaged.has(image)}
async function decode(surface:Surface){
  const local=await localLand(surface);
  if(local || surface!=='island' || !import.meta.env.PROD || !globalThis.createImageBitmap)return local;
  try{
    const response=await fetch(new URL('../../assets/island-preview.webp',import.meta.url),{signal:AbortSignal.timeout(1800)});
    if(!response.ok)return;
    const image=await createImageBitmap(await response.blob());
    packaged.add(image);
    return image;
  }catch{ /* Offline or slow fetch: build terrain from the source art. */ }
}

async function localLand(surface:Surface){
  try{
    const url=key(surface);
    if(!url)return;
    const cache=await caches.open(bucket);
    const hit=await cache.match(url);
    if(!hit)return;
    return await createImageBitmap(await hit.blob());
  }catch{ /* Storage pressure or a damaged image falls back to procedural art. */ }
}

export function storeLand(surface:Surface,canvas:HTMLCanvasElement){
  try{
    const url=key(surface);
    if(!url)return;
    canvas.toBlob(async blob=>{
      if(!blob)return;
      try{
        const cache=await caches.open(bucket);
        const old=await cache.keys();
        await cache.put(url,new Response(blob));
        for(const entry of old){
          if(entry.url!==url && new URL(entry.url).searchParams.get('terrain')===surface)
            await cache.delete(entry);
        }
      }catch{ /* Optional cache. */ }
    });
  }catch{ /* Canvas export or storage may be disabled. */ }
}

// Stream only the districts the camera needs. The small island texture is
// still useful at overview scale but should never replace a resident street.
const span=1536;
const gutter=1;
const extent=span+2*gutter;
type Block={x:number;y:number;id:string};
export function terrainBlocks(left:number,top:number,width:number,height:number){
  const blocks:Block[]=[];
  for(let y=top;y<top+height;y+=span)
    for(let x=left;x<left+width;x+=span)blocks.push({x,y,id:x+','+y});
  return blocks;
}

export function detailTerrain(blocks:Block[],invalidate:()=>void){
  const resident=new Map<string,ImageBitmap>();
  const missing=new Set<string>();
  const pending=new Set<string>();
  let disposed=false;
  let live=false;
  let cache:Promise<Cache|undefined>|undefined;
  const open=()=>cache??=(async()=>{
    try{
      const url=key('island');
      if(!url)return;
      const store=await caches.open('qubit-city-detail-v1');
      for(const entry of await store.keys()){
        if(!entry.url.startsWith(url+'&block='))await store.delete(entry);
      }
      return store;
    }catch{return;}
  })();
  const address=(b:Block)=>key('island')+'&block='+b.id;
  async function load(b:Block){
    pending.add(b.id);
    try{
      const hit=await (await open())?.match(address(b));
      if(!hit || disposed){missing.add(b.id);return}
      const image=await createImageBitmap(await hit.blob());
      if(live || disposed || image.width!==extent || image.height!==extent){
        image.close();missing.add(b.id);return;
      }
      resident.set(b.id,image);
      performance.mark("city-detail-loaded");
      if(resident.size>12){
        const first=resident.keys().next().value!;
        resident.get(first)?.close();resident.delete(first);
      }
      invalidate();
    }catch{missing.add(b.id)}
    finally{pending.delete(b.id)}
  }
  return {
    close(){
      disposed=true;
      this.release();
    },
    release(){
      live=true;
      for(const image of resident.values())image.close();
      resident.clear();
    },
    paint(c:CanvasRenderingContext2D){
      const {a,d,e,f}=c.getTransform();
      if(disposed || a<.45 || d<=0)return;
      const visible=blocks.filter(({x,y})=>x*a+e<c.canvas.width && (x+span)*a+e>0 &&
        y*d+f<c.canvas.height && (y+span)*d+f>0);
      if(visible.length>12)return;
      for(const block of visible){
        const {id,x,y}=block;
        const image=resident.get(id);
        if(!image){
          if(!pending.has(id) && !missing.has(id))void load(block);
          continue;
        }
        resident.delete(id);resident.set(id,image);
        c.drawImage(image,gutter,gutter,span,span,x,y,span,span);
      }
    },
    async bake(paint:(c:CanvasRenderingContext2D)=>void){
      const store=await open();
      if(!store || disposed)return;
      const existing=new Set((await store.keys()).map(r=>r.url));
      const tile=document.createElement('canvas');
      tile.width=tile.height=extent;
      const c=tile.getContext('2d',{willReadFrequently:true})!;
      try{
        // Fill the central waterfront and its adjoining districts first.
        const distance=(b:Block)=>Math.hypot(b.x+span/2-2700,b.y+span/2-700);
        for(const b of [...blocks].sort((a,b)=>distance(a)-distance(b))){
          if(existing.has(address(b))&&!missing.has(b.id))continue;
          await new Promise<void>(resolve=>{
            if(window.requestIdleCallback)window.requestIdleCallback(()=>resolve(),{timeout:1000});
            else setTimeout(resolve,80);
          });
          if(disposed)return;
          c.resetTransform();c.clearRect(0,0,extent,extent);
          c.save();c.translate(gutter-b.x,gutter-b.y);
          paint(c);c.restore();
          const blob=await new Promise<Blob|null>(resolve=>tile.toBlob(resolve));
          if(blob&&!disposed)await store.put(address(b),new Response(blob));
        }
      }finally{tile.width=tile.height=0}
    }
  };
}
