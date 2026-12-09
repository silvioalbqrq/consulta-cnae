/* Consulta CNAE — logica da pagina (extraido do index.html inline). */
const {TAB,norm,soDig,fmtC,extractCnaes,splitSections,companyInfo,rateFor,verdictFor}=CNAELogic;
const BRL=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let DATA=[],BASE={},st="",anexos=new Set(),div="",frOnly=false,meiOnly=false,limit=60;
const toast=document.getElementById("toast");
function showToast(msg){toast.textContent=msg;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2200);anunciar(msg);}

/* Região viva única (role="status"): acumula avisos num intervalo curto. */
let anunciosPendentes=[],timerAnuncio=null;
function anunciar(msg){
  if(!msg)return;
  const el=document.getElementById("anuncio");
  if(!el)return;
  anunciosPendentes.push(msg);
  clearTimeout(timerAnuncio);
  timerAnuncio=setTimeout(()=>{
    const texto=anunciosPendentes.join(" ");
    anunciosPendentes=[];
    el.textContent="";
    setTimeout(()=>{el.textContent=texto;},60);
  },350);
}

function applyFromURL(){
  const p=new URLSearchParams(location.search);
  if(p.get("q"))document.getElementById("q").value=p.get("q");
  if(["","OPTANTE","AMBIGUO","VEDADO"].includes(p.get("st")))st=p.get("st");
  if(p.get("anexo"))p.get("anexo").split(",").filter(a=>TAB[a]).forEach(a=>anexos.add(a));
  if(/^\d{2}$/.test(p.get("div")||""))div=p.get("div");
  if(p.get("fr")==="1")frOnly=true;
  if(p.get("mei")==="1")meiOnly=true;
}

function boot(cls,mini){
  DATA=cls||[];BASE=mini||{};
  applyFromURL();
  const c=s=>DATA.filter(x=>x.status===s).length;
  const m=DATA.filter(x=>x.mei==="SIM").length;
  kT.textContent=DATA.length;kO.textContent=c("OPTANTE");kA.textContent=c("AMBIGUO");kV.textContent=c("VEDADO");kM.textContent=m;
  nAll.textContent=DATA.length;nO.textContent=c("OPTANTE");nA.textContent=c("AMBIGUO");nV.textContent=c("VEDADO");nM.textContent=m;
  const an=["I","II","III","IV","V"];
  fAnexo.innerHTML=an.map(a=>{const n=DATA.filter(x=>(x.anexos||"").split(",").includes(a)).length;return '<label class="fitem"><input type="checkbox" value="'+a+'"'+(anexos.has(a)?" checked":'')+'> Anexo '+a+' <span class="n">'+n+'</span></label>';}).join("");
  fAnexo.querySelectorAll("input").forEach(i=>i.addEventListener("change",()=>{anexos=new Set([...fAnexo.querySelectorAll("input:checked")].map(x=>x.value));limit=60;render();}));
  const divs=[...new Set(DATA.map(x=>x.divisao))].sort();
  fDiv.innerHTML='<option value="">Todas as divisões</option>'+divs.map(d=>'<option value="'+d+'"'+(div===d?" selected":'')+'>Divisão '+d+'</option>').join("");
  if(st){const r=document.querySelector('#fStatus input[value="'+st+'"]');if(r)r.checked=true;}
  document.querySelectorAll(".kpi").forEach(x=>x.classList.toggle("on",x.dataset.k===st||(st===""&&x.dataset.k==="")||(meiOnly&&x.dataset.k==="MEI")));
  if(frOnly)fR.checked=true;
  if(meiOnly)fMEI.checked=true;
  render();
}

rcount.innerHTML='<div class="skel" style="width:120px"></div><div class="skel" style="width:200px"></div>';
if(window.RADAR_DATA&&window.RADAR_DATA.length){boot(window.RADAR_DATA,window.RADAR_BASE||{});}
else{rcount.textContent="Erro ao carregar dados. Abra via servidor HTTP.";}
/* Service worker ocioso (pos-load): offline e extra, nao compete com a base. */
if("serviceWorker" in navigator&&location.protocol!=="file:"){
  const registrarSW=()=>{
    if("requestIdleCallback" in window)window.requestIdleCallback(()=>navigator.serviceWorker.register("sw.js").catch(()=>{}),{timeout:4000});
    else setTimeout(()=>navigator.serviceWorker.register("sw.js").catch(()=>{}),1500);
  };
  if(document.readyState==="complete")registrarSW();
  else window.addEventListener("load",registrarSW,{once:true});
}

