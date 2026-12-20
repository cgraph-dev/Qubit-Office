import {cityAmbient} from './weather';
import {skyLight} from '../../world/render/skyLight';
import type {DaylightMode} from '../../world/api';
import {h} from '../dom';

// A miniature of the council table lives inside the conversation.
export function councilTable(district?:{label:string;accent:string;tile:string}, mode:DaylightMode="auto"){
  const canvas=h('canvas',{attrs:{width:960,height:540,'aria-hidden':true}});
  const g=canvas.getContext('2d')!;
  const point=(x:number,y:number,z=0)=>[480+(x-y)*42,90+(x+y)*21-z] as const;
  function face(color:string,...points:(readonly [number,number])[]) {
    g.beginPath();
    for(const p of points) g.lineTo(...p);
    g.closePath();g.fillStyle=color;g.fill();
  }
  function box(x:number,y:number,z:number,w:number,d:number,height:number,top:string,l:string,r:string) {
    const a=point(x,y,z+height),b=point(x+w,y,z+height),c=point(x+w,y+d,z+height),e=point(x,y+d,z+height);
    face(l,e,c,point(x+w,y+d,z),point(x,y+d,z));
    face(r,b,c,point(x+w,y+d,z),point(x+w,y,z));
    face(top,a,b,c,e);
  }
  function paint() {
    const ambient=cityAmbient(mode);
    const night=ambient.night>.55;
    const sky=skyLight(ambient.solar);
    const sea=g.createLinearGradient(0,0,0,540);
    sea.addColorStop(0,sky.top);sea.addColorStop(.45,sky.horizon);sea.addColorStop(1,night?'#204966':'#279caa');
    g.fillStyle=sea;g.fillRect(0,0,960,540);
    for(let i=0;i<190;i++){
      g.fillStyle=i%3?'#aefff72e':'#ffdf9844';
      g.fillRect(i*317%960,i*113%540,5+i%29,2);
    }
    if(district) {
      g.fillStyle=district.accent;
      g.fillRect(0,0,960,56);
      g.fillStyle='#fff';
      g.font='bold 26px sans-serif';
      g.textAlign='center';
      g.fillText(district.label,480,37,880);
    }
    box(.1,.1,-38,10,10,27,'#f1bc86','#235265','#163b50');
    box(0,0,-12,10,10,12,'#ffdea2','#a86862','#694961');
    for(let x=0;x<10;x++)for(let y=0;y<10;y++){
      const path=x===5||y===5;
      box(x+.015,y+.015,0,.97,.97,1,path?'#fff1c3':(x+y)%2?(district?.tile??'#e8ae80'):(district?.accent??'#f1bc8e'),'#bf7957','#814859');
    }
    for(let i=0;i<5;i++){
      const x=i*2;
      box(x,0,0,2,.25,78,'#ffd688','#67374b','#513449');
      box(x+.25,.26,16,1.42,.04,48,'#ec9e64',night?'#ffcd70':'#83d2cd','#6f464a');
      box(x+.92,.30,16,.08,.04,48,'#77495b','#945759','#663748');
      box(0,x,0,.35,.35,76,'#ffc586','#c06c5b','#813f50');
      box(0,x,72,.5,2,8,'#fcaf71','#bc6456','#77384f');
      if(night)face('#ffd57b55',point(x+.25,.32),point(x+1.65,.32),point(x+2,3),point(x,3));
    }
    for(const [x,y] of [[1,1],[4,1],[1,4],[1,8],[8,1],[8,8],[3,9],[9,3]]){
      box(x,y,0,.7,.7,18,'#8e5643','#e68b5b','#af5e55');
      box(x+.27,y+.27,18,.16,.16,23,'#c18852','#985131','#693244');
      for(let i=0;i<7;i++){
        const angle=i*2*Math.PI/7;
        face(i%2?'#26896f':'#65ba74',point(x+.35,y+.35,45),point(x+.35+Math.cos(angle),y+.35+Math.sin(angle),32),
          point(x+.4+.6*Math.cos(angle+.6),y+.4+.6*Math.sin(angle+.6),49));
      }
    }
    for(const [x,y] of [[3,4],[3,6],[5,3],[6,3],[7,5],[5,7],[6,7]]){
      box(x,y,0,.68,.68,22,district?.tile??'#76bca6','#337e77','#264b5b');
    }
    box(4,4,0,2.7,2.7,34,'#c97e52','#784244','#593349');
    box(3.75,3.75,34,3.2,3.2,8,'#ffe5ab','#cf874d','#b3644e');
    box(4.6,4.6,42,1.2,1.2,3,'#fff7e2','#f5c69d','#c18d70');
  }
  paint();
  return canvas;
}
