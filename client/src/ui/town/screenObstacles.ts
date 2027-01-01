type Bounds = Pick<DOMRect,'left'|'right'|'top'|'bottom'>;
type Entry = {-readonly [K in keyof Bounds]: number} & {order:number};
export type Obstacles = ScreenObstacles | readonly Bounds[];

// Screen pixels, independent of world zoom. Reuse storage between frames.
// A bubble can span several rows. Return the earliest inserted obstruction
// across them so stepping up past labels behaves exactly like Array.find.
export class ScreenObstacles {
  private readonly pool:Entry[]=[];
  private readonly rows:Entry[][]=[[]];
  private lastRow=0;
  length=0;

  reset(height:number){
    this.length=0;
    for(const row of this.rows)row.length=0;
    this.lastRow=Math.max(0,Math.floor(height/32));
    while(this.rows.length<=this.lastRow)this.rows.push([]);
  }

  private row(y:number){
    return Math.max(0,Math.min(this.lastRow,Math.floor(y/32)));
  }

  add(left:number,top:number,width:number,height:number){
    const order=this.length++;
    const entry=this.pool[order]??={left:0,right:0,top:0,bottom:0,order};
    entry.left=left;
    entry.right=left+width;
    entry.top=top;
    entry.bottom=top+height;
    const end=this.row(entry.bottom);
    for(let i=this.row(top);i<=end;i++)this.rows[i].push(entry);
  }

  push(rect:DOMRect){
    this.add(rect.left,rect.top,rect.width,rect.height);
  }

  first(left:number,top:number,right:number,bottom:number){
    let best:Entry|undefined;
    const end=this.row(bottom);
    for(let i=this.row(top);i<=end;i++){
      const row=this.rows[i];
      for(let j=0;j<row.length;j++){
        const r=row[j];
        if(best && r.order>=best.order)break;
        if(right>r.left && left<r.right && bottom>r.top && top<r.bottom){
          best=r;
          break;
        }
      }
    }
    return best;
  }
}

export function obstruction(boxes:Obstacles,left:number,top:number,right:number,bottom:number):Bounds|undefined{
  if(boxes instanceof ScreenObstacles)return boxes.first(left,top,right,bottom);
  return boxes.find(r=>right>r.left && left<r.right && bottom>r.top && top<r.bottom);
}
