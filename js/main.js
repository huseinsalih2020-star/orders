$("#date").value=S.date;
$("#date").onchange=e=>{if(!e.target.value)return;flushAll();S.date=e.target.value;listen();if(S.mode==="p")listenP();render()};
$("#branch").innerHTML=BA.map(i=>`<option value="${i}">${esc(BR[i])}</option>`).join("");
$("#branch").value=S.branch;
$("#branch").onchange=e=>{S.branch=+e.target.value;try{localStorage.setItem("br",S.branch)}catch(x){}render()};
$("#lu").innerHTML=[ADM.n,...BA.map(i=>BR[i])].map(n=>`<option>${esc(n)}</option>`).join("");
$("#lp").addEventListener("keydown",e=>{if(e.key==="Enter")tryLogin()});
$("#th").textContent=document.documentElement.dataset.theme==="dark"?"☀️":"🌙";applyUser();render();
SB.auth.getSession().then(({data})=>{const m=data.session&&data.session.user.email;if(m)enter(m.split("@")[0])});

