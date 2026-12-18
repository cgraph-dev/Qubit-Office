import {randomUUID} from 'node:crypto';
import {createServer} from 'node:http';
import type {AddressInfo} from 'node:net';

// Codex sends a Responses request without a generation bound. Apply the same
// model limits as direct drafts and serve exactly one local inference per turn.
export async function localResponses(model:string){
  const path='/'+randomUUID();
  const controller=new AbortController();
  let calls=0;
  const server=createServer(async(req,res)=>{
    if(req.url!==path+'/responses'||req.method!=='POST'||calls||req.headers.origin){
      res.writeHead(403).end();return;
    }
    try{
      const data:Buffer[]=[];
      let bytes=0;
      for await(const part of req){
        bytes+=part.length;
        if(bytes>1048576)throw Error('Request too large');
        data.push(part);
      }
      const {input,instructions}=JSON.parse(Buffer.concat(data).toString('utf8'));
      if(calls||!Array.isArray(input))throw Error('Invalid turn');
      calls++;
      const result=await fetch('http://127.0.0.1:8090/v1/responses',{
        method:'POST',redirect:'error',signal:controller.signal,headers:{'Content-Type':'application/json'},
        body:JSON.stringify({input,instructions,model,stream:true,store:false,
          max_output_tokens:1536,tools:[],chat_template_kwargs:{enable_thinking:false}})
      });
      if(!result.ok||!result.body)throw Error('Strata unavailable');
      res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});
      for await(const part of result.body)res.write(part);
      res.end();
    }catch{if(!res.headersSent)res.writeHead(502);res.end();}
  });
  await new Promise<void>((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  const {port}=server.address() as AddressInfo;
  return {url:'http://127.0.0.1:'+port+path,get calls(){return calls;},
    close(){controller.abort();server.close();server.closeAllConnections();}};
}
