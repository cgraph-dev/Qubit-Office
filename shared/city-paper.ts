// Fixed EUR 100 lot. A 0.0001 change is one USD cent. No orders or ledger writes.
export function comparePaper(rows:Record<string,string|number|null>[],reported:number){
  const marks=rows.map(r=>/^\d+\.\d{4}$/.test(String(r.mark))?Number(String(r.mark).replace('.','')):NaN);
  if(!marks.every(m=>Number.isSafeInteger(m)&&m>0))return;
  const entry=marks.findIndex((_,i)=>i>=2&&marks[i-1]>marks[i-2]);
  const end=marks.length-1;
  if(entry<0||entry>=end)return;
  const stop=marks[entry]+1-40;
  const signal=marks.findIndex((m,i)=>i>entry&&m<=stop);
  const exit=signal<0?end:Math.min(end,signal+1);
  // One tick adverse slippage and one cent commission at each fill.
  const pnl=(i:number)=>marks[i]-marks[entry]-4;
  if(pnl(exit)!==reported)return;
  return {entry:rows[entry].day,exit:rows[exit].day,end:rows[end].day,stopped:pnl(exit),held:pnl(end),difference:pnl(exit)-pnl(end)};
}