function pill(s){if(s==="DESATIVADA")return '<span class="pill p-des">DESATIVADA</span>';if(s==="OPTANTE")return '<span class="pill p-ok">OPTANTE</span>';if(s==="VEDADO")return '<span class="pill p-bad">VEDADO</span>';return '<span class="pill p-amb">AMBÍGUO</span>';}
function revBadge(x){return x&&x.revisar?' <span class="pill p-rev" title="Classificação por regra — confirme antes de concluir">VALIDAR</span>':"";}

function buscaTexto(q){
  const d=soDig(q);
  if(d.length>=2&&/\d/.test(q))return DATA.filter(x=>x.id.includes(d));
  if(q.length<2)return DATA;
  const SIN={venda:"comercio",carro:"veiculo",advocacia:"advocat",ti:"tecnologia",software:"programa",medico:"medic"};
  const termos=q.split(/\s+/).map(t=>SIN[t]||t);
  return DATA.map(x=>{const b=BASE[x.id];const h=norm(x.descricao+" "+(((b&&(b.a||b.ativ))||[]).join(" ")));let s=0;const ok=termos.every(t=>{if(h.includes(t)){s+=t.length;return true;}return false;});return ok?{x,s}:null;}).filter(Boolean).sort((a,b)=>b.s-a.s).map(o=>o.x);
}

function filtrados(){
  const q=norm(document.getElementById("q").value.trim());
  let arr=buscaTexto(q);
  if(st)arr=arr.filter(x=>x.status===st);
  if(anexos.size)arr=arr.filter(x=>(x.anexos||"").split(",").some(a=>anexos.has(a)));
  if(div)arr=arr.filter(x=>x.divisao===div);
  if(frOnly)arr=arr.filter(x=>x.fatorR==="SIM");
  if(meiOnly)arr=arr.filter(x=>x.mei==="SIM");
  return arr;
}

function render(){
  const arr=filtrados();
  rcount.innerHTML="<b>"+arr.length+"</b> resultado(s)";
  tb.innerHTML=arr.slice(0,limit).map(x=>'<tr data-id="'+esc(x.id)+'" tabindex="0"><td class="mono" data-label="CNAE">'+esc(x.cnae)+'</td><td data-label="Descrição">'+esc(x.descricao)+'<div class="divisao-txt">Divisão '+esc(x.divisao)+'</div></td><td data-label="Situação">'+pill(x.status)+revBadge(x)+'</td><td data-label="Anexos">'+(x.anexos?x.anexos.split(",").map(a=>'<span class="tag">'+esc(a)+'</span>').join(" "):"—")+'</td><td data-label="Fator R">'+(x.fatorR==="SIM"?"Sim":"—")+'</td><td data-label="MEI">'+(x.mei==="SIM"?'<span class="pill p-mei">MEI</span>':"—")+'</td></tr>').join("")||'<tr><td colspan="6"><div class="empty">Nenhum resultado. Ajuste a busca ou limpe os filtros.</div></td></tr>';
  btnMore.style.display=arr.length>limit?"block":"none";
  btnMore.textContent="Mostrar mais ("+(arr.length-limit)+" restantes)";
  tb.querySelectorAll("tr[data-id]").forEach(r=>{r.addEventListener("click",()=>openD(r.dataset.id));r.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openD(r.dataset.id);}});});
  anunciar(arr.length+" resultado(s).");
}

