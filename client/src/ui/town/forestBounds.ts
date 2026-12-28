// The forest is drawn upright. A crown rises by the horizontal scale even
// when the camera foreshortens the ground. Include wind at both extremes.
export function forestBounds(width:number,height:number,a:number,d:number,e:number,f:number){
  const reach=1.14; // largest ridge tree
  const side=Math.ceil((18+45*.044)*reach)+1;
  return {x0:-e/a-side,x1:(width-e)/a+side,
    y0:(-f-4*reach*a)/d,y1:(height-f+46*reach*a)/d};
}
