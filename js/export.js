async function xlsxOf(ks,withRes){
  const ltr=t=>String(t).replace(/(\d)\s*([×_x*])\s*(\d)/g,"$1\u200E$2\u200E$3");
  const dmy=S.date.split("-").reverse().join("/");
  const wb=new ExcelJS.Workbook();wb.creator="تجميعة الأوردرات";wb.created=new Date();
  const ln={style:"thin",color:{argb:"FF8E9AAF"}},B={top:ln,left:ln,bottom:ln,right:ln};
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:c}});
  const head=(ws,r,vals)=>{const h=ws.getRow(r);h.values=vals;h.height=32;h.eachCell(c=>{c.font={bold:true,size:10,color:{argb:"FFFFFFFF"}};c.fill=fill("FF1F3A6E");c.alignment={horizontal:"center",vertical:"middle",wrapText:true};c.border=B})};
  const title=(ws,nc,t)=>{ws.mergeCells(1,1,1,nc);const c=ws.getCell(1,1);c.value=t;c.font={bold:true,size:14,color:{argb:"FF1F3A6E"}};c.alignment={horizontal:"center",vertical:"middle"};ws.getRow(1).height=28};
  const setup=(ws,nc,last)=>{ws.pageSetup={paperSize:9,orientation:"portrait",fitToPage:true,fitToWidth:1,fitToHeight:0,horizontalCentered:true,margins:{left:0.4,right:0.4,top:0.6,bottom:0.7,header:0.3,footer:0.3},printTitlesRow:"2:2",printArea:"A1:"+ws.getColumn(nc).letter+last};ws.headerFooter={oddFooter:"&Lتجميعة الأوردرات&C&P / &N&R"+dmy}};
  const notes=[],nm=new Map();
  ks.forEach(k=>{
    const rows=[];let dn=false;const sz=k===0;
    CAT[k].forEach(it=>{
      const DEF="صنية",PCS="بالقطعة",pc=isPiece(k,it.n),sOf=e=>pc?PCS:(e[2]||it.sz||DEF);
      const ents=BA.map(bi=>{const x=O[oid(S.date,k,bi)],e=x&&x.items[it.id];return e&&e[0]?e:null});
      const rk=s=>s===DEF?-1:(SZ.indexOf(s)<0?99:SZ.indexOf(s)),so=(a,b)=>rk(a)-rk(b)||a.localeCompare(b);
      const gs=sz?[...new Set(ents.filter(Boolean).map(sOf))].sort(so):[null];
      gs.forEach(gz=>{let t=0;
        const c=BA.map((bi,j)=>{const e=ents[j];if(!e||(sz&&sOf(e)!==gz))return null;const q=num(e[0]);t+=q;
          const n=sz?(e[1]||""):[e[2],e[1]].filter(Boolean).join(" · ");
          if(n){dn=true;const key=k+"|"+it.id+"|"+(gz||"")+"|"+n;let r=nm.get(key);if(!r){r={dept:D[k].n,item:ltr(it.n)+(sz&&gz&&gz!==DEF&&gz!==PCS?" ("+ltr(gz)+")":""),note:ltr(n),bs:[]};nm.set(key,r);notes.push(r)}r.bs.push(BR[bi]+" ("+fmt(q)+")")}
          return /^\s*\d+(\.\d+)?\s*$/.test(e[0])?q:e[0]});
        if(t>0)rows.push({n:ltr(it.n),sz:gz?ltr(gz):"—",c,t,g:it.g||""})});
    });
    if(!rows.length)return;
    const nb=BA.length,off=sz?3:2,nc=nb+off;
    const ws=wb.addWorksheet(D[k].n.slice(0,31),{views:[{rightToLeft:true,state:"frozen",xSplit:1,ySplit:2}]});
    ws.getColumn(1).width=26;if(sz)ws.getColumn(2).width=10;for(let i=off;i<=nc-1;i++)ws.getColumn(i).width=7.5;ws.getColumn(nc).width=9;
    title(ws,nc,D[k].n+" — تجميع الطلبات — \u2066"+dmy+"\u2069");
    head(ws,2,["الصنف",...(sz?["المقاس"]:[]),...BA.map(i=>BR[i]),"الإجمالي"]);
    let pg=null,zebra=0;
    rows.forEach(r=>{
      if(r.g&&r.g!==pg){const gr=ws.addRow([r.g]);ws.mergeCells(gr.number,1,gr.number,nc);const gc=gr.getCell(1);gc.font={bold:true,color:{argb:"FF8A4B00"}};gc.fill=fill("FFFFE9CC");gc.alignment={horizontal:"right",vertical:"middle"};gc.border=B;zebra=0}
      pg=r.g;
      const row=ws.addRow([r.n,...(sz?[r.sz]:[]),...r.c,r.t]);
      row.eachCell({includeEmpty:true},(c,ci)=>{c.border=B;c.font={size:11};c.alignment={vertical:"middle",horizontal:ci===1?"right":"center",wrapText:true};if(zebra%2)c.fill=fill("FFF3F6FB")});
      row.getCell(nc).font={bold:true,size:11};zebra++;
    });
    const last=ws.rowCount,tr=ws.addRow(["الإجمالي"]);
    for(let ci=off;ci<=nc;ci++){const L=ws.getColumn(ci).letter;let v=0;rows.forEach(r=>{const x=ci<nc?r.c[ci-off]:r.t;if(typeof x==="number")v+=x});tr.getCell(ci).value={formula:"SUM("+L+"3:"+L+last+")",result:v}}
    for(let ci=1;ci<=nc;ci++){const c=tr.getCell(ci);c.font={bold:true,size:12};c.border=B;c.fill=fill("FFFFD9A8");c.alignment={horizontal:ci===1?"right":"center",vertical:"middle"}}
    let lastRow=tr.number;
    if(dn){const nr=ws.addRow(["الملاحظات والمقاسات في شيت «الملاحظات»"]);ws.mergeCells(nr.number,1,nr.number,nc);nr.getCell(1).font={italic:true,size:10,color:{argb:"FF6B7280"}};nr.getCell(1).alignment={horizontal:"right"};lastRow=nr.number}
    setup(ws,nc,lastRow);
  });
  if(notes.length){
    const ws=wb.addWorksheet("الملاحظات",{views:[{rightToLeft:true,state:"frozen",ySplit:2}]});
    [14,26,20,44].forEach((w,i)=>ws.getColumn(i+1).width=w);
    title(ws,4,"الملاحظات والمقاسات — \u2066"+dmy+"\u2069");
    head(ws,2,["القسم","الصنف","الملاحظة / المقاس","الفروع (الكمية)"]);
    notes.forEach((r,i)=>{const row=ws.addRow([r.dept,r.item,r.note,r.bs.join("، ")]);row.eachCell({includeEmpty:true},c=>{c.border=B;c.font={size:11};c.alignment={vertical:"middle",horizontal:"right",wrapText:true};if(i%2)c.fill=fill("FFF3F6FB")})});
    setup(ws,4,ws.rowCount);
  }
  if(withRes){
    const ST={new:"جديد",wip:"قيد التنفيذ",ready:"جاهز",done:"تم التسليم"};
    const RL=Object.values(R).filter(r=>r.date===S.date&&!OFF.includes(r.branch)).sort((a,b)=>(a.t||0)-(b.t||0));
    if(RL.length){
      const ws=wb.addWorksheet("الحجوزات",{views:[{rightToLeft:true,state:"frozen",ySplit:2}]});
      [32,36,10,14].forEach((w,i)=>ws.getColumn(i+1).width=w);
      title(ws,4,"الحجوزات — \u2066"+dmy+"\u2069");
      head(ws,2,["المنتج","التفاصيل","السعر","الحالة"]);
      let first=true;
      BA.forEach(b=>{const L=RL.filter(r=>r.branch===b);if(!L.length)return;
        if(!first)ws.getRow(ws.rowCount).addPageBreak();first=false;
        const tot=L.reduce((a,r)=>a+num(r.price),0);
        const gr=ws.addRow(["فرع "+BR[b]+" — "+L.length+" حجز"+(tot?" — إجمالي "+fmt(tot)+" ج":"")]);ws.mergeCells(gr.number,1,gr.number,4);gr.height=24;
        const gc=gr.getCell(1);gc.font={bold:true,size:12,color:{argb:"FF8A4B00"}};gc.fill=fill("FFFFE9CC");gc.alignment={horizontal:"right",vertical:"middle"};gc.border=B;
        L.forEach((r,i)=>{const pr=parseFloat(r.price);const row=ws.addRow([ltr(r.product),ltr(r.details||""),isNaN(pr)?(r.price||""):pr,ST[r.status]||""]);
          row.eachCell({includeEmpty:true},(c,ci)=>{c.border=B;c.font={size:11};c.alignment={vertical:"middle",horizontal:ci>=3?"center":"right",wrapText:true};if(i%2)c.fill=fill("FFF3F6FB")})});
      });
      setup(ws,4,ws.rowCount);
    }
  }
  if(!wb.worksheets.length)return null;
  return await wb.xlsx.writeBuffer();
}
function loadXlsx(){const U=["vendor/exceljs-4.4.0.min.js","https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js","https://unpkg.com/exceljs@4.4.0/dist/exceljs.min.js"];
  return U.reduce((p,u)=>p.catch(()=>new Promise((ok,no)=>{const e=document.createElement("script");e.src=u;e.integrity="sha384-Pqp51FUN2/qzfxZxBCtF0stpc9ONI6MYZpVqmo8m20SoaQCzf+arZvACkLkirlPz";e.crossOrigin="anonymous";e.onload=()=>typeof ExcelJS!=="undefined"?ok():no();e.onerror=no;document.head.appendChild(e)})),Promise.reject())}
async function dl(ks,name,res){
  if(typeof ExcelJS==="undefined"){try{await loadXlsx()}catch(e){toast("تعذّر تحميل مكتبة Excel");return}}
  try{const b=await xlsxOf(ks,res);if(!b){toast("لا توجد طلبات للتصدير");return}
    await DL.save({filename:name+"_"+S.date+".xlsx",data:b});
  }catch(e){logErr(e,"export");toast("لم يتم الحفظ")}}
