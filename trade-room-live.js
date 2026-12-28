
import { supabase } from "./supabase.js";

/* Trade Room ufficiale V2: la logica degli scambi è delegata al motore classico. */
const state = {
  user:null,me:null,isAdmin:false,teams:[],players:[],extra:[],trades:[],assets:[],cuts:[],cutHistory:[],conditionalTrades:[],conditionalPicks:[],conditionalRights:[],legacyReady:false,
  settings:{active_phase:"draft",market_open:true},
  allShown:16,tab:"market",subtab:"received",
  targetId:"",give:[],want:[],currentDraft:"Draft Conference"
};
const el = id => document.getElementById(id);
const str = v => String(v == null ? "" : v);
const same = (a,b) => str(a)===str(b);
const esc = v => str(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const teamById = id => state.teams.find(t=>same(t.id,id));
const teamName = id => teamById(id)?.name || "Squadra non trovata";
const logo = name => "img/" + encodeURIComponent(name) + ".webp";
const phase = () => state.settings.active_phase || "draft";
const allowedTeam = team => !!team && !same(team.id,state.me.id) && (phase()==="round_robin_market" || team.conference===state.me.conference);
const openMarket = () => {
  const s=state.settings;
  const now=Date.now();
  return s.market_open!==false && (!s.market_open_at || now>=Date.parse(s.market_open_at)) && (!s.market_close_at || now<=Date.parse(s.market_close_at));
};
const phaseLabel = () => ({draft:"Draft",conference_market:"Mercato Conferences",round_robin_market:"Round Robin"})[phase()] || "Mercato";
const pending = () => state.trades.filter(t=>t.status==="pending");
const received = () => state.trades.filter(t=>same(t.to_team,state.me.id)&&["pending","accepted_pending_cuts"].includes(t.status));
const sent = () => state.trades.filter(t=>same(t.from_team,state.me.id)&&["pending","accepted_pending_cuts"].includes(t.status));
const official = () => state.trades.filter(t=>t.status==="accepted");
// Use only the actual Mantra role field: never silently substitute Classic P/D/C/A.
const MANTRA_CODES = new Set(["POR","DD","DC","DS","E","M","C","W","T","A","PC"]);
const MANTRA_DISPLAY = {POR:"Por",DD:"Dd",DC:"Dc",DS:"Ds",E:"E",M:"M",C:"C",W:"W",T:"T",A:"A",PC:"Pc"};
const mantraTokens = p => [...new Set(
  str(p.role_mantra).toUpperCase().split(/[;,/|\s+-]+/)
    .map(code => code === "P" ? "POR" : code)
    .filter(code => MANTRA_CODES.has(code))
)];
const role = p => mantraTokens(p).map(code=>MANTRA_DISPLAY[code]).join("/") || "N/D";
const mantraFamily = p => {
  const first = mantraTokens(p)[0];
  if(first==="POR") return "keeper";
  if(["DD","DC","DS","E"].includes(first)) return "defence";
  if(["M","C","W","T"].includes(first)) return "midfield";
  if(["A","PC"].includes(first)) return "attack";
  return "unknown";
};

// Asset order in the trade selectors: Mantra role, then Draft round as a NUMBER.
// Keep each category together: footballers → current Draft → future Draft → waiver calls.
const MANTRA_SORT_ORDER = ["POR","DC","DD","DS","E","M","C","W","T","A","PC"];
const assetCategory = asset => asset.kind === "player" ? 0
  : str(asset.key).startsWith("draftpick:") ? 1
  : str(asset.key).startsWith("future:") ? 2
  : asset.kind === "pick" ? 2
  : asset.kind === "call" ? 3 : 4;
const assetNumericPosition = asset => {
  const raw = Number(asset.sortNumber);
  return Number.isFinite(raw) && raw > 0 ? raw : Number.MAX_SAFE_INTEGER;
};
function compareTradeAssets(a,b){
  const category = assetCategory(a) - assetCategory(b);
  if (category) return category;
  if (a.kind === "player") {
    const aRole = MANTRA_SORT_ORDER.indexOf(mantraTokens(a)[0]);
    const bRole = MANTRA_SORT_ORDER.indexOf(mantraTokens(b)[0]);
    const order = (aRole < 0 ? 99 : aRole) - (bRole < 0 ? 99 : bRole);
    if (order) return order;
  } else {
    const numeric = assetNumericPosition(a) - assetNumericPosition(b);
    if (numeric) return numeric;
  }
  return str(a.name).localeCompare(str(b.name),"it",{sensitivity:"base",numeric:true});
}


// I badge seguono le stesse regole della Trade Room ufficiale.
// P6 e' valido soltanto mentre appartiene alla squadra protetta.
const tradeV2PlayerFlags=(player,ownerId)=>({
  is_u21:player.is_u21===true,
  is_u21_slot:player.is_u21_slot===true,
  is_u21_keeper:player.is_u21_keeper===true,
  u21_keeper_year:player.u21_keeper_year,
  is_fp:player.is_fp===true,
  is_fp_keeper:player.is_fp_keeper===true,
  fp_keeper_year:player.fp_keeper_year,
  is_rfa_matched:player.is_rfa_matched===true,
  is_top6_protected:player.is_top6_protected===true && same(ownerId,player.top6_protected_team_id)
});
function tradeV2BadgeInfo(player){
  if(!player || player.kind!=="player")return [];
  const badges=[];
  if(player.is_fp_keeper===true){
    const second=Number(player.fp_keeper_year)===2;
    badges.push({code:"FP",src:second?"img/badges/fp-confermato.webp":"img/badges/fp.webp",title:second?"Franchise Player confermato 2° anno":"Franchise Player confermato 1° anno"});
  } else if(player.is_fp===true){
    badges.push({code:"FP",src:"img/badges/fp.webp",title:"Franchise Player"});
  }
  if(player.is_u21_keeper===true){
    const second=Number(player.u21_keeper_year)===2;
    badges.push({code:"U21",src:second?"img/badges/u21-confermato-secondo-anno.webp":"img/badges/u21-confermato.webp",title:second?"U21 confermato 2° anno":"U21 confermato 1° anno"});
  } else if(player.is_u21_slot===true){
    badges.push({code:"U21",src:"img/badges/u21.webp",title:"Under 21"});
  }
  if(player.is_rfa_matched===true){
    badges.push({code:"RFA",src:"img/badges/rfa.webp",title:"RFA pareggiato"});
  }
  if(player.is_top6_protected===true){
    badges.push({code:"P6",src:"img/badges/protetto-p6-lucchetto.webp",title:"Giocatore protetto mercato (P6)"});
  }
  return badges;
}
function tradeV2BadgesHtml(player){
  const badges=tradeV2BadgeInfo(player);
  if(!badges.length)return "";
  const description=badges.map(b=>b.title).join(", ");
  return '<span class="v2-badge-strip" role="img" aria-label="'+esc(description)+'">'+
    badges.map(b=>'<img class="v2-player-status-badge" src="'+b.src+'" alt="" title="'+esc(b.title)+'" loading="lazy">').join("")+
  '</span>';
}

const isAvailable = p => same(p.ownerId,state.me.id) || allowedTeam(teamById(p.ownerId));
const chipLabel = a => a.name + (a.kind==="player"?"":"");
function setAuth(title, body) {
  el("v2Auth").hidden=false;
  el("v2App").hidden=true;
  el("v2AuthTitle").textContent=title;
  el("v2AuthMessage").textContent=body;
}
async function allRows(build, max=10000){
  let rows=[];
  for(let start=0;start<max;start+=800){
    const {data,error}=await build().range(start,start+799);
    if(error)throw error;
    rows.push(...(data||[]));
    if(!data || data.length<800)break;
  }
  return rows;
}
async function init(){
  try {
    const {data,error}=await supabase.auth.getUser();
    if(error || !data?.user){setAuth("Accesso richiesto","Accedi con il tuo account per visualizzare questa anteprima.");return;}
    state.user=data.user;
    const [p,t,s]=await Promise.all([
      supabase.from("profiles").select("team_id,role").eq("email",data.user.email).maybeSingle(),
      supabase.from("teams").select("id,name,conference").order("name",{ascending:true}),
      supabase.from("trade_settings").select("*").eq("id",1).maybeSingle()
    ]);
    if(p.error || !p.data?.team_id)throw new Error("Profilo o squadra non disponibile.");
    if(t.error)throw t.error;
    state.teams=t.data||[];
    state.isAdmin=p.data.role==="admin";
    state.me=teamById(p.data.team_id);
    if(!state.me)throw new Error("La tua squadra non è stata trovata.");
    state.settings=s.data||state.settings;
    state.currentDraft=state.me.conference==="Conference League" ? "Draft Conference":"Draft Championship";
    await Promise.all([loadPlayers(),loadExtraAssets(),loadTrades()]);
    bind();
    drawHeader(); renderV2Admin(); drawCards(); drawProposals(); drawHistory(); drawNewForm();
    watchLegacyTradeReadiness();
    watchLegacyCutModal();
    el("v2Auth").hidden=true; el("v2App").hidden=false;
    window.addEventListener("trade-rejection-link",()=>openRejectedTrade(window.pendingTradeLink));
    openRejectedTrade(window.pendingTradeLink||new URL(location.href).searchParams.get("archive"));
  }catch(err){
    console.error("Trade Room V2:",err);
    setAuth("Impossibile caricare l’anteprima",err?.message||"Errore imprevisto durante il caricamento.");
  }
}
async function loadPlayers(){
  const players=await allRows(()=>supabase.from("players")
    .select("id,name,role,role_mantra,serie_a_team,owner_team_id,status,pool,is_u21,is_u21_slot,is_u21_keeper,u21_keeper_year,is_fp,is_fp_keeper,fp_keeper_year,is_rfa_matched,is_top6_protected,top6_protected_team_id")
    .eq("status","active")
    .order("name",{ascending:true}));
  const byId=new Map(players.map(p=>[str(p.id),p]));
  if(phase()==="draft"){
    const rows=await allRows(()=>supabase.from("draft_picks")
      .select("id,player_id,player_name,team_id,draft_name")
      .in("draft_name",["Draft Conference","Draft Championship"])
      .order("pick_number",{ascending:true}));
    state.players=rows.map(r=>{
      const info=byId.get(str(r.player_id))||{};
      return {key:"draft:"+str(r.id),name:r.player_name||info.name||"Giocatore",
        ownerId:r.team_id,club:info.serie_a_team||"",role:info.role||"",role_mantra:info.role_mantra||"",
        draftName:r.draft_name,kind:"player",...tradeV2PlayerFlags(info,r.team_id)};
    }).filter(p=>p.ownerId);
  }else{
    state.players=players.filter(p=>p.owner_team_id).map(p=>({
      key:"player:"+str(p.id),name:p.name,ownerId:p.owner_team_id,club:p.serie_a_team||"",
      role:p.role,role_mantra:p.role_mantra,pool:p.pool,kind:"player",...tradeV2PlayerFlags(p,p.owner_team_id)
    }));
  }
  state.players.sort((a,b)=>str(a.name).localeCompare(str(b.name),"it",{sensitivity:"base"}));
}
async function loadExtraAssets(){
  const items=[];
  if(phase()==="draft"){
    const [all,used]=await Promise.all([
      supabase.from("draft_order").select("pick_number,team_id,draft_name").eq("draft_name",state.currentDraft),
      supabase.from("draft_picks").select("pick_number").eq("draft_name",state.currentDraft)
    ]);
    if(!all.error&&!used.error){
      const taken=new Set((used.data||[]).map(x=>str(x.pick_number)));
      (all.data||[]).filter(x=>!taken.has(str(x.pick_number))).forEach(x=>items.push({
        key:"draftpick:"+str(x.pick_number),name:"Pick n. "+x.pick_number,ownerId:x.team_id,kind:"pick",sortNumber:Number(x.pick_number)
      }));
    }
  }
  const future=await supabase.from("future_draft_picks")
    .select("id,season,round,owner_team_id,original_team_id,draft_name,pick_kind,status")
    .eq("season",state.settings.future_pick_season||2027).eq("pick_kind","normal").eq("status","active");
  const blocked=await supabase.from("conditional_trade_candidates").select("pick_id").eq("is_locked",true);
  const protectedPickIds=new Set((blocked.error?[]:blocked.data||[]).map(x=>str(x.pick_id)));
  if(!future.error)(future.data||[]).filter(x=>!protectedPickIds.has(str(x.id))).forEach(x=>items.push({
    key:"future:"+str(x.id),name:"Pick "+x.season+" · R"+x.round+" ("+teamName(x.original_team_id)+")",
    ownerId:x.owner_team_id,kind:"pick",sortNumber:Number(x.round)
  }));
  if(phase()!=="draft"){
    const calls=await supabase.rpc("get_waiver_call_trade_assets",{p_view_team_id:state.me.id,p_weeks_ahead:14});
    if(!calls.error && Array.isArray(calls.data)){
      calls.data.filter(x=>x.tradable).forEach(x=>items.push({
        key:"call:"+str(x.key||[x.phase,x.week,x.original_team_id].join(":")),
        name:"Chiamata sett. "+str(x.week)+" · "+str(x.original_team_name||"Waiver"),
        ownerId:x.owner_team_id,kind:"call",sortNumber:Number(x.week)
      }));
    }
  }
  state.extra=items;
}
async function loadTrades(){
  const [r,s,o,cuts]=await Promise.all([
    supabase.from("trade_proposals").select("*").eq("to_team",state.me.id).in("status",["pending","accepted_pending_cuts"]).order("created_at",{ascending:false}).limit(80),
    supabase.from("trade_proposals").select("*").eq("from_team",state.me.id).in("status",["pending","accepted_pending_cuts"]).order("created_at",{ascending:false}).limit(80),
    supabase.from("trade_proposals").select("*").eq("status","accepted").order("accepted_at",{ascending:false}).limit(100),
    supabase.from("trade_required_cuts").select("proposal_id,team_id,cuts_required,cuts_done,status,proposal:trade_proposals(*)").eq("team_id",state.me.id).eq("status","pending")
  ]);
  for(const response of [r,s,o]){if(response.error)throw response.error;}
  state.cuts=cuts.error?[]:(cuts.data||[]);
  state.trades=[...new Map([...(r.data||[]),...(s.data||[]),...(o.data||[]),
    ...state.cuts.map(x=>x.proposal).filter(Boolean)].map(x=>[str(x.id),x])).values()];
  // A conditional mixed trade has a legacy leg for players/cuts, but is
  // ONE official movement. Load the complete contract to enrich that card.
  const linked=await supabase.from("conditional_trade_offers")
    .select("*").eq("status","accepted")
    .order("accepted_at",{ascending:false}).limit(100);
  if(linked.error)console.warn("Movimenti condizionati non disponibili:",linked.error);
  state.conditionalTrades=linked.data||[];
  const closed=await supabase.from("injury_reserve")
    .select("id,team_id,status,player_name,released_player_name,resolved_at")
    .in("status",["reinstated","cut","auto_cut"]).not("resolved_at","is",null)
    .order("resolved_at",{ascending:false}).limit(100);
  if(closed.error)console.warn("Storico IR non disponibile",closed.error);
  state.irHistory=closed.data||[];
  const linkedIds=state.conditionalTrades.map(o=>o.mixed_legacy_trade_id).filter(Boolean);
  const ids=[...new Set([...state.trades.map(x=>x.id),...linkedIds])];
  state.conditionalPicks=[];
  state.conditionalRights=[];
  if(state.conditionalTrades.length){
    const pickIds=[...new Set(state.conditionalTrades.flatMap(o=>[
      ...(o.candidate_pick_ids||[]),o.counter_pick_id,
      o.rule_spec?.top_pick_id,o.rule_spec?.bottom_pick_id,
      o.rule_spec?.middle_pick_id,o.rule_spec?.won_pick_id,o.rule_spec?.not_won_pick_id
    ]).filter(Boolean))];
    const [picks,rights]=await Promise.all([
      pickIds.length?supabase.from("future_draft_picks")
        .select("id,round,season,draft_name,original_team_id,owner_team_id")
        .in("id",pickIds):Promise.resolve({data:[],error:null}),
      supabase.from("conditional_trade_rights")
        .select("id,source_offer_id,status,resolved_pick_id").limit(500)
    ]);
    if(picks.error)console.warn("Dettagli pick condizionate non disponibili:",picks.error);
    else state.conditionalPicks=picks.data||[];
    if(rights.error)console.warn("Stato diritti condizionati non disponibile:",rights.error);
    else state.conditionalRights=rights.data||[];
  }
  state.assets=[];
  state.cutHistory=[];
  if(ids.length){
    const acceptedIds=[...new Set([...state.trades.filter(t=>t.status==="accepted").map(t=>t.id),...linkedIds])];
    const [asset,cutRows]=await Promise.all([
      supabase.from("trade_assets")
        .select("proposal_id,side,asset_label,asset_type,asset_id")
        .in("proposal_id",ids),
      acceptedIds.length
        ? supabase.from("trade_cut_players")
            .select("proposal_id,team_id,player_id,player:players(id,name,role,role_mantra,serie_a_team)")
            .in("proposal_id",acceptedIds)
        : Promise.resolve({data:[],error:null})
    ]);
    if(!asset.error)state.assets=asset.data||[];
    if(cutRows.error)console.warn("Impossibile caricare gli svincoli delle trade concluse:",cutRows.error);
    else state.cutHistory=cutRows.data||[];
  }
}
function drawHeader(){
  el("v2TeamName").textContent=state.me.name;
  el("v2GiveTeamLabel").textContent=state.me.name;
  el("v2TeamConference").textContent=state.me.conference||"Conference";
  el("v2TeamLogo").src=logo(state.me.name);
  el("v2TeamLogo").onerror=()=>{el("v2TeamLogo").src="img/logo-lega-eroi.png";};
  el("v2MarketStatus").textContent=openMarket()?"● Mercato aperto":"● Mercato chiuso";
  el("v2MarketStatus").classList.toggle("closed",!openMarket());
  el("v2MarketPhase").textContent=phaseLabel();
  el("v2CountReceived").textContent=received().length ? received().length+" nuove" : "Nessuna nuova";
  el("v2OfficialCount").textContent=official().length+" ufficiali";
}
// Admin Mercato: stessi campi e stessa tabella ufficiale, protetti dalla policy RLS is_admin().
// Solo questo pannello effettua scritture: tutte le offerte della preview rimangono disattivate.
function v2ToDatetimeLocal(value){
  if(!value)return "";
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))return "";
  const adjusted=new Date(date.getTime()-date.getTimezoneOffset()*60000);
  return adjusted.toISOString().slice(0,16);
}
function v2FromDatetimeLocal(value){
  const txt=str(value).trim();
  if(!txt)return null;
  const date=new Date(txt);
  if(!Number.isFinite(date.getTime()))throw new Error("Inserisci una data e ora valide.");
  return date.toISOString();
}
function v2AdminMessage(message,type=""){
  const field=el("v2AdminNotice");
  field.textContent=message;
  field.dataset.status=type;
}
function renderV2Admin(){
  const panel=el("v2AdminPanel");
  panel.hidden=!state.isAdmin;
  if(!state.isAdmin)return;
  const s=state.settings;
  el("v2AdminMarketOpen").checked=s.market_open!==false;
  el("v2AdminTradePhase").value=s.active_phase||"draft";
  el("v2AdminFutureSeason").value=s.future_pick_season||2027;
  el("v2AdminMarketOpenAt").value=v2ToDatetimeLocal(s.market_open_at);
  el("v2AdminMarketCloseAt").value=v2ToDatetimeLocal(s.market_close_at);
  el("v2AdminCurrentStatus").textContent=openMarket()
    ?"Stato corrente: aperto"
    :"Stato corrente: chiuso";
}
async function saveV2AdminSettings(){
  if(!state.isAdmin)return;
  const button=el("v2AdminSave");
  if(button.disabled)return;
  const phaseNew=el("v2AdminTradePhase").value||"draft";
  const seasonNew=Number(el("v2AdminFutureSeason").value);
  const marketNew=el("v2AdminMarketOpen").checked;
  let opensAt,closesAt;
  try{
    if(!["draft","conference_market","round_robin_market"].includes(phaseNew)){
      throw new Error("Fase mercato non valida.");
    }
    if(!Number.isInteger(seasonNew)||seasonNew<2026){
      throw new Error("Stagione pick future non valida.");
    }
    opensAt=v2FromDatetimeLocal(el("v2AdminMarketOpenAt").value);
    closesAt=v2FromDatetimeLocal(el("v2AdminMarketCloseAt").value);
    if(opensAt&&closesAt&&Date.parse(closesAt)<=Date.parse(opensAt)){
      throw new Error("La chiusura del mercato deve essere successiva all'apertura.");
    }
  }catch(error){
    v2AdminMessage(error.message,"error");
    return;
  }
  const current=state.settings;
  const next={
    active_phase:phaseNew,
    market_open:marketNew,
    future_pick_season:seasonNew,
    market_open_at:opensAt,
    market_close_at:closesAt
  };
  const changed=
    str(current.active_phase||"draft")!==phaseNew||
    (current.market_open!==false)!==marketNew||
    Number(current.future_pick_season||2027)!==seasonNew||
    str(current.market_open_at||"")!==str(opensAt||"")||
    str(current.market_close_at||"")!==str(closesAt||"");
  if(!changed){
    v2AdminMessage("Nessuna modifica da salvare.","info");
    return;
  }
  const opening=marketNew?"APRIRE":"CHIUDERE";
  const phaseChanged=phaseNew!==(current.active_phase||"draft");
  const datesChanged=str(current.market_open_at||"")!==str(opensAt||"")||
    str(current.market_close_at||"")!==str(closesAt||"");
  let prompt="Stai per salvare le impostazioni del mercato UFFICIALE della Lega degli Eroi."+
    "\n\nInterruttore: "+(marketNew?"APERTO":"CHIUSO")+
    (phaseChanged?"\nFase: "+phaseLabel()+" → "+({draft:"Draft",conference_market:"Mercato Conferences",round_robin_market:"Round Robin"})[phaseNew]:"")+
    (datesChanged?"\nCambiano anche le finestre temporali.":"")+
    "\n\nLe modifiche saranno reali e visibili a tutti. Confermi?";
  if(!window.confirm(prompt))return;
  button.disabled=true;
  button.textContent="Salvataggio in corso...";
  v2AdminMessage("Salvataggio delle impostazioni ufficiali...", "info");
  try{
    const {data,error}=await supabase.from("trade_settings").update({
      ...next,
      updated_at:new Date().toISOString()
    }).eq("id",1).select("*").maybeSingle();
    if(error)throw error;
    if(!data)throw new Error("Aggiornamento non autorizzato o non confermato dal database.");
    state.settings=data;
    if(phaseChanged){
      state.give=[];state.want=[];state.targetId="";
      state.players=[];state.extra=[];
      await Promise.all([loadPlayers(),loadExtraAssets()]);
    }
    renderV2Admin();
    drawHeader();
    drawCards();
    drawNewForm();
    if(state.legacyReady){setTimeout(()=>window.location.reload(),1100);}
    v2AdminMessage(openMarket()
      ?"Mercato ufficiale APERTO. Impostazioni salvate."
      :"Mercato ufficiale CHIUSO. Impostazioni salvate."+(marketNew?" Verifica le finestre temporali se volevi aprirlo subito.":""),"success");
  }catch(error){
    console.error("Trade V2 admin save:",error);
    v2AdminMessage("Impossibile salvare il mercato: "+(error.message||"errore sconosciuto"),"error");
  }finally{
    button.disabled=false;
    button.textContent="Salva impostazioni mercato";
  }
}