function openD(id){
  const x=DATA.find(v=>v.id===id);if(!x)return;
  const b=BASE[id],notas=b?((b.obs||b.o)||[]).slice(0,2):[];
  const ocups=(x.mei_ocup||[]).filter(Boolean);
  dCode.textContent=x.cnae+" · Divisão "+x.divisao;dDesc.textContent=x.descricao;dPill.innerHTML=pill(x.status)+revBadge(x)+(x.mei==="SIM"?' <span class="pill p-mei">MEI</span>':"");
  let html='<div class="kv"><b>Anexos</b><span>'+esc(x.anexos&&x.anexos!=="?"?x.anexos:(x.status==="VEDADO"?"— (vedado)":x.status==="DESATIVADA"?"—":"— (a validar)"))+'</span><b>Fator R</b><span>'+(x.fatorR==="SIM"?"Sim — folha ÷ receita ≥ 28% → III, senão V":"Não")+'</span><b>Base legal</b><span>'+esc(x.base||"—")+'</span><b>Motivo</b><span>'+esc(x.motivo)+' ('+esc(x.origem)+')</span></div>';
  if(x.fatorR==="SIM")html+='<div class="alert y"><b>Ambíguo / Fator R.</b> Calcule na seção Simulador.</div>';
  if(x.status==="AMBIGUO"&&x.fatorR!=="SIM")html+='<div class="alert y"><b>Ambíguo — Anexo VII.</b> A opção é aceita com declaração de que a empresa não exerce a parte impeditiva.</div>';
  if(x.status==="VEDADO")html+='<div class="alert r"><b>Vedado</b> ('+((x.base||"").includes("Anexo VI")?"Anexo VI, Res. CGSN 140/2018":"art. 17, LC 123/2006")+'). Sem anexo.</div>';
  if(x.revisar)html+='<div class="alert y"><b>Classificação a validar.</b> Esta linha veio de regra por divisão, não de revisão individual — confirme o enquadramento.</div>';
  if(x.status==="DESATIVADA")html+='<div class="alert y"><b>Código 2.2 desativado.</b> Use o correspondente.</div>';
  if(x.mei==="SIM")html+='<div class="alert y"><b>Permite MEI</b> (Anexo XI, Res. CGSN 140/2018)'+(x.mei_iss?' · ISS no DAS: <b>'+(x.mei_iss==="S"?"sim":"não")+'</b>':"")+'.'+(ocups.length?'<br><b>Ocupações:</b> '+esc(ocups.join(" · ")):"")+'</div>';
  if(notas.length)html+='<div style="margin-top:10px;color:var(--muted)"><b>Notas IBGE</b><br>'+notas.map(esc).join("<br>")+'</div>';
  const primAnexo=(x.anexos||"").split(",").find(a=>TAB[a]);
  if(primAnexo)html+='<div style="margin-top:14px"><button class="btn" type="button" data-acao="preencher-anexo" data-anexo="'+esc(primAnexo)+'">Preencher anexo no simulador ↓</button></div>';
  dBody.innerHTML=html;
  const dlg=document.getElementById("drawer");
  if(!dlg.open)dlg.showModal();
}

function fillAnexo(a){if(!TAB[a])return;anexoEl.value=a;calc(true);showToast("Anexo "+a+" preenchido no simulador");}

function closeD(){const dlg=document.getElementById("drawer");if(dlg.open)dlg.close();}
document.getElementById("dClose").addEventListener("click",closeD);
/* Light dismiss sem closedby (ex.: Safari): so fecha se o clique comeca e termina fora. */
if(!("closedBy" in HTMLDialogElement.prototype)){
  const dlg=document.getElementById("drawer");
  let pressedOutside=false;
  const outside=e=>{const r=dlg.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
  dlg.addEventListener("pointerdown",e=>{pressedOutside=outside(e);});
  dlg.addEventListener("pointerup",e=>{if(pressedOutside&&outside(e))dlg.close();});
}
/* Acoes dos conteudos gerados (sem onclick inline). */
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-acao]");
  if(!b)return;
  if(b.dataset.acao==="preencher-anexo")fillAnexo(b.dataset.anexo);
  else if(b.dataset.acao==="abrir-ficha")openD(b.dataset.id);
  else if(b.dataset.acao==="imprimir-analise")window.print();
});

let t=null;q.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(()=>{limit=60;render();updateURL();},130);});
document.getElementById("formBuscaTopo").addEventListener("submit",e=>{e.preventDefault();limit=60;render();updateURL();});

