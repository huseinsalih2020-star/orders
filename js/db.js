const SB_URL="https://jshrxaluhxtawlyuctkc.supabase.co",SB_KEY="sb_publishable_yb1SQ8weDHqCYbaJWSIBUw_lzdVStaw",DOM="orders.app";
const SB=supabase.createClient(SB_URL,SB_KEY);
const DL={save:async({filename,data})=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data]));a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}};
const subs=new Set();let rch=null,wasUp=false;
function ensureCh(){if(rch)return;rch=SB.channel("docs-live").on("postgres_changes",{event:"*",schema:"public",table:"docs"},p=>subs.forEach(s=>s.evt(p))).subscribe(st=>{if(st==="SUBSCRIBED"){if(wasUp)subs.forEach(s=>s.load());wasUp=true}})}
async function fetchAll(mk){const out=[];for(let f=0;;f+=1000){const{data,error}=await mk().order("path").range(f,f+999);if(error)throw error;out.push(...data);if(data.length<1000)break}return out}
function sub(match,fetch,emit,err){
  const m=new Map();let dead=false,t;
  const out=()=>{clearTimeout(t);t=setTimeout(()=>{if(!dead)emit([...m.values()])},60)};
  const s={async load(){try{const r=await fetch();m.clear();r.forEach(x=>m.set(x.path,x));if(!dead)emit([...m.values()])}catch(e){if(!dead&&err)err(e)}},
    evt(p){const n=p.new,o=p.old;if(p.eventType==="DELETE"){if(o&&m.delete(o.path))out();return}if(!n)return;if(match(n)){m.set(n.path,n);out()}else if(m.delete(n.path))out()}};
  subs.add(s);ensureCh();s.load();
  return()=>{dead=true;subs.delete(s)};
}
const snapOf=rows=>({docs:rows.map(r=>({id:r.path.slice(r.path.indexOf("/")+1),data:()=>r.data})),metadata:{fromCache:false}});
const mkQ=(c,w)=>{
  const ok=r=>r.coll===c&&w.every(([f,o,v])=>{const x=r.data&&r.data[f];return o==="=="?x===v:o===">="?x>=v:x<=v});
  const fetch=()=>fetchAll(()=>{let q=SB.from("docs").select("path,coll,data").eq("coll",c);w.forEach(([f,o,v])=>{const k="data->>"+f;q=o==="=="?q.eq(k,v):o===">="?q.gte(k,v):q.lte(k,v)});return q});
  return{where:(f,o,v)=>mkQ(c,[...w,[f,o,v]]),get:async()=>snapOf(await fetch()),onSnapshot:(cb,err)=>sub(ok,fetch,r=>cb(snapOf(r)),err)}};
function makeDb(){return{
  doc:p=>({
    async set(v){const{error}=await SB.from("docs").upsert({path:p,coll:p.split("/")[0],data:v,updated_at:new Date().toISOString()});if(error)throw error},
    async delete(){const{error}=await SB.from("docs").delete().eq("path",p);if(error)throw error},
    async get(){const{data,error}=await SB.from("docs").select("data").eq("path",p).maybeSingle();if(error)throw error;return data?data.data:null},
    async save(v,b){
      if(!b.exists){const{error}=await SB.from("docs").insert({path:p,coll:p.split("/")[0],data:v});if(!error)return true;if(error.code==="23505")return false;throw error}
      let q=SB.from("docs").update({data:v,updated_at:new Date().toISOString()}).eq("path",p);
      q=b.rev==null?q.is("data->>rev",null):q.eq("data->>rev",String(b.rev));
      const{data,error}=await q.select("path");if(error)throw error;return data.length>0},
    onSnapshot:(cb,err)=>sub(r=>r.path===p,async()=>{const{data,error}=await SB.from("docs").select("path,coll,data").eq("path",p);if(error)throw error;return data},r=>cb({exists:r.length>0,data:()=>r.length?r[0].data:null}),err)}),
  collection:c=>mkQ(c,[])}}
function startDb(){db=makeDb();listen();listenMeta()}
