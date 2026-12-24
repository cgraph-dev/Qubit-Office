let tile: HTMLCanvasElement | null | undefined;
let atlas: HTMLImageElement | null = null;
let atlasLoading = false;
const atlasWaiters: (() => void)[] = [];

/** Build the exterior material on the GPU. The old atlas is intentionally a
 * fallback only. Its 148px meadow crop became visibly soft and tiled when the
 * map camera zoomed in. This material is generated at 1024px and uses smooth
 * value noise, directional blades and a soft sun gradient so the same tile
 * remains crisp at every camera scale. */
function gpuMeadowTile(): HTMLCanvasElement | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }) as WebGL2RenderingContext | null;
    if (!gl) return null;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error('terrain shader');
      return shader;
    };
    const vertex = compile(gl.VERTEX_SHADER, `#version 300 es
      in vec2 position; out vec2 uv;
      void main(){ uv=position*.5+.5; gl_Position=vec4(position,0.,1.); }`);
    const fragment = compile(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec2 uv; out vec4 color;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){v+=noise(p)*a;p*=2.02;a*=.5;} return v; }
      void main(){
        vec2 p=uv*18.; float n=fbm(p); float fine=fbm(p*4.8);
        vec3 base=mix(vec3(.08,.22,.13),vec3(.34,.58,.22),n);
        base=mix(base,vec3(.58,.73,.28),fine*.32);
        float light=dot(normalize(vec2(-.65,.76)),uv-.5)*.16;
        base+=light;
        vec2 cell=fract(uv*180.); float blade=smoothstep(.82,.98,cell.x)*smoothstep(.08,.86,cell.y);
        float bladeShade=smoothstep(.05,.42,cell.x)*(1.-smoothstep(.6,.95,cell.y));
        base=mix(base,vec3(.72,.86,.36),blade*.72);
        base=mix(base,vec3(.035,.14,.08),bladeShade*.38);
        float clump=smoothstep(.62,.86,fbm(uv*64.));
        base=mix(base,base*vec3(.72,.84,.68),clump*.22);
        float flower=step(.996,hash(floor(uv*420.)));
        base=mix(base,vec3(1.,.58,.72),flower);
        color=vec4(base,1.);
      }`);
    const program = gl.createProgram()!;
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('terrain link');
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(.2, .4, .24, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return canvas;
  } catch { return null; }
}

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
  const generated = gpuMeadowTile();
  if (generated) return (tile = generated);
  if (atlas) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    // Keep the authored pixel clusters crisp when WebGL is unavailable. The
    // previous filtered upscale turned this fallback into a blurred green
    // patch at maximum zoom, unlike the HQ interior materials.
    ctx.imageSmoothingEnabled = false;
    // Enhanced atlas grass tile. A large crop avoids the old low-resolution
    // turf texture while keeping the material repeatable and transparent-safe.
    ctx.drawImage(atlas, 0, 338, 148, 148, 0, 0, 1024, 1024);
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
