const APP_VER="2026-12-17.1";
const ERRQ=[];let errN=0,lastMsg="",lastAt=0,logBusy=false;
function logErr(e,ctx){
  try{
    const msg=String((e&&e.message)||e||"").slice(0,300);
    if(!msg||errN>=20)return;
    const now=Date.now();if(msg===lastMsg&&now-lastAt<60000)return;lastMsg=msg;lastAt=now;errN++;
    console.error(ctx||"",e);
    ERRQ.push({ctx:String(ctx||"").slice(0,60),message:msg,stack:String((e&&e.stack)||"").slice(0,1500),page:location.pathname+" mode="+(window.S?S.mode:""),ua:navigator.userAgent.slice(0,200),ver:APP_VER});
    flushLog();
  }catch(_){}
}
async function flushLog(){
  if(logBusy||!ERRQ.length)return;
  try{
    logBusy=true;
    const s=await SB.auth.getSession(),email=s&&s.data&&s.data.session&&s.data.session.user.email;
    if(!email)return;
    const rows=ERRQ.splice(0).map(r=>({...r,user_email:email}));
    const{error}=await SB.from("error_log").insert(rows);
    if(error)console.warn("error_log:",error.message);
  }catch(_){}finally{logBusy=false}
}
async function showLog(){
  const box=document.getElementById("elogv");box.textContent="جارٍ التحميل…";
  try{const{data,error}=await SB.from("error_log").select("created_at,user_email,ctx,message,ver").order("created_at",{ascending:false}).limit(15);if(error)throw error;
    box.innerHTML=data.length?data.map(r=>`<div style="padding:6px 0;border-bottom:1px solid var(--bd)"><b>${esc(r.ctx||"")}</b> · ${esc((r.user_email||"").split("@")[0])} · ${esc(new Date(r.created_at).toLocaleString("ar-EG"))}<br>${esc(r.message)} <span style="color:var(--mu)">(${esc(r.ver||"")})</span></div>`).join(""):"لا توجد أخطاء مسجّلة ✓"}
  catch(e){box.textContent="تعذّر تحميل السجل. تأكد من تشغيل ملف supabase-error-log.sql"}
}
addEventListener("error",e=>logErr(e.error||e.message,"window"));
addEventListener("unhandledrejection",e=>logErr(e.reason,"promise"));
