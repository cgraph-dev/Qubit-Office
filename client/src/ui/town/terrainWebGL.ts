let tile: HTMLCanvasElement | null | undefined;
let atlas: HTMLImageElement | null = null;
let atlasLoading = false;
const atlasWaiters: (() => void)[] = [];

function requestAtlas() {
  if (atlas || atlasLoading) return;
  atlasLoading = true;
  const image = new Image();
  image.onload = () => { atlas = image; atlasLoading = false; tile = undefined; atlasWaiters.splice(0).forEach(resolve => resolve()); };
  image.onerror = () => { atlasLoading = false; atlasWaiters.splice(0).forEach(resolve => resolve()); };
  image.src = new URL('../../assets/city-terrain-sprite-atlas.png', import.meta.url).href;
}

/** Decode the enhanced atlas before the static coast tile is sliced. */
export function prepareTerrainAtlas(): Promise<void> {
  requestAtlas();
  if (atlas || !atlasLoading) return Promise.resolve();
  return new Promise(resolve => atlasWaiters.push(resolve));
}

/** Optional GPU material tile. It is decorative only and has a deterministic
 * Canvas fallback, so paths and hit testing never depend on WebGL support. */
export function terrainMaterialTile(): HTMLCanvasElement | null {
  requestAtlas();
  if (tile !== undefined) return tile;
  if (atlas) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;
    // Enhanced atlas grass tile. A large crop avoids the old low-resolution
    // turf texture while keeping the material repeatable and transparent-safe.
    ctx.drawImage(atlas, 0, 338, 148, 148, 0, 0, 512, 512);
    return (tile = canvas);
  }
  try {
    const canvas = document.createElement('canvas'); canvas.width=canvas.height=512;
    const gl = canvas.getContext('webgl2', { alpha:true, antialias:false }) as WebGL2RenderingContext | null;
    if (!gl) return (tile=null);
    const compile=(type:number,source:string)=>{const s=gl.createShader(type)!;gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error('terrain shader');return s;};
    const vs=compile(gl.VERTEX_SHADER,`#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`);
    const fs=compile(gl.FRAGMENT_SHADER,`#version 300 es\nprecision mediump float;in vec2 uv;out vec4 outColor;\nfloat n(vec2 p){return fract(sin(dot(p,vec2(41.7,289.3)))*43758.5);}\nvoid main(){vec2 p=uv*18.;float a=n(floor(p));float b=n(floor(p*2.7));float blade=step(.73,fract(p.x+p.y*.37))*step(.34,fract(p.y*1.7));vec3 c=mix(vec3(.12,.27,.19),vec3(.39,.61,.30),a*.45+b*.18);c+=vec3(.17,.18,.05)*blade;outColor=vec4(c,.20);}`);
    const program=gl.createProgram()!;gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('terrain link');
    const buf=gl.createBuffer()!;gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.useProgram(program);const loc=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);gl.viewport(0,0,512,512);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    return (tile=canvas);
  } catch { return (tile=null); }
}
