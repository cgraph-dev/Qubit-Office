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

async function decode(surface:Surface){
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
