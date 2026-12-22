type Bounds={left:number;right:number;top:number;bottom:number};

export function overlaps(a:Bounds,b:Bounds){
  return a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
}

// One index per ground build. A canopy may cross several cell boundaries.
export function plantingSpace(){
  const buckets=new Map<string,Bounds[]>();
  return (bounds:Bounds)=>{
    const touched:Bounds[][]=[];
    for(let i=Math.floor(bounds.left/32);i<=Math.floor(bounds.right/32);i++){
      for(let j=Math.floor(bounds.top/32);j<=Math.floor(bounds.bottom/32);j++){
        const key=i+','+j;
        const row=buckets.get(key)??[];
        if(row.some(b=>overlaps(bounds,b)))return false;
        buckets.set(key,row);
        touched.push(row);
      }
    }
    for(const row of touched)row.push(bounds);
    return true;
  };
}
