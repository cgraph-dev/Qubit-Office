import {watch,shared} from './city-inbox.mjs';
import assert from 'node:assert/strict';
const job={members:[{name:'Review'}],channel:'hall',outputs:[],state:'working'};
const team={guest:true,jobs:[job,{...job,channel:'dm/owner',brief:'private'}]};
assert.throws(()=>shared({...team,guest:false}));
let n=0;
const feed=watch('code',async(key,action)=>{
  if(action){assert.equal(action.kind,'join');return {token:'test'};}
  assert.equal(key,'test');
  if(++n===3)job.outputs=[{answer:'ready',receipt:'private'}];
  if(n===4)throw new TypeError('offline');
  if(n===5)job.withdrawnAt=12;
  if(n===6)throw Error('revoked');
  return team;
},async()=>{});
const next=async()=>JSON.parse((await feed.next()).value);
assert.equal((await next()).length,1);
assert.deepEqual((await next())[0].replies,['ready']);
assert.equal(n,3);
assert.deepEqual(await next(),{offline:true});
assert.deepEqual(await next(),[]);
await assert.rejects(next(),/revoked/);
console.log('Shared stream, deduplication, reconnect, withdrawal and revocation passed.');