const cq=document.getElementById("cq"),cqOut=document.getElementById("cqOut");
function consultar(){
  const qv=norm(cq.value.trim());
  if(!qv){cqOut.innerHTML="";return;}
  const d=soDig(qv),arr=buscaTexto(qv);
  const x=arr.find(v=>v.id===d)||(d.length>=5?arr.find(v=>v.id.startsWith(d)):null);
  if(x){
    cqOut.innerHTML='<div style="border:1.5px solid var(--line);border-radius:10px;padding:12px">'+
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="mono">'+esc(x.cnae)+'</span>'+pill(x.status)+revBadge(x)+(x.mei==="SIM"?'<span class="pill p-mei">MEI</span>':"")+'</div>'+
      '<div style="margin:6px 0 10px;font-weight:600">'+esc(x.descricao)+'</div>'+
      '<div class="kv" style="margin:0"><b>Anexos</b><span>'+esc(x.anexos||"—")+'</span><b>Fator R</b><span>'+(x.fatorR==="SIM"?"Sim — folha ÷ receita ≥ 28% → III, senão V":"Não")+'</span><b>Base legal</b><span>'+esc(x.base||"—")+'</span><b>Motivo</b><span>'+esc(x.motivo)+'</span></div>'+
      '<div style="margin-top:10px"><button class="btn ghost" type="button" data-acao="abrir-ficha" data-id="'+esc(x.id)+'">Ver ficha completa</button></div></div>';
    anunciar("CNAE "+x.cnae+": "+x.status+".");
    return;
  }
  if(!arr.length){cqOut.innerHTML='<div class="empty">Nenhum CNAE ou atividade encontrada. Tente outro termo.</div>';anunciar("Nenhum CNAE encontrado para a consulta.");return;}
  cqOut.innerHTML='<div style="font-size:12.5px;color:var(--muted);margin-bottom:6px"><b>'+arr.length+'</b> resultado(s) — clique para abrir a ficha:</div>'+
    arr.slice(0,6).map(v=>'<button class="btn ghost" type="button" data-acao="abrir-ficha" data-id="'+esc(v.id)+'" style="display:flex;width:100%;justify-content:space-between;gap:10px;margin:4px 0;text-align:left"><span><span class="mono">'+esc(v.cnae)+'</span> · '+esc(v.descricao)+'</span>'+pill(v.status)+'</button>').join("");
  anunciar(arr.length+" resultado(s) para a consulta.");
}
document.getElementById("cqForm").addEventListener("submit",e=>{e.preventDefault();consultar();});

