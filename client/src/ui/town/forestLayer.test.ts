import { forestFootprint, forestReach, forestBounds, forestCacheBounds } from './forestBounds';
import { afterEach, expect, it, vi } from 'vitest';
import { forestLayer } from './forestLayer';

afterEach(() => vi.unstubAllGlobals());

it('keeps one job pending, rejects stale camera frames and releases images', () => {
  const postMessage = vi.fn(),
    terminate = vi.fn(),
    drawImage = vi.fn();
  const worker = { postMessage, terminate, onmessage: vi.fn() };
  vi.stubGlobal(
    'Worker',
    class {
      constructor() {
        return worker;
      }
    },
  );
  vi.stubGlobal('OffscreenCanvas', class {});
  vi.stubGlobal('createImageBitmap', vi.fn());
  const c = {
    canvas: { width: 980, height: 600 },
    drawImage,
    resetTransform: vi.fn(),
  } as unknown as CanvasRenderingContext2D;
  const m = { a: 0.5, d: 0.4, e: 0, f: 0 } as DOMMatrix;
  const layer = forestLayer([]);
  const sun={x:.5,y:.3,power:1,wet:false};
  expect(layer.draw(c, m, 1,sun)).toBe(false);
  expect(layer.draw(c, m, 1.02,sun)).toBe(false);
  expect(layer.draw(c, m, 1.04,sun)).toBe(false);
  expect(layer.draw(c, m, 1.06,sun)).toBe(false);
  expect(postMessage).toHaveBeenCalledTimes(2);
  const image = { close: vi.fn() };
  worker.onmessage({ data: { ...postMessage.mock.calls[1][0], image } });
  expect(layer.draw(c, m, 1.08,sun)).toBe(true);
  expect(drawImage).toHaveBeenCalledWith(image, 0, 0);
  expect(layer.draw(c,m,1.08,{...sun,x:-.5})).toBe(false);
  m.e = 21;
  expect(layer.draw(c, m, 1.1,sun)).toBe(false);
  expect(layer.draw(c, m, 1.12,sun)).toBe(false);
  expect(drawImage).toHaveBeenCalledTimes(1);
  layer.dispose();
  expect(image.close).toHaveBeenCalledOnce();
  expect(terminate).toHaveBeenCalledOnce();
});

it('retains the full windblown crown when the trunk is below the screen',()=>{
  const bounds=forestBounds(960,540,2,1.72,0,0,forestReach([{x:0,y:0,k:1.14,ax:18,ay:45,canvas:{width:36,height:48}}]));
  expect(bounds.y0).toBeLessThan(-14);
  expect(bounds.y1).toBeGreaterThan(540/1.72+45*1.14/.86);
  expect(bounds.x1).toBeGreaterThan(480+1.14*(18+.044*45));
});

it('includes the whole upright forest when the overview is baked at ground pitch',()=>{
  const trees=[
    {x:-140,y:-556,k:1.14/3,ax:54,ay:135,canvas:{width:108,height:144}},
    {x:2460,y:770,k:.79,ax:14,ay:45,canvas:{width:28,height:48}},
  ];
  for(const pitch of [.7,.86,1]){
    const box=forestCacheBounds(trees,pitch);
    for(const {x,y,k,ax,ay,canvas} of trees){
      expect(x-box.x-ax*k).toBeGreaterThanOrEqual(1);
      expect(y-box.y-ay*k/pitch).toBeGreaterThanOrEqual(1);
      expect(x-box.x+(canvas.width-ax)*k).toBeLessThan(box.width);
      expect(y-box.y+(canvas.height-ay)*k/pitch).toBeLessThan(box.height);
    }
  }
});

it('reserves the swaying crown and the shadow below the trunk at street pitch',()=>{
  const {width,rise,drop}=forestFootprint(36,48,45,1.14,.86);
  expect(width/2).toBeCloseTo((18+45*.044)*1.14);
  expect(rise).toBeCloseTo(45*1.14/.86);
  expect(drop).toBeCloseTo(3*1.14/.86);
  expect(forestFootprint(36,48,45,1.14,1).width).toBe(width);
});
