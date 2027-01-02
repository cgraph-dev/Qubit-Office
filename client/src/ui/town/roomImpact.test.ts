import {expect,it,vi,afterEach} from 'vitest';
import {RoomContacts,paintRoomActor,streetContact} from './roomImpact';
import {contactTime} from '../../audio/spells';

afterEach(()=>vi.restoreAllMocks());

function setup(){
  const canvas={} as HTMLCanvasElement;
  const reduced={checked:false};
  const contacts=new RoomContacts(canvas,reduced);
  const c={canvas,globalAlpha:1,save:vi.fn(),restore:vi.fn(),translate:vi.fn(),rotate:vi.fn(),
    getTransform:()=>({a:2,b:0,c:0,d:1.5,e:10,f:160})} as unknown as CanvasRenderingContext2D;
  const put=(id:string,x=10,seated=false)=>paintRoomActor(c,id,x,20,seated,()=>{});
  return {c,contacts,put,reduced};
}

it.each([false,true])('replies to the first in-range strike at contact (magic %s)',magic=>{
  const {contacts,put}=setup();
  put('guest');
  expect(contacts.strike({x:78,y:190},{x:49,y:149},1000,magic)?.id).toBe('guest');
  const at=1000+(magic?1000*contactTime:180);
  expect(contacts.current(at-1)).toBeUndefined();
  expect(contacts.current(at)?.text).toBeTruthy();
  contacts.begin();
  put('replacement');
  expect(contacts.current(at)).toBeUndefined();
  put('guest',25);
  expect(contacts.current(at+200)?.point.x).toBe(60);
  expect(contacts.current(at+2100)).toBeUndefined();
});

it('uses paint order on ties, rejects distant hits and only rotates the recipient',()=>{
  const {contacts,put,c,reduced}=setup();
  vi.spyOn(performance,'now').mockReturnValue(500);
  put('back');put('front');
  const aim={x:30,y:174};
  expect(contacts.strike({x:79,y:190},aim,0,false)).toBeUndefined();
  expect(contacts.strike({x:40,y:190},aim,0,false)?.id).toBe('front');
  put('back');
  expect(c.rotate).not.toHaveBeenCalled();
  put('front');
  expect(Math.abs(vi.mocked(c.rotate).mock.calls[0][0])).toBeGreaterThan(1.4);
  expect(c.restore).toHaveBeenCalledOnce();
  reduced.checked=true;
  put('front');
  expect(c.rotate).toHaveBeenCalledOnce();
  expect(contacts.current(500)?.text).toBeTruthy();
  contacts.cancel();
  expect(contacts.current(500)).toBeUndefined();
});

it('recoils at a desk without falling or transferring the response to another canvas',()=>{
  const {contacts,put,c}=setup();
  vi.spyOn(performance,'now').mockReturnValue(340);
  put('desk',10,true);
  contacts.strike({x:45,y:190},{x:30,y:175},0,false);
  put('desk',10,true);
  expect(Math.abs(vi.mocked(c.rotate).mock.calls[0][0])).toBeLessThan(.2);
  const other=setup();
  other.put('desk');
  expect(other.c.rotate).not.toHaveBeenCalled();
});

it('rotates only the struck outdoor actor, in local space, and clears on the next frame',()=>{
  const {c}=setup();
  const map={...c,canvas:{} as HTMLCanvasElement} as CanvasRenderingContext2D;
  const draw=vi.fn();
  const actor=(id:string)=>paintRoomActor(map,id,0,0,false,draw);
  streetContact(map,{id:'striker',age:.32,turn:0,fromX:720,targetX:690});
  actor('keeper');
  expect(map.rotate).not.toHaveBeenCalled();
  actor('striker');
  expect(vi.mocked(map.rotate).mock.calls[0][0]).toBeLessThan(-1.4);
  streetContact(map);
  actor('striker');
  expect(map.rotate).toHaveBeenCalledTimes(1);
  expect(draw).toHaveBeenCalledTimes(3);
});

it('unprojects a turning seat through the camera and paints contact behind its wearer',()=>{
  const canvas={} as HTMLCanvasElement;
  const calls:string[]=[];
  const camera={a:2,d:1.5,e:-120,f:-45} as DOMMatrix;
  const c={canvas,globalAlpha:1,save:vi.fn(),restore:vi.fn(),setTransform:vi.fn(),
    getTransform:()=>({a:0,b:3,c:-4,d:0,e:100,f:120})} as unknown as CanvasRenderingContext2D;
  const contact=vi.fn(()=>{calls.push('impact')});
  streetContact(c,{id:'kayak',age:.12,turn:0,fromX:95,targetX:106,camera,contact,still:true});
  paintRoomActor(c,'kayak',3,2,true,()=>calls.push('vest'),8,true);
  expect(contact).toHaveBeenCalledWith(106,116,true,true);
  expect(c.setTransform).toHaveBeenCalledWith(camera);
  expect(c.restore).toHaveBeenCalledOnce();
  expect(calls).toEqual(['impact','vest']);
});