document.querySelectorAll(".kpi").forEach(k=>k.addEventListener("click",()=>{
  document.querySelectorAll(".kpi").forEach(x=>{x.classList.remove("on");x.setAttribute("aria-pressed","false");});
  k.classList.add("on");k.setAttribute("aria-pressed","true");
  if(k.dataset.k==="MEI"){st="";meiOnly=true;document.querySelector('#fStatus input[value=""]').checked=true;fMEI.checked=true;}
  else{st=k.dataset.k;meiOnly=false;fMEI.checked=false;document.querySelector('#fStatus input[value="'+st+'"]').checked=true;}
  limit=60;render();updateURL();
}));
fStatus.addEventListener("change",e=>{st=e.target.value;document.querySelectorAll(".kpi").forEach(x=>{x.classList.toggle("on",x.dataset.k===st);x.setAttribute("aria-pressed",x.dataset.k===st?"true":"false");});limit=60;render();updateURL();});
fDiv.addEventListener("change",e=>{div=e.target.value;limit=60;render();updateURL();});
fR.addEventListener("change",e=>{frOnly=e.target.checked;limit=60;render();updateURL();});
fMEI.addEventListener("change",e=>{meiOnly=e.target.checked;document.querySelectorAll(".kpi").forEach(x=>{const on=meiOnly?x.dataset.k==="MEI":x.dataset.k===st;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on?"true":"false");});limit=60;render();updateURL();});
btnMore.onclick=()=>{limit+=120;render();};
btnClear.onclick=()=>{st="";anexos.clear();div="";frOnly=false;meiOnly=false;q.value="";fDiv.value="";fR.checked=false;fMEI.checked=false;document.querySelector('#fStatus input[value=""]').checked=true;fAnexo.querySelectorAll("input").forEach(i=>i.checked=false);document.querySelectorAll(".kpi").forEach((x,i)=>{x.classList.toggle("on",i===0);x.setAttribute("aria-pressed",i===0?"true":"false");});limit=60;render();history.replaceState(null,"",""+location.pathname);};
const celCsv=v=>{let s=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
btnCsv.onclick=()=>{
  const arr=filtrados();
  const rows=[["cnae","descricao","divisao","status","anexos","fatorR","base_legal","mei","mei_iss","mei_ocupacoes","motivo"]];
  for(const x of arr)rows.push([x.cnae,x.descricao,x.divisao,x.status,x.anexos,x.fatorR,x.base||"",x.mei||"",x.mei_iss||"",(x.mei_ocup||[]).join(" | "),x.motivo||""].map(celCsv));
  const csv=rows.map(r=>r.join(";")).join("\r\n");
  const d=new Date();const iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download=`consulta-cnae-${iso}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
};
btnShare.onclick=()=>{
  const p=new URLSearchParams();
  const q=document.getElementById("q").value.trim();if(q)p.set("q",q);
  if(st)p.set("st",st);
  if(anexos.size)p.set("anexo",[...anexos].join(","));
  if(div)p.set("div",div);
  if(frOnly)p.set("fr","1");
  if(meiOnly)p.set("mei","1");
  const url=location.origin+location.pathname+(p.size?"?"+p:"");
  navigator.clipboard.writeText(url).then(()=>showToast("Link copiado!")).catch(()=>showToast("Não foi possível copiar o link automaticamente."));
};
function updateURL(){
  const p=new URLSearchParams();
  const q=document.getElementById("q").value.trim();if(q)p.set("q",q);
  if(st)p.set("st",st);
  if(anexos.size)p.set("anexo",[...anexos].join(","));
  if(div)p.set("div",div);
  if(frOnly)p.set("fr","1");
  if(meiOnly)p.set("mei","1");
  history.replaceState(null,"",location.pathname+(p.size?"?"+p:""));
}

function calc(anunciarResult){
  const num=el=>{let v=String(el.value).replace(/[R$\s]/g,"");if(v.includes(",")&&v.includes("."))v=v.replace(/\./g,"").replace(",",".");else if(v.includes(","))v=v.replace(",",".");const n=parseFloat(v);return Math.max(0,Number.isFinite(n)?n:0);};
  const rbt=num(rbtEl),mes=num(mesEl),fol=num(folhaEl),an=anexoEl.value;
  if(rbt>4800000){out.innerHTML="<b>Fora do Simples Nacional</b> — RBT12 acima de "+BRL(4800000)+". O simulador não se aplica.";if(anunciarResult)anunciar("Fora do Simples Nacional: RBT12 acima do teto.");return;}
  const r=rateFor(an,rbt);if(!r){out.textContent="—";return;}
  let ex="";
  if(an==="V"&&rbt>0){const fr=fol/rbt;ex=" · Fator R "+(fr*100).toFixed(1)+"% "+(fr>=.28?"→ sugere III":"→ fica no V");}
  out.innerHTML="Anexo <b>"+esc(an)+"</b> · nominal "+r.f[1]+"% − "+BRL(r.f[2])+" · <b>efetiva "+r.ef.toFixed(2)+"%</b> · DAS ≈ <b>"+BRL(mes*r.ef/100)+"</b>"+ex+(an==="IV"?" · +CPP fora":"");
  if(anunciarResult)anunciar("Anexo "+an+": alíquota efetiva "+r.ef.toFixed(2)+"%.");
}
const rbtEl=document.getElementById("rbt"),mesEl=document.getElementById("mes"),folhaEl=document.getElementById("folha"),anexoEl=document.getElementById("anexo");
let cT=null;
[rbtEl,mesEl,folhaEl].forEach(el=>el.addEventListener("input",()=>{clearTimeout(cT);cT=setTimeout(()=>calc(true),300);}));
anexoEl.addEventListener("change",()=>calc(true));
calc(false);

/* ===== Analisador de arquivo (PDF / imagem / TXT) ===== */
function loadScriptOnce(src,integrity){
  return new Promise((res,rej)=>{
    if([...document.scripts].some(s=>s.src===src||s.getAttribute("src")===src))return res();
    const s=document.createElement("script");s.src=src;
    if(integrity){s.integrity=integrity;s.crossOrigin="anonymous";}
    s.onload=res;s.onerror=()=>rej(new Error("Falha ao carregar "+src));document.head.appendChild(s);
  });
}
function setProg(t){document.getElementById("aprog").textContent=t||"";}
function byId7(d){return DATA.find(v=>v.id===d);}
async function textFromPdf(buf){
  if(typeof pdfjsLib==="undefined")await loadScriptOnce("pdf.min.js?v=20261209a");
  if(pdfjsLib.GlobalWorkerOptions&&!pdfjsLib.GlobalWorkerOptions.workerSrc)pdfjsLib.GlobalWorkerOptions.workerSrc="pdf.worker.min.js?v=20261209a";
  const pdf=await pdfjsLib.getDocument({data:buf,isEvalSupported:false}).promise;
  let txt="";
  const n=Math.min(pdf.numPages,10);
  for(let p=1;p<=n;p++){
    const pg=await pdf.getPage(p);
    const tc=await pg.getTextContent();
    txt+=tc.items.map(i=>i.str).join("\n")+"\n";
  }
  if(txt.trim().length<50){
    txt="";
    for(let p=1;p<=n;p++){
      setProg("OCR da página "+p+" de "+n+"…");
      const pg=await pdf.getPage(p);
      const vp=pg.getViewport({scale:2});
      const cv=document.createElement("canvas");cv.width=vp.width;cv.height=vp.height;
      await pg.render({canvasContext:cv.getContext("2d"),viewport:vp}).promise;
      const blob=await new Promise(r=>cv.toBlob(r,"image/png"));
      txt+=await textFromImage(blob)+"\n";
    }
  }
  return txt;
}
async function textFromImage(file){
  setProg("Carregando OCR (primeira vez demora um pouco)…");
  if(typeof Tesseract==="undefined")await loadScriptOnce("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js","sha384-GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F");
  const r=await Tesseract.recognize(file,"por",{logger:pg=>{if(pg.status==="recognizing text")setProg("Lendo imagem… "+Math.round((pg.progress||0)*100)+"%");}});
  return (r&&r.data&&r.data.text)||"";
}
function analyzeText(text,fname){
  const codes=extractCnaes(text,byId7);
  const box=document.getElementById("aout");
  if(!codes.length){box.innerHTML='<div class="verdict warn"><b class="t">Nenhum CNAE encontrado</b> em '+esc(fname)+'. Verifique se o arquivo contém códigos no formato 00.00-0-00.</div>';setProg("");anunciar("Nenhum CNAE encontrado no arquivo.");return;}
  const {iP,iS}=splitSections(text);
  const info=companyInfo(text);
  const rows=codes.map(c=>{
    const x=byId7(c.raw);
    const papel=(iS>=0&&c.pos>iS)?"Secundária":((iP>=0&&c.pos>iP)?"Principal":"Identificada");
    return {cnae:c.raw,papel,x};
  });
  const v=verdictFor(rows);
  let html='<div class="noprint" style="text-align:right;margin-bottom:8px"><button class="btn ghost" type="button" data-acao="imprimir-analise">🖨️ Imprimir análise</button></div>';
  html+='<div class="verdict '+v.cls+'"><b class="t">'+v.ico+" "+(info.razao?esc(info.razao)+" ":"")+(info.cnpj?"· "+esc(info.cnpj):"")+'</b><br>'+v.txt;
  if(v.anx.length&&!v.ved.length)html+='<br>Anexo(s) da empresa: <b>'+esc(v.anx.join(", "))+"</b> "+v.anx.map(a=>'<button class="btn" type="button" data-acao="preencher-anexo" data-anexo="'+esc(a)+'" style="padding:4px 10px;font-size:12px;margin:2px">Simular '+esc(a)+"</button>").join("");
  if(v.anx.length>1)html+="<br><small>Receitas de anexos diferentes são segregadas e calculadas separadamente.</small>";
  if(v.meiTxt)html+="<br>"+v.meiTxt;
  html+="</div>";
  html+='<table class="minitab"><thead><tr><th>CNAE</th><th>Papel</th><th>Descrição</th><th>Situação</th><th>Anexo</th><th>Base legal</th><th>MEI</th></tr></thead><tbody>'
    +rows.map(r=>"<tr><td class=\"mono\">"+esc(fmtC(r.cnae))+"</td><td>"+esc(r.papel)+"</td><td>"+(r.x?esc(r.x.descricao):"<i>não encontrado</i>")+"</td><td>"+(r.x?pill(r.x.status)+revBadge(r.x):"—")+"</td><td>"+(r.x&&r.x.anexos&&r.x.anexos!=="?"?esc(r.x.anexos):"—")+"</td><td><small>"+(r.x&&r.x.base?esc(r.x.base):"—")+"</small></td><td>"+(r.x&&r.x.mei==="SIM"?"Sim":"—")+"</td></tr>").join("")+"</tbody></table>";
  box.innerHTML=html;setProg("");anunciar("Análise concluída: "+codes.length+" CNAE(s) encontrado(s).");
  document.getElementById("printDate").textContent="Emitido em "+new Date().toLocaleString("pt-BR")+(info.razao?" · "+info.razao:"")+(info.cnpj?" · "+info.cnpj:"");
}
async function handleFile(f){
  if(!f)return;
  if(!DATA.length){setProg("Aguarde o carregamento da base e tente de novo.");return;}
  const MAXB=15*1024*1024;
  if(f.size&&f.size>MAXB){setProg("");document.getElementById("aout").innerHTML='<div class="verdict warn"><b class="t">Arquivo muito grande</b><br>Limite de 15 MB — comprima o PDF/imagem ou envie um TXT com os CNAEs.</div>';return;}
  const name=(f.name||"arquivo").toLowerCase();
  setProg("Lendo "+f.name+"…");
  document.getElementById("aout").innerHTML="";
  try{
    let text="";
    if(name.endsWith(".txt")||name.endsWith(".text")||f.type.startsWith("text")){text=await f.text();}
    else if(name.endsWith(".pdf")||f.type==="application/pdf"){setProg("Extraindo texto do PDF…");text=await textFromPdf(await f.arrayBuffer());}
    else if(f.type.startsWith("image")||/\.(png|jpe?g|webp|bmp)$/.test(name)){text=await textFromImage(f);}
    else{text=await f.text();}
    setProg("Analisando CNAEs…");
    analyzeText(text,f.name||"arquivo");
  }catch(e){setProg("");document.getElementById("aout").innerHTML='<div class="verdict warn"><b class="t">Não foi possível ler o arquivo</b><br>'+esc(e&&e.message?e.message:"")+(location.protocol==="file:"?'<br>Dica: abra o site via servidor HTTP para usar PDF/imagem. TXT funciona em qualquer modo.':"")+"</div>";}
}
/* dz agora e <label for="fin">: clique/teclado abrem o seletor nativamente. */
["dragover","dragenter"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("over");}));
["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("over");}));
dz.addEventListener("drop",e=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];handleFile(f);});
fin.addEventListener("change",()=>{handleFile(fin.files[0]);fin.value="";});

/* ===== Rodapé Hub Fiscal: copiar chaves / revelar completa ===== */
document.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>{
  const t=b.getAttribute("data-full")||"";
  const done=()=>{const o=b.textContent;b.textContent="Copiado!";setTimeout(()=>{b.textContent=o;},1500);};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done).catch(()=>{const o=b.textContent;b.textContent='Falhou — selecione e copie';setTimeout(()=>{b.textContent=o;},2000);});}
  else{prompt("Copie:",t);}
}));
document.querySelectorAll("[data-reveal]").forEach(a=>a.addEventListener("click",e=>{
  e.preventDefault();
  const box=a.closest(".donate-item")?a.closest(".donate-item").querySelector(".donate-code"):null;
  if(!box)return;
  const full=a.getAttribute("data-full"),short=a.getAttribute("data-short");
  const showFull=box.textContent!==full;
  box.textContent=showFull?full:short;
  a.textContent=showFull?"ocultar":"ver completa";
}));
