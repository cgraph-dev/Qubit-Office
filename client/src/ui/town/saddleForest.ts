import {canopyClearance} from './canopyClearance';

type Sprite={width:number;height:number;ax:number;ay:number};
type Tree={x:number;y:number;k:number;tree:Sprite};
type Tile={x:number;y:number;w:number;h:number};

// A later terrain cache can erase a crown even when the trunk is outside
// its fill. Transfer the whole sprite, including the shadow below the root.
export function saddleOwner(c:CanvasRenderingContext2D,path:Path2D,tile:Tile){
  const outside=canopyClearance(c,[{path,radius:1,solid:true}]);
  return ({x,y,k,tree}:Tree)=>{
    const left=x-tree.ax*k,top=y-tree.ay*k;
    const right=left+tree.width*k,bottom=top+tree.height*k;
    if(right<tile.x||left>tile.x+tile.w||bottom<tile.y||top>tile.y+tile.h)return 'summit';
    if(outside((left+right)/2,bottom,right-left,bottom-top))return 'summit';
    if(left<tile.x||right>tile.x+tile.w||top<tile.y||bottom>tile.y+tile.h)return 'edge';
    return 'saddle';
  };
}

// Reserve stems rather than full crowns so the tree line remains continuous.
// Only the second planting pass yields to established mountain trees.
export function stemClearance(established:Tree[]){
  const rows=new Map<number,Tree[]>();
  for(const entry of established){
    const row=Math.floor(entry.y/20);
    const group=rows.get(row)??[];
    group.push(entry);
    rows.set(row,group);
  }
  return (x:number,y:number,width:number)=>{
    const row=Math.floor(y/20);
    for(let i=row-1;i<=row+1;i++){
      for(const p of rows.get(i)??[]){
        const separation=Math.min(20,.22*(width+p.tree.width*p.k));
        if((p.x-x)**2+(p.y-y)**2<separation**2)return false;
      }
    }
    return true;
  };
}