function bind(){
  el("v2AdminSave").addEventListener("click",saveV2AdminSettings);
  el("v2PreviewSend").addEventListener("click",sendLiveTrade);
  el("v2ProposalItems").addEventListener("click",handleProposalAction);
  el("v2ProposalItems").addEventListener("click",archiveClick);
  el("v2Search").addEventListener("input",()=>{state.allShown=16;drawCards();});
  el("v2Role").addEventListener("change",()=>{state.allShown=16;drawCards();});
  el("v2More").addEventListener("click",()=>{state.allShown+=20;drawCards();});
  document.querySelectorAll("[data-v2-tab]").forEach(b=>b.addEventListener("click",()=>switchTab(b.dataset.v2Tab)));
  document.querySelectorAll("[data-v2-subtab]").forEach(b=>b.addEventListener("click",()=>{linkedOffer=null;state.subtab=b.dataset.v2Subtab;drawProposals();}));
  document.querySelectorAll("[data-v2-new]").forEach(b=>b.addEventListener("click",()=>switchTab("new")));
  document.querySelectorAll("[data-v2-back]").forEach(b=>b.addEventListener("click",()=>switchTab("market")));
  el("v2TargetTeam").addEventListener("change",()=>{
    state.targetId=el("v2TargetTeam").value;
    state.want=[];drawNewForm();
  });
  el("v2GiveSearch").addEventListener("input",drawNewForm);
  el("v2WantSearch").addEventListener("input",drawNewForm);
  el("v2AddGive").addEventListener("click",()=>openPicker("give"));
  el("v2AddWant").addEventListener("click",()=>openPicker("want"));
  ["v2CloseGive","v2CloseWant","v2DoneGive","v2DoneWant"].forEach(id=>{
    el(id).addEventListener("click",closePicker);
  });
  el("v2DrawerBackdrop").addEventListener("click",closePicker);
  document.addEventListener("keydown",evt=>{
    if(evt.key==="Escape" && !el("v2DrawerBackdrop").hidden)closePicker();
  });
}
function switchTab(tab){
  closePicker();
  if(tab!=="proposals")linkedOffer=null;
  state.tab=tab;
  el("archiveDraft").hidden=true;
  if(tab==="proposals"&&state.subtab==="archive")drawProposals();
  ["market","proposals","history","new"].forEach(t=>{
    el("v2"+t[0].toUpperCase()+t.slice(1)+"View").hidden=(tab!==t);
  });
  document.querySelectorAll("[data-v2-tab]").forEach(b=>{
    const yes=b.dataset.v2Tab===tab;
    b.classList.toggle("active",yes);
    b.setAttribute("aria-selected",yes?"true":"false");
  });
  el("v2Tabs").hidden=(tab==="new");
  el("v2PreviewCta").hidden=(tab==="new");
  if(tab==="new")drawNewForm();
  window.scrollTo({top:0,behavior:"smooth"});
}
function playerCards(){
  const search=el("v2Search").value.trim().toLocaleLowerCase("it");
  const group=el("v2Role").value;
  return state.players.filter(p=>(!group||mantraTokens(p).includes(group))&&
    (!search||[p.name,p.club,teamName(p.ownerId)].join(" ").toLocaleLowerCase("it").includes(search)));
}
function drawCards(){
  const matches=playerCards(), view=matches.slice(0,state.allShown);
  el("v2ListCount").textContent=matches.length+" giocatori";
  el("v2Players").innerHTML=view.map(p=>{
    const mine=same(p.ownerId,state.me.id),can=isAvailable(p);
    return '<button type="button" class="v2-roster-row'+(mine?' is-own':'')+(can?'':' is-locked')+'" data-pick="'+esc(p.key)+'"'+(can?"":" disabled")+
      ' aria-label="'+esc(p.name+" · "+teamName(p.ownerId)+(tradeV2BadgeInfo(p).length?" · "+tradeV2BadgeInfo(p).map(b=>b.title).join(", "):""))+'">'+
      '<span class="v2-role-avatar v2-role--'+mantraFamily(p)+'">'+esc(role(p))+'</span>'+
      '<span class="v2-roster-copy"><span class="v2-player-name-line"><strong>'+esc(p.name)+'</strong>'+tradeV2BadgesHtml(p)+'</span><small>'+esc(p.club||"Serie A")+' · '+esc(teamName(p.ownerId))+'</small></span>'+
      '<span class="v2-row-add">'+(mine?"Offri +":can?"Chiedi +":"—")+'</span></button>';
  }).join("")||'<div class="v2-empty">Nessun giocatore trovato con questi filtri.</div>';
  el("v2More").hidden=matches.length<=state.allShown;
  el("v2Players").querySelectorAll("[data-pick]").forEach(b=>b.addEventListener("click",()=>chooseCard(b.dataset.pick)));
}
function chooseCard(key){
  const p=state.players.find(x=>x.key===key);
  if(!p||!isAvailable(p))return;
  if(same(p.ownerId,state.me.id)){addItem("give",p);switchTab("new");return;}
  if(state.targetId && !same(state.targetId,p.ownerId))state.want=[];
  state.targetId=str(p.ownerId);
  addItem("want",p);
  switchTab("new");
}
function addItem(side,item){
  const list=side==="give" ? state.give : state.want;
  if(!list.some(x=>x.key===item.key))list.push(item);
  drawNewForm();
}
function removeItem(side,key){
  const list=side==="give"?state.give:state.want;
  const index=list.findIndex(x=>x.key===key);
  if(index>=0)list.splice(index,1);
  drawNewForm();
}
function renderChips(side){
  const items=[...(side==="give"?state.give:state.want)].sort(compareTradeAssets);
  const dest=el(side==="give"?"v2GivenChips":"v2WantedChips");
  dest.innerHTML=items.length?items.map(a=>'<span class="v2-chip"><span class="v2-chip-identity"><span class="v2-chip-name">'+esc(chipLabel(a))+'</span>'+tradeV2BadgesHtml(a)+'</span> <button type="button" data-remove="'+esc(a.key)+'" aria-label="Rimuovi '+esc(a.name)+'">×</button></span>').join(""):'<small style="color:#7c8a9c">Nessun asset selezionato</small>';
  dest.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>removeItem(side,b.dataset.remove)));
}
function renderChoices(side){
  const own=side==="give";
  const owner=own?state.me.id:state.targetId;
  const search=el(own?"v2GiveSearch":"v2WantSearch").value.trim().toLocaleLowerCase("it");
  const selected=own?state.give:state.want;
  const playerOpts=state.players.filter(p=>owner && same(p.ownerId,owner)&&
      (own || allowedTeam(teamById(p.ownerId))) && !selected.some(x=>x.key===p.key));
  const extraOpts=state.extra.filter(p=>owner && same(p.ownerId,owner) && !selected.some(x=>x.key===p.key));
  const rights=window.tradePool?.rows(side,owner)||[];
  const filtered=[...playerOpts,...rights,...extraOpts]
    .filter(x=>!search||(x.name+(x.rightId?" pick draft round 1 condizionata "+x.meta:"")).toLocaleLowerCase("it").includes(search))
    .sort(compareTradeAssets);
  const box=el(own?"v2GiveChoices":"v2WantChoices");
  box.innerHTML=!owner?'<div class="v2-empty">Scegli prima la squadra destinataria.</div>':
    filtered.length?filtered.slice(0,65).map(p=>{
      const player=p.kind==="player";
      const family=player?mantraFamily(p):"special";
      const badge=player?role(p):(p.kind==="call"?"W":"Pick");
      const meta=p.meta|| (player?(p.club||"Serie A"):(p.kind==="call"?"Chiamata settimanale":"Pick draft"));
      return '<button type="button" class="v2-small-option" data-asset="'+esc(p.key)+'"'+(p.reason?' disabled':'')+'>'+
        '<span class="v2-choice-badge v2-role--'+family+'">'+esc(p.rightId?"R1":badge)+'</span>'+
        '<span class="v2-choice-copy"><span class="v2-player-name-line"><strong>'+esc(p.name)+'</strong>'+tradeV2BadgesHtml(p)+'</span><small>'+esc(meta)+'</small></span>'+
        '<span class="v2-choice-plus" aria-hidden="true">'+(p.reason?'🔒':'＋')+'</span></button>';
    }).join(""):
    '<div class="v2-empty">Nessun asset disponibile con questa ricerca.</div>';
  box.querySelectorAll("[data-asset]").forEach(b=>b.addEventListener("click",()=>{
    const p=filtered.find(x=>x.key===b.dataset.asset);
    if(p?.rightId)return window.tradePool.open(side,p.rightId,state.give,state.want);
    if(p)addItem(side,p);
  }));
}
function drawNewForm(){
  const select=el("v2TargetTeam");
  if(!select.options.length){
    select.innerHTML='<option value="">Seleziona una squadra</option>'+
    state.teams.filter(allowedTeam).map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name)+'</option>').join("");
  }
  select.value=state.targetId;
  el("v2AddWant").disabled=!state.targetId;
  el("v2RivalInfo").textContent=state.targetId?teamName(state.targetId):"Prima scegli una squadra";
  renderChips("give");renderChips("want");
  renderChoices("give");renderChoices("want");
  el("v2DealSummary").textContent=state.give.length+" asset offerti · "+state.want.length+" asset richiesti";
  el("v2DraftReminder").textContent="Fase "+phaseLabel()+" · Le proposte inviate saranno REALI.";
  const sendButton=el("v2PreviewSend");
  sendButton.disabled=!state.legacyReady||!openMarket()||!state.targetId||!state.give.length||!state.want.length;
  sendButton.textContent=!openMarket()?"Mercato chiuso":!state.legacyReady?"Caricamento motore del mercato…":"Invia proposta";
}
/* Il selettore mobile usa le scelte già caricate dalla Trade Room: nessuna logica trade duplicata. */
function openPicker(side){
  if(side==="want"&&!state.targetId){el("v2TargetTeam").focus();return;}
  closePicker();
  const block=el(side==="give"?"v2GiveBlock":"v2WantBlock");
  const query=el(side==="give"?"v2GiveSearch":"v2WantSearch");
  query.value="";
  drawNewForm();
  block.classList.add("is-open");
  el("v2DrawerBackdrop").hidden=false;
  document.body.classList.add("v2-picker-active");
  block.querySelector(".v2-picker-content").setAttribute("role","dialog");
  block.querySelector(".v2-picker-content").setAttribute("aria-modal","true");
  block.querySelector(".v2-picker-content").setAttribute("aria-label",side==="give"?"Asset da offrire":"Asset da chiedere");
  query.focus({preventScroll:true});
}
function closePicker(){
  const backdrop=el("v2DrawerBackdrop");
  if(!backdrop || backdrop.hidden)return;
  ["v2GiveBlock","v2WantBlock"].forEach(id=>{
    el(id).classList.remove("is-open");
    const sheet=el(id).querySelector(".v2-picker-content");
    sheet.removeAttribute("role");
    sheet.removeAttribute("aria-modal");
    sheet.removeAttribute("aria-label");
  });
  backdrop.hidden=true;
  document.body.classList.remove("v2-picker-active");
}


