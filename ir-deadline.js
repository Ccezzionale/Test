import { supabase } from './supabase.js';

let current, busy=false, loading=false, generation=0, timer;
function removePrompt() {
  current?.host.remove();
  current=null;
}
function showPrompt(r) {
  if(!r){removePrompt();return}
  if(current?.key===JSON.stringify(r) && current.modal.open)return;
  removePrompt();
  const host=document.createElement('div');
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
    dialog{box-sizing:border-box;width:min(92vw,420px);max-height:88dvh;overflow:auto;overscroll-behavior:contain;
      border:0;border-radius:22px;padding:24px;color:#152845;background:#fff;box-shadow:0 20px 70px #00112b55;
      font:15px/1.45 system-ui;text-align:left;color-scheme:light}
    dialog::backdrop{background:#061a36bd;backdrop-filter:blur(4px)}
    small{display:block;color:#07695e;font-weight:800;letter-spacing:1px}
    h2{margin:8px 0;font-size:23px;line-height:1.15}p{margin:12px 0}
    strong{display:block;color:#31507a} .urgent small,.urgent h2,[role=alert]{color:#a81832}
    button,select{width:100%;box-sizing:border-box;font:inherit;border-radius:12px;min-height:46px;margin:6px 0;padding:10px}
    select{background:#fff;border:1px solid #8da3b4;font-size:16px}
    button{border:0;font-weight:700;cursor:pointer;background:#eef3f8;color:#213e5b}
    #back{color:white;background:#06735b}#cut{color:white;background:#aa2039}
    [hidden]{display:none}button:disabled{opacity:.55}
    </style>
    <dialog aria-labelledby="heading" aria-describedby="warning">
    <small>INJURY RESERVE</small><h2 id="heading"></h2><strong></strong>
    <p id="warning"></p>
    <label hidden>Chi vuoi svincolare?<select><option value="">Scegli un giocatore</option></select></label>
    <p id="note" hidden></p><p role="alert"></p>
    <button id="back">Reintegra giocatore</button>
    <button id="cut">Taglia definitivamente</button>
    <button id="undo" hidden>Indietro</button>
    <button id="later">Ricordamelo domani</button></dialog>`;
  const el=q=>root.querySelector(q);
  const modal=el('dialog'), select=el('select'), back=el('#back'),cut=el('#cut'),later=el('#later');
  const last=r.days===1;
  modal.classList.toggle('urgent',last);
  el('h2').textContent=last?'Ultimo giorno · Decisione obbligatoria':'Injury Reserve in scadenza';
  el('strong').textContent=r.player+' · '+r.team;
  el('#warning').textContent=(last?'Decidi entro le 23:59 di oggi':'Restano '+r.days+' giorni, oggi incluso. Decidi entro le 23:59 del '+r.expiry.split('-').reverse().join('/'))+' (ora di Bruxelles). Altrimenti '+r.player+' sarà svincolato automaticamente.';
  later.hidden=last;
  for(const p of r.players)select.add(new Option(p.label,p.id));
  let action=null;
  function choose(a){
    action=a;
    el('[role=alert]').textContent='';
    el('label').hidden=a!=='reinstate';
    el('#undo').hidden=el('#note').hidden=!a;
    el('#note').textContent='Lo svincolo è definitivo e lo slot IR resterà consumato per tutta la stagione.';
    back.hidden=a==='cut'; cut.hidden=a==='reinstate';
    back.textContent=a?'Conferma reintegro':'Reintegra giocatore';
    cut.textContent=a?'Conferma taglio di '+r.player:'Taglia definitivamente';
    if(a==='reinstate')select.focus();
  }
  async function submit(a){
    if(busy||current?.host!==host)return;
    if(a==='later' && last)return;
    if(a!=='later'){
      if(action!==a){choose(a);return}
      if(a==='reinstate'&&!select.value){el('[role=alert]').textContent='Seleziona il giocatore da svincolare.';select.focus();return}
      const msg=a==='cut'?'Svincolare definitivamente '+r.player+'?':'Reintegrare '+r.player+' e svincolare definitivamente '+select.selectedOptions[0].text+'?';
      if(!confirm(r.team+' · '+msg))return;
    }
    busy=true;generation++;
    root.querySelectorAll('button,select').forEach(b=>b.disabled=true);
    try{
      const {data,error}=a==='later'?await supabase.rpc('my_ir_prompt',{p_snooze:r.id}):
        await supabase.rpc('resolve_my_ir',{p_ir_id:r.id,p_action:a,p_cut_id:a==='reinstate'?select.value:null});
      if(error)throw error;
      if(a==='later')showPrompt(data);
      else {
        removePrompt();
        alert(a==='cut'?r.player+' svincolato.':r.player+' reintegrato. Svincolato '+select.selectedOptions[0].text+'.');
        if(/\/(rose|waiver|trade-room)\.html$/i.test(location.pathname))location.reload();
      }
    }catch(error){
      el('[role=alert]').textContent=error.message||'Operazione non riuscita. Riprova.';
    }finally{
      busy=false;
      root.querySelectorAll('button,select').forEach(b=>b.disabled=false);
      await check();
    }
  }
  el('#undo').onclick=()=>choose(null);
  back.onclick=()=>submit('reinstate');
  cut.onclick=()=>submit('cut');
  later.onclick=()=>submit('later');
  modal.oncancel=e=>{e.preventDefault();if(!busy&&action)choose(null)};
  document.body.append(host);
  current={host,modal,key:JSON.stringify(r)};
  modal.showModal();
}
function schedule(){
  clearTimeout(timer);
  const now=new Date();
  const [h,m,s]=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(now).split(':').map(Number);
  const midnight=((24-h)*3600-m*60-s)*1000+300;
  timer=setTimeout(check,Math.min(current?30000:900000,midnight));
}
async function check(){
  if(loading||busy||document.hidden)return;
  loading=true;
  const version=generation;
  try{
    const {data:{session}}=await supabase.auth.getSession();
    if(!session){removePrompt();return}
    const {data,error}=await supabase.rpc('my_ir_prompt');
    if(error)throw error;
    if(version===generation&&!busy)showPrompt(data);
  }catch(e){console.warn('Controllo scadenza IR',e)}
  finally{loading=false;schedule()}
}
supabase.auth.onAuthStateChange((event)=>{
  if(event==='SIGNED_OUT'){generation++;removePrompt()}
  if(event==='SIGNED_IN')setTimeout(check,0);
});
document.addEventListener('visibilitychange',check);
window.addEventListener('pageshow',check);
window.addEventListener('online',check);
void check();
