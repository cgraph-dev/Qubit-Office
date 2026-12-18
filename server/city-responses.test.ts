import {expect,it,vi} from 'vitest';
import {localResponses} from './city-responses';

it('restricts a Codex turn to one bounded Strata request without tools or inherited credentials',async()=>{
  const send=globalThis.fetch;
  const endpoint=await localResponses('local-test');
  const upstream=vi.fn(async (_url:string,_options:RequestInit)=>new Response('data: [DONE]\n\n'));
  vi.stubGlobal('fetch',upstream);
  try{
    const url=endpoint.url+'/responses';
    const options={method:'POST',headers:{authorization:'Bearer test'},body:JSON.stringify({
      model:'remote',input:[],instructions:'City',tools:[{name:'example'}],max_output_tokens:99999
    })};
    expect((await send(url,{...options,headers:{origin:'https://example.org'}})).status).toBe(403);
    expect(await (await send(url,options)).text()).toBe('data: [DONE]\n\n');
    expect((await send(url,options)).status).toBe(403);
    expect(endpoint.calls).toBe(1);
    expect(upstream).toHaveBeenCalledOnce();
    const [dest,forwarded]=upstream.mock.calls[0];
    expect(dest).toBe('http://127.0.0.1:8090/v1/responses');
    expect(forwarded.headers).toEqual({'Content-Type':'application/json'});
    expect(JSON.parse(String(forwarded.body))).toMatchObject({model:'local-test',tools:[],max_output_tokens:1536,store:false});
  }finally{vi.unstubAllGlobals();endpoint.close();}
});