/* =========================================
   V2 → MOTORE UFFICIALE DELLA TRADE ROOM
   Il motore classico effettua tutte le verifiche e gli RPC.
   ========================================= */
function legacyTradeContainer(){
  return el("tradeApp");
}
function bridgeNowReady(){
  return !!legacyTradeContainer() && legacyTradeContainer().style.display==="block" &&
    typeof window.acceptTrade==="function" && typeof window.cancelTrade==="function" &&
    typeof window.rejectTrade==="function";
}
function watchLegacyTradeReadiness(){
  if(bridgeNowReady()){
    state.legacyReady=true;
    drawNewForm();
    return;
  }
  const container=legacyTradeContainer();
  if(!container){
    liveTradeNotice("Motore della Trade Room non disponibile. Usa la versione classica.","error");
    return;
  }
  const observer=new MutationObserver(()=>{
    if(!bridgeNowReady())return;
    observer.disconnect();
    state.legacyReady=true;
    drawNewForm();
  });
  observer.observe(container,{attributes:true,attributeFilter:["style"]});
  setTimeout(()=>{
    if(!state.legacyReady){
      observer.disconnect();
      liveTradeNotice("Il motore del mercato non risponde. Usa la versione classica.","error");
    }
  },45000);
}
function liveTradeNotice(message,status="info"){
  const target=el("v2LiveMessage");
  if(!target){if(status==="error")console.error(message);return;}
  target.textContent=message;
  target.dataset.status=status;
  if(status==="error")target.scrollIntoView({behavior:"smooth",block:"center"});
}
function legacyAssetDescriptor(asset,side){
  const key=str(asset.key);
  let cls,val;
  if(key.startsWith("player:")||key.startsWith("draft:")){
    cls=side==="give"?"my-player-checkbox":"their-player-checkbox";
    val=key.slice(key.indexOf(":")+1);
  }else if(key.startsWith("draftpick:")){
    cls=side==="give"?"my-pick-checkbox":"their-pick-checkbox";
    val=key.slice("draftpick:".length);
  }else if(key.startsWith("future:")){
    cls=side==="give"?"my-future-pick-checkbox":"their-future-pick-checkbox";
    val=key.slice("future:".length);
  }else if(key.startsWith("call:")){
    cls=side==="give"?"my-waiver-call-checkbox":"their-waiver-call-checkbox";
    val=key.slice("call:".length);
  }else{
    throw new Error("Asset non riconosciuto: "+str(asset.name));
  }
  return {cls,val};
}
function syncSelectionsToOfficialEngine(){
  if(!bridgeNowReady())throw new Error("Il motore ufficiale non ha terminato il caricamento.");
  const receiver=el("toTeamSelect");
  if(!receiver)throw new Error("Selettore squadra ufficiale mancante.");
  if(![...receiver.options].some(opt=>opt.value===str(state.targetId))){
    throw new Error("Questa squadra non è negoziabile nella fase corrente del mercato.");
  }
  receiver.value=str(state.targetId);
  receiver.dispatchEvent(new Event("change",{bubbles:true}));
  const setChecked=(asset,side)=>{
    const {cls,val}=legacyAssetDescriptor(asset,side);
    const input=[...document.querySelectorAll("input."+cls)].find(x=>str(x.value)===str(val));
    if(!input)throw new Error("Asset non più disponibile nel mercato ufficiale: "+str(asset.name));
    if(input.disabled)throw new Error("Asset non negoziabile: "+str(asset.name));
    input.checked=true;
    return input;
  };
  const legacyClasses=[
    "my-player-checkbox","their-player-checkbox",
    "my-pick-checkbox","their-pick-checkbox",
    "my-future-pick-checkbox","their-future-pick-checkbox",
    "my-waiver-call-checkbox","their-waiver-call-checkbox"
  ];
  document.querySelectorAll(legacyClasses.map(x=>"input."+x).join(","))
    .forEach(input=>{input.checked=false;});
  try{
    state.give.forEach(x=>setChecked(x,"give"));
    state.want.forEach(x=>setChecked(x,"want"));
  }catch(e){
    document.querySelectorAll(legacyClasses.map(x=>"input."+x).join(","))
      .forEach(input=>{input.checked=false;});
    throw e;
  }
  el("tradeMessageInput").value=el("v2PreviewMessage").value;
}
function waitForOfficialTradeResult(){
  const output=el("tradeMessage");
  return new Promise((resolve,reject)=>{
    if(!output){reject(new Error("Messaggi del mercato ufficiale non disponibili."));return;}
    let done=false;
    let obs;
    const finish=(error,message)=>{
      if(done)return;
      done=true;
      if(obs)obs.disconnect();
      clearTimeout(timer);
      if(error)reject(new Error(message||"Errore nell'invio della trade."));
      else resolve(message||"Proposta inviata.");
    };
    const read=()=>{
      const msg=output.textContent.trim();
      if(!msg)return;
      const ok=msg.toLowerCase().startsWith("proposta inviata");
      finish(!ok,msg);
    };
    const timer=setTimeout(()=>finish(true,"Il motore non ha confermato l'invio. Controlla le proposte nella versione classica prima di riprovare."),45000);
    obs=new MutationObserver(read);
    obs.observe(output,{childList:true,characterData:true,subtree:true});
    read();
  });
}
async function refreshLiveData(){
  await Promise.all([loadPlayers(),loadExtraAssets(),loadTrades()]);
  drawHeader();drawCards();drawProposals();drawHistory();drawNewForm();
}
async function sendLiveTrade(){
  if(!state.legacyReady)return;
  if(!openMarket()){liveTradeNotice("Mercato chiuso: impossibile inviare la proposta.","error");return;}
  if(!state.targetId||!state.give.length||!state.want.length){
    liveTradeNotice("Seleziona almeno un asset per ciascuna squadra.","error");return;
  }
  const receiver=teamName(state.targetId);
  if(!window.confirm("Inviare una proposta REALE a "+receiver+"?"+
    "\n\nTu offri: "+state.give.map(x=>x.name).join(", ")+
    "\nTu chiedi: "+state.want.map(x=>x.name).join(", ")))return;
  const button=el("v2PreviewSend");
  button.disabled=true;
  button.textContent="Verifica e invio...";
  liveTradeNotice("Verifica delle regole ufficiali e invio in corso...","info");
  try{
    // La versione classica esegue le validazioni ed invia le stesse notifiche.
    syncSelectionsToOfficialEngine();
    const officialButton=el("sendTradeBtn");
    if(!officialButton||officialButton.disabled)throw new Error("Il mercato ufficiale non consente l'invio in questo momento.");
    el("tradeMessage").textContent="";
    el("tradeMessage").className="";
    const result=waitForOfficialTradeResult();
    officialButton.click();
    const message=await result;
    state.give=[];state.want=[];state.targetId="";
    el("v2PreviewMessage").value="";
    await refreshLiveData();
    el("archiveDraft").hidden=true;
    document.querySelector('[data-v2-subtab="sent"]').click();
    switchTab("proposals");
    liveTradeNotice(message,"success");
  }catch(error){
    liveTradeNotice(error.message||"Errore durante l'invio.","error");
  }finally{
    drawNewForm();
  }
}
async function handleProposalAction(event){
  const btn=event.target.closest("[data-trade-action][data-trade-id]");
  if(!btn||btn.disabled)return;
  if(!state.legacyReady){liveTradeNotice("Il motore ufficiale non è pronto.","error");return;}
  const id=btn.dataset.tradeId;
  const action=btn.dataset.tradeAction;
  const t=state.trades.find(x=>same(x.id,id));
  if(!t)return;
  const cut=state.cuts.find(x=>same(x.proposal_id,t.id));
  if(action==="accept" && !(same(t.to_team,state.me.id)&&t.status==="pending"))return;
  if(action==="reject" && !(same(t.to_team,state.me.id)&&t.status==="pending"))return;
  if(action==="cancel" && !(same(t.from_team,state.me.id)&&t.status==="pending"))return;
  if(action==="cuts" && !(cut&&t.status==="accepted_pending_cuts"))return;
  btn.disabled=true;
  try{
    if(action==="accept")await window.acceptTrade(id);
    if(action==="reject")await window.rejectTrade(id);
    if(action==="cancel")await window.cancelTrade(id);
    if(action==="cuts"){
      const remaining=Number(cut.cuts_required||0)-Number(cut.cuts_done||0);
      await window.openPendingCutModal(id,remaining);
    }
    await refreshLiveData();
  }catch(error){
    liveTradeNotice(error.message||"Operazione non riuscita.","error");
  }finally{
    btn.disabled=false;
  }
}
function watchLegacyCutModal(){
  const modal=el("cutPlayersModal");
  if(!modal)return;
  let wasOpen=modal.style.display!=="none";
  const observer=new MutationObserver(()=>{
    const nowOpen=modal.style.display!=="none";
    if(wasOpen&&!nowOpen){
      refreshLiveData().catch(console.error);
      // Lo stesso svincolo può completare anche una trade condizionata:
      // aggiorna subito il diritto e il blocco delle scelte.
      if(typeof window.refreshConditionalTradeRoom==="function")
        window.refreshConditionalTradeRoom().catch(console.error);
    }
    wasOpen=nowOpen;
  });
  observer.observe(modal,{attributes:true,attributeFilter:["style"]});
}

