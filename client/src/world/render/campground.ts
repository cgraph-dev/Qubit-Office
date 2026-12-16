type C = CanvasRenderingContext2D;

// Anchor each caravan at the tyres. The same 64px drawing fits the back
// of the grounds and the larger campsite display without stretching.
export function caravan(c:C,x:number,y:number,paint:string){
  const ink='#302639',ivory='#ffefd2';
  c.save();
  c.translate(x,y);
  function r(u:number,v:number,w:number,h:number,color:string){
    c.fillStyle=color;c.fillRect(u,v,w,h);
  }
  r(0,-3,64,5,'#27253855');
  r(4,-8,55,4,ink);
  for(const a of [10,43]){
    r(a,-9,9,9,ink);r(a+2,-7,5,5,'#83939a');r(a+3,-6,2,2,ivory);
  }
  r(11,-38,11,6,ink);r(12,-37,9,4,'#a8b7b1');
  r(3,-34,54,27,ink);r(0,-30,60,21,ink);
  r(4,-32,51,24,ivory);r(2,-29,56,18,ivory);
  r(2,-16,56,6,paint);r(2,-12,56,1,'#291c414d');
  for(const u of [5,38]){
    r(u,-26,17,11,ink);r(u+1,-25,15,8,'#558599');
    r(u+2,-23,6,6,'#a5e1df');r(u+8,-25,1,9,ink);
    r(u,-16,17,1,'#ffb869');
  }
  r(24,-28,12,22,ink);r(25,-27,10,19,paint);
  r(27,-25,6,7,'#ffe39d');r(32,-15,2,2,ivory);
  r(23,-7,15,3,ink);r(22,-4,17,2,'#b28260');
  for(let i=0;i<10;i++)r(5+i*5,-30,5,i%2?3:4,i%2?ivory:paint);
  r(3,-10,3,2,'#ff5e49');r(53,-10,3,2,'#ffd663');
  c.restore();
}
