type Feet = {x:number;y:number};
type Head = {visible:boolean;x:number;feetY:number};

// Use the same coordinates as the painted hit boxes, including seat and pose
// offsets. Copy at input time because the renderer mutates its head records.
export function paintedFeet(head?:Head):Feet|undefined {
  return head?.visible ? {x:head.x,y:head.feetY} : undefined;
}

export function actionTarget(origin:Feet, candidates:Iterable<{id:string;leaving:boolean}>,
  heads:ReadonlyMap<string,Head>, aimed?:{id?:string}) {
  let nearest=48*48;
  let chosen:{id:string;point:Feet}|undefined;
  for(const other of candidates){
    if(other.leaving || (aimed && aimed.id!==other.id))continue;
    const point=paintedFeet(heads.get(other.id));
    if(!point)continue;
    const d=(point.x-origin.x)**2+(point.y-origin.y)**2;
    if(d<=nearest){chosen={id:other.id,point};nearest=d}
  }
  return chosen;
}