// Le proposte salvate contengono i tag [FP], [U21], [RFA], [P6].
// Visualizzali come fa la Trade Room ufficiale, lasciando escaped il testo.
function tradeV2StoredAssetHtml(label){
  let html=esc(label);
  const tokens={
    "[FP2]":["img/badges/fp-confermato.webp","Franchise Player confermato 2° anno"],
    "[FP]":["img/badges/fp.webp","Franchise Player"],
    "[U21K2]":["img/badges/u21-confermato-secondo-anno.webp","U21 confermato 2° anno"],
    "[U21K]":["img/badges/u21-confermato.webp","U21 confermato 1° anno"],
    "[U21]":["img/badges/u21.webp","Under 21"],
    "[RFA]":["img/badges/rfa.webp","RFA pareggiato"],
    "[P6]":["img/badges/protetto-p6-lucchetto.webp","Giocatore protetto mercato P6"]
  };
  for(const [token,[src,title]] of Object.entries(tokens)){
    const image='<img class="v2-player-status-badge" src="'+src+'" alt="'+esc(title)+'" title="'+esc(title)+'" loading="lazy">';
    html=html.replaceAll(token,image);
  }
  return html;
}

const statusName = x=>({
  pending:"In attesa",accepted:"Affare concluso",accepted_pending_cuts:"In attesa di svincoli",
  rejected:"Rifiutata",cancelled:"Annullata"
})[x]||str(x);
const niceDate=x=>{if(!x)return "";const d=new Date(x);return isNaN(d.getTime())?"":d.toLocaleDateString("it-IT",{day:"numeric",month:"short",year:"numeric"});};
function conditionalPickLabel(id){
  const p=state.conditionalPicks.find(x=>same(x.id,id));
  return p?"R"+p.round+" "+p.season+" ("+teamName(p.original_team_id)+")":"Pick futura";
}
function conditionalClauseText(o){
  const r=o.rule_spec||{};
  const candidates=(o.candidate_pick_ids||[]).map(conditionalPickLabel);
  if(o.rule_kind==="ranked")
    return "Diritto alla pick "+(r.which==="worst"?"peggiore":"migliore")+" tra "+candidates.join(", ")+".";
  if(o.rule_kind==="standing")
    return "Classifica di "+teamName(r.subject_team_id)+
      ": prime "+r.top_count+" posizioni → "+conditionalPickLabel(r.top_pick_id)+
      "; ultime "+r.bottom_count+" → "+conditionalPickLabel(r.bottom_pick_id)+
      (r.middle_pick_id?"; posizioni intermedie → "+conditionalPickLabel(r.middle_pick_id):"")+".";
  if(o.rule_kind==="trophy")
    return "Se "+teamName(r.subject_team_id)+(r.mode==="any_trophy"?" conquista un trofeo":" conquista il trofeo previsto")+
      " → "+conditionalPickLabel(r.won_pick_id)+"; altrimenti → "+conditionalPickLabel(r.not_won_pick_id)+".";
  return "Cessione di un diritto condizionato già acquisito: si applica la clausola originale.";
}
function tradeHTML(t){
  const from=teamName(t.from_team),to=teamName(t.to_team);
  const conditional=state.conditionalTrades.find(o=>same(o.mixed_legacy_trade_id,t.id)||
    (!o.mixed_legacy_trade_id&&same(o.id,t.id)));
  const right=conditional&&state.conditionalRights.find(r=>same(r.source_offer_id,conditional.id)||
    (conditional.rule_kind==="right_transfer"&&same(r.id,conditional.existing_right_id)));
  const clause=conditional?conditionalClauseText(conditional):"";
  const rightSide=conditional?.rule_kind==="right_transfer"?"from":
    same(conditional?.grantor_team_id,conditional?.from_team_id)?"from":"to";
  const parts=state.assets.filter(x=>same(x.proposal_id,t.id));
  const assets=side=>{
    const rows=parts.filter(x=>x.side===side)
      .map(x=>"<li>"+tradeV2StoredAssetHtml(x.asset_label)+"</li>");
    if(conditional){
      if(side===rightSide)rows.push('<li><b>🔐 Diritto condizionato</b> sulla pick futura</li>');
      else rows.push('<li><b>🎯 Pick di contropartita</b>: '+esc(conditionalPickLabel(conditional.counter_pick_id))+'</li>');
    }
    return rows.join("")||"<li>Nessun asset</li>";
  };
  const cut=state.cuts.find(x=>same(x.proposal_id,t.id));
  const remaining=cut?Math.max(0,Number(cut.cuts_required||0)-Number(cut.cuts_done||0)):0;
  const released=t.status==="accepted"
    ?state.cutHistory.filter(row=>same(row.proposal_id,t.id))
    :[];
  const cutsHtml=released.length
    ?'<div class="v2-trade-cuts"><strong>✂️ Svincoli effettuati</strong><ul>'+
      released.map(row=>{
        const player=Array.isArray(row.player)?row.player[0]:row.player;
        const playerName=player?.name||"Giocatore sconosciuto";
        const meta=[player?.role_mantra||player?.role,player?.serie_a_team].filter(Boolean).join(" · ");
        return '<li><span class="v2-cut-team">'+esc(teamName(row.team_id))+'</span> ha svincolato <b>'+
          esc(playerName)+'</b>'+(meta?' <span class="v2-cut-player-meta">('+esc(meta)+')</span>':'')+'</li>';
      }).join("")+'</ul></div>'
    :'';
  const conditionalHtml=conditional?
    '<div class="v2-conditional-recap"><strong>🔐 CLAUSOLA SULLA PICK FUTURA</strong>'+
    '<p>'+esc(clause)+'</p>'+
    '<p>Contropartita già ceduta: <b>'+esc(conditionalPickLabel(conditional.counter_pick_id))+'</b></p>'+
    '<small>'+(right?.status==="resolved"?"✅ Condizione risolta. Pick assegnata: "+esc(conditionalPickLabel(right.resolved_pick_id)):
       "🔒 Diritto attivo. Le candidate restano vincolate fino al verdetto.")+'</small></div>':'';
  const receivedMe=same(t.to_team,state.me.id),sentMe=same(t.from_team,state.me.id);
  const actions=[];
  if(t.status==="pending"&&receivedMe){
    actions.push('<button type="button" class="v2-trade-accept" data-trade-action="accept" data-trade-id="'+esc(t.id)+'">✓ Accetta</button>');
    actions.push('<button type="button" data-trade-action="reject" data-trade-id="'+esc(t.id)+'">Rifiuta</button>');
  }
  if(t.status==="pending"&&sentMe){
    actions.push('<button type="button" data-trade-action="cancel" data-trade-id="'+esc(t.id)+'">Annulla proposta</button>');
  }
  if(t.status==="accepted_pending_cuts"&&remaining>0){
    actions.push('<button type="button" class="v2-trade-accept" data-trade-action="cuts" data-trade-id="'+esc(t.id)+'">Svincola '+remaining+' e completa</button>');
  }
  return '<article class="v2-trade-card'+(conditional?' v2-trade-conditional':'')+'"><div class="meta"><strong>'+esc(from)+' → '+esc(to)+'</strong><span>'+esc(niceDate(t.accepted_at||t.created_at))+'</span></div>'+
  (conditional?'<div class="v2-conditional-kicker">🔐 SCAMBIO CON PICK CONDIZIONATA</div>':'')+
  '<div class="trade-duel"><div><b>'+esc(from)+' offre</b><ul>'+assets("from")+'</ul></div><div><b>'+esc(to)+' offre</b><ul>'+assets("to")+'</ul></div></div>'+
  cutsHtml+conditionalHtml+
  (t.message&&!conditional?'<p class="v2-trade-message">'+esc(t.message)+'</p>':'')+
  '<span class="v2-status">'+esc(statusName(t.status))+'</span>'+
  (actions.length?'<div class="v2-trade-actions">'+actions.join("")+'</div>':'')+'</article>';
}

// Archived offers stay separate from the public history and active proposals.
let linkedOffer=null;
function openRejectedTrade(raw){
  const match=/^(standard|conditional)\.([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(raw||"");
  if(!match)return;
  linkedOffer={conditional:match[1]==="conditional",id:match[2].toLowerCase()};
  state.subtab="archive";
  const current=new URL(location.href);
  if(current.searchParams.get("archive")!==raw){
    current.searchParams.set("archive",raw);
    history.replaceState(history.state,"",current.href);
  }
  switchTab("proposals");
}
function linkedRow(t){
  return linkedOffer && t.status==="rejected" && !!t.conditional===linkedOffer.conditional && same(t.id,linkedOffer.id);
}
function focusLinkedOffer(){
  if(!linkedOffer)return;
  requestAnimationFrame(()=>{
    if(!linkedOffer||state.tab!=="proposals"||state.subtab!=="archive")return;
    const target=el("archive-linked");
    if(!target)return;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start",behavior:"instant"});
  });
}
let archiveVersion=0, archiveRows=[], archiveLimit=12;
async function loadArchive(){
  const version=++archiveVersion, box=el("v2ProposalItems"), me=state.me.id;
  box.innerHTML='<div class="v2-empty">Caricamento archivio…</div>';
  try{
    const closed=(table,a,b)=>allRows(()=>supabase.from(table).select("*")
      .in("status",["rejected","cancelled"]).or(a+".eq."+me+","+b+".eq."+me)
      .order("created_at",{ascending:false}).order("id"));
    const [classic,conditional]=await Promise.all([
      closed("trade_proposals","from_team","to_team"),
      closed("conditional_trade_offers","from_team_id","to_team_id")
    ]);
    const assets=new Map();
    for(let i=0;i<classic.length;i+=40){
      const ids=classic.slice(i,i+40).map(x=>x.id);
      const rows=await allRows(()=>supabase.from("trade_assets")
        .select("proposal_id,side,asset_label,asset_type,asset_id").in("proposal_id",ids)
        .order("proposal_id").order("side").order("asset_id"));
      for(const row of rows){
        if(!assets.has(row.proposal_id))assets.set(row.proposal_id,[]);
        assets.get(row.proposal_id).push(row);
      }
    }
    if(version!==archiveVersion||state.subtab!=="archive")return;
    archiveRows=[...classic.map(t=>({...t,parts:assets.get(t.id)||[]})),
      ...conditional.map(o=>({...o,conditional:true,from_team:o.from_team_id,to_team:o.to_team_id,closed_at:o.updated_at}))]
      .filter(t=>same(t.from_team,me)||same(t.to_team,me))
      .sort((a,b)=>Date.parse(b.closed_at||b.created_at)-Date.parse(a.closed_at||a.created_at));
    // Pin the linked card even when it would be past the first page.
    const index=archiveRows.findIndex(linkedRow);
    if(index>0)archiveRows.unshift(...archiveRows.splice(index,1));
    archiveLimit=12;
    drawArchive();
    focusLinkedOffer();
  }catch(err){
    if(version===archiveVersion&&state.subtab==="archive")
      box.innerHTML='<div class="v2-empty">Archivio non disponibile. <button data-archive-retry>Riprova</button></div>';
    console.warn("Archivio trade",err);
  }
}
function drawArchive(){
  const cards=archiveRows.slice(0,archiveLimit).map((t,index)=>{
    const rejected=t.status==="rejected", mine=same(t.from_team,state.me.id);
    const date=new Date(t.closed_at||t.created_at).toLocaleString("it-IT",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
    const note=rejected&&t.rejection_reason?'<div class="archive-note"><b>Motivazione di '+esc(teamName(t.to_team))+'</b><p>'+esc(t.rejection_reason)+'</p></div>':"";
    const action=allowedTeam(teamById(mine?t.to_team:t.from_team))?
      '<button class="archive-edit" type="button" data-archive-edit="'+index+'">Riformula proposta</button>':"";
    const side=s=>'<div><b>'+esc(teamName(s==="from"?t.from_team:t.to_team))+' offre</b><ul>'+
      (t.parts.filter(a=>a.side===s).map(a=>'<li>'+tradeV2StoredAssetHtml(a.asset_label)+'</li>').join("")||"<li>—</li>")+'</ul></div>';
    const details=t.conditional?(window.tradeArchiveConditional?.describe(t)||"<p>Dettagli della clausola in caricamento…</p>"):
      '<div class="trade-duel">'+side("from")+side("to")+'</div>';
    return '<article class="v2-trade-card archive-card"'+(linkedRow(t)?' id="archive-linked" tabindex="-1" aria-label="Proposta dalla notifica"':'')+'><div class="meta"><strong class="'+(rejected?'declined':'withdrawn')+'">'+
      esc(statusName(t.status))+'</strong><span>'+(t.closed_at?'':'Inviata il ')+esc(date)+'</span></div>'+
      '<h3>'+esc(teamName(t.from_team))+' → '+esc(teamName(t.to_team))+'</h3>'+details+
      (t.message?'<p>'+esc(t.message)+'</p>':'')+note+action+'</article>';
  });
  const unavailable=linkedOffer&&!archiveRows.some(linkedRow)?'<div id="archive-linked" tabindex="-1" role="status" class="v2-empty">La proposta non è disponibile per questa squadra.</div>':"";
  el("v2ProposalItems").innerHTML=unavailable+(cards.length?
    '<p class="v2-sub">Solo le due squadre coinvolte possono vedere la trattativa.</p>'+cards.join("")+
    (archiveRows.length>archiveLimit?'<button type="button" class="v2-outline" data-archive-more>Mostra altre proposte</button>':""):
    '<div class="v2-empty">Non ci sono ancora proposte rifiutate o annullate.</div>');
}
async function restoreClassic(t,mine){
  const drafted=new Map();
  if(t.trade_phase==="draft"&&phase()!=="draft"){
    const ids=t.parts.filter(a=>a.asset_type==="player").map(a=>a.asset_id);
    if(ids.length){
      const {data}=await supabase.from("draft_picks").select("id,player_id").in("id",ids);
      for(const row of data||[])drafted.set(str(row.id),row.player_id);
    }
  }
  const pool=[...state.players,...state.extra], missing=[];
  for(const a of t.parts){
    const give=(a.side==="from")===mine,owner=give?state.me.id:state.targetId;
    const prefix={player:t.trade_phase==="draft"?"draft":"player",pick:"draftpick",future_pick:"future",waiver_call:"call"}[a.asset_type];
    const key=prefix==="draft"&&drafted.has(a.asset_id)?"player:"+drafted.get(a.asset_id):prefix+":"+a.asset_id;
    const asset=pool.find(x=>same(x.ownerId,owner)&&x.key===key);
    if(asset)state[give?"give":"want"].push(asset);
    else missing.push(a.asset_label);
  }
  return missing;
}
async function archiveClick(event){
  const b=event.target.closest("button");
  if(!b||b.disabled||state.subtab!=="archive")return;
  if(b.hasAttribute("data-archive-more")){archiveLimit+=12;drawArchive();return;}
  if(b.hasAttribute("data-archive-retry"))return loadArchive();
  const t=archiveRows[b.dataset.archiveEdit];
  if(!t)return;
  const mine=same(t.from_team,state.me.id),target=mine?t.to_team:t.from_team;
  if(!allowedTeam(teamById(target)))return;
  if((state.give.length||state.want.length||el("v2PreviewMessage").value.trim())&&
    !confirm("Sostituire la bozza attuale con questa proposta?"))return;
  b.disabled=true;
  try{
    if(t.conditional&&!window.tradeArchiveConditional)throw Error("Clausole in caricamento. Riprova tra poco.");
    await Promise.all([loadPlayers(),loadExtraAssets()]);
    if(!b.isConnected||state.tab!=="proposals")return;
    state.targetId=target;state.give=[];state.want=[];
    for(const id of ["v2GiveSearch","v2WantSearch","v2PreviewMessage"])el(id).value="";
    drawNewForm();
    let missing=[];
    if(t.conditional)missing=await window.tradeArchiveConditional.restore(t,mine);
    else{
      el("ctModeClassic").click();
      el("v2TargetTeam").dispatchEvent(new Event("change"));
      missing=await restoreClassic(t,mine);
    }
    if(!b.isConnected||state.tab!=="proposals")return;
    switchTab("new");
    el("archiveDraft").textContent=missing.length?"Da riselezionare perché non più disponibili: "+missing.join(" · "):
      "Bozza dall’archivio. Controlla e modifica la proposta prima di inviarla.";
    el("archiveDraft").hidden=false;
  }catch(err){alert(err.message||"Impossibile riformulare la proposta.");}
  finally{b.disabled=false;}
}
function refreshPoolPicker(){
 if(state.me&&el("v2GiveBlock")?.classList.contains("is-open"))renderChoices("give");
 if(state.me&&el("v2WantBlock")?.classList.contains("is-open"))renderChoices("want");
}
window.addEventListener("trade-pool-ready",refreshPoolPicker);
window.addEventListener("conditional-archive-ready",()=>{
  refreshPoolPicker();
  if(state.subtab==="archive"&&archiveRows.some(t=>t.conditional)){drawArchive();focusLinkedOffer();}
});

function drawProposals(){
  const data=state.subtab==="received"?received():sent();
  document.querySelectorAll("[data-v2-subtab]").forEach(b=>b.classList.toggle("active",b.dataset.v2Subtab===state.subtab));
  el("v2ReceivedCount").textContent=received().length;
  el("v2SentCount").textContent=sent().length;
  document.dispatchEvent(new Event("trade-subtab-change"));
  if(state.subtab==="archive"){loadArchive();return;}
  archiveVersion++;
  el("v2ProposalItems").innerHTML=data.length?data.map(tradeHTML).join(""):
    '<div class="v2-empty">Nessuna proposta '+(state.subtab==="received"?"ricevuta":"inviata")+' da mostrare.</div>';
}
function irHistoryHTML(r){
  const msg=r.status==="reinstated"?"Reintegrato "+r.player_name+(r.released_player_name?" · Svincolato "+r.released_player_name:"")
    :(r.status==="auto_cut"?"Taglio automatico · ":"Taglio definitivo · ")+r.player_name;
  return '<article class="v2-trade-card"><div class="meta"><strong>🏥 '+esc(teamName(r.team_id))+' · Injury Reserve</strong><span>'+esc(niceDate(r.resolved_at))+'</span></div><p class="v2-trade-message">'+esc(msg)+'</p></article>';
}
function drawHistory(){
  const data=official();
  for(const ir of state.irHistory||[])data.push({ir,id:"ir-"+ir.id,accepted_at:ir.resolved_at});
  const visibleIds=new Set(data.map(t=>str(t.id)));
  // Pure conditional trades have no classic leg. Mixed trades only need a
  // synthetic card if the legacy trade is outside the latest 100 rows.
  for(const o of state.conditionalTrades){
    const id=o.mixed_legacy_trade_id||o.id;
    if(visibleIds.has(str(id)))continue;
    data.push({id,from_team:o.from_team_id,to_team:o.to_team_id,
      status:"accepted",accepted_at:o.accepted_at,created_at:o.created_at});
    visibleIds.add(str(id));
  }
  data.sort((a,b)=>Date.parse(b.accepted_at||b.created_at||0)-Date.parse(a.accepted_at||a.created_at||0));
  el("v2HistoryCount").textContent=data.length+" movimenti ufficiali recenti";
  el("v2HistoryItems").innerHTML=data.length?data.map(t=>t.ir?irHistoryHTML(t.ir):tradeHTML(t)).join(""):
    '<div class="v2-empty">Nessun movimento ufficiale da mostrare.</div>';
}
// La Trade Room condizionata usa lo stesso elenco dei tagli della versione
// classica. Aggiorna i due pannelli dopo l'accettazione senza ricaricare l'app.
window.refreshTradeRoomV2=refreshLiveData;

// Il motore ufficiale viene incluso nella pagina, ma non nella preview separata.
document.addEventListener("DOMContentLoaded",init);
