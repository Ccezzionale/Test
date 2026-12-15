import { supabase } from './supabase.js';

const rose = {};
let fpEligibilityByPlayerId = new Map();
let injuryReserveByTeamId = new Map();
const openRosterTeams = new Set();
const quickRosterFilters = new Map();

function escapeAttribute(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function currentSeasonKey() {
  const now = new Date();
  const year = now.getFullYear();
  return now.getMonth() >= 6
    ? `${year}-${String(year + 1).slice(-2)}`
    : `${year - 1}-${String(year).slice(-2)}`;
}

function formatIrDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${String(value).slice(0, 10)}T00:00:00`));
}

function getIrDay(record) {
  if (!record?.activated_on) return 0;
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Brussels"}).format(new Date());
  return Math.max(1,1+(Date.parse(today)-Date.parse(record.activated_on))/86400000);
}
let myIrTeam = null;
let isIrAdmin = false;
const linkedIR = new URLSearchParams(location.search).get("ir");
function irActions(r,day) {
  if ((!isIrAdmin && (!myIrTeam || myIrTeam!==r.team_id)) || r.status!=="active" || r.compensatory_status!=="used") return "";
  if(day>104) return '<small>Termine scaduto · taglio automatico in corso</small>';
  return `<div class="ir-choices">
    ${isIrAdmin && myIrTeam!==r.team_id?'<small style="flex:1 0 100%;font-weight:700">Gestione amministratore</small>':''}
    <button type="button" data-choice="reinstate" ${day<61?'disabled':''}>${day<61?'🔒 Reintegra dal '+formatIrDate(r.flexible_from):'Reintegra giocatore'}</button>
    <button type="button" data-choice="cut">Taglia definitivamente</button>
  </div>`;
}
function manageIR(team,action,teamName) {
  const r=team.injuryReserve;
  const back=action==="reinstate";
  const modal=document.createElement("dialog");
  modal.className="ir-decision";
  modal.setAttribute("aria-labelledby","ir-question");
  modal.innerHTML=`<form>
    <small>${isIrAdmin && myIrTeam!==r.team_id?"ADMIN · ":""}INJURY RESERVE · ${escapeAttribute(teamName)}</small>
    <h2 id="ir-question">${back?'Reintegra':'Taglia'} ${escapeAttribute(r.player_name)}</h2>
    ${back?'<label>Giocatore da svincolare<select required><option value="">Scegli dalla rosa</option></select></label>':''}
    <p>Lo svincolo è definitivo. Lo slot IR resterà consumato per tutta la stagione.</p>
    <p role="alert"></p>
    <div class="ir-choices"><button type="button">Annulla</button><button type="submit">${back?'Reintegra e svincola':'Conferma taglio'}</button></div>
  </form>`;
  const select=modal.querySelector("select");
  if(select) for(const g of team.giocatori) select.add(new Option([g.nome,g.ruolo,g.squadra].filter(Boolean).join(" · "),g.id));
  const cancel=modal.querySelector("button");
  const submit=modal.querySelector("[type=submit]");
  cancel.onclick=()=>modal.close();
  modal.onclose=()=>modal.remove();
  modal.oncancel=e=>{if(submit.disabled)e.preventDefault()};
  modal.querySelector("form").onsubmit=async e=>{
    e.preventDefault();
    if(submit.disabled)return;
    const out=select?.selectedOptions[0]?.text || r.player_name;
    if(!confirm(teamName+" · "+(back?"Reintegrare "+r.player_name+" e svincolare ":"Svincolare ")+out+" definitivamente? Lo slot IR non sarà riutilizzabile."))return;
    cancel.disabled=submit.disabled=true;
    if(select)select.disabled=true;
    try {
      const {error}=await supabase.rpc("resolve_my_ir",{p_ir_id:r.id,p_action:action,p_cut_id:select?.value||null});
      if(error)throw error;
      modal.close();
      quickRosterFilters.clear();
      await caricaRose();
      alert(back?r.player_name+" reintegrato. Svincolato "+out+".":out+" svincolato definitivamente.");
    } catch(err) {
      modal.querySelector("[role=alert]").textContent=err.message||"Ricarica la rosa e riprova.";
      cancel.disabled=submit.disabled=false;
      if(select)select.disabled=false;
    }
  };
  document.body.append(modal);
  modal.showModal();
}


function isIrPending(record) {
  return record?.status === "offered" ||
    (record?.status === "active" && record?.compensatory_status !== "used");
}

function getIrPhase(record) {
  if (record?.status === "offered") {
    return { label: "Da attivare", className: "pending" };
  }

  if (record?.status === "active" && record?.compensatory_status !== "used") {
    return { label: "In attesa esito", className: "pending" };
  }

  if (!record || record.status !== "active") {
    const labels = {
      reinstated: "Reintegrato",
      cut: "Tagliato",
      auto_cut: "Taglio automatico"
    };
    return { label: labels[record?.status] || "Conclusa", className: "closed" };
  }

  const day = getIrDay(record);
  if (day <= 60) return { label: "Protetto", className: "protected" };
  if (day <= 90) return { label: "Scelta disponibile", className: "flexible" };
  return { label: "Decisione obbligatoria", className: "final" };
}

function renderInjuryReserveSlot(record) {
  if (!record) return "";

  const phase = getIrPhase(record);
  const day = getIrDay(record);
  const progress = Math.min(100, Math.max(2, (day / 104) * 100));
  const safeUrl = /^https?:\/\//i.test(record.medical_source_url || "")
    ? escapeAttribute(record.medical_source_url)
    : "";

  const isActive = record.status === "active";
  const statusClass = isIrPending(record) ? "is-pending" : isActive ? "is-active" : "is-closed";
  const statusDescription = record.status === "offered"
    ? `Concessa il ${formatIrDate(record.offered_on || record.created_at)} · chiamata ancora da attivare`
    : isActive && record.compensatory_status !== "used"
      ? `Chiamata salvata · esito Waiver in attesa`
      : isActive
        ? `Giorno ${day} di 104 · scadenza ${formatIrDate(record.expires_on)}`
        : `${phase.label} · ${formatIrDate(record.resolved_at)}`;

  return `
    <section id="ir-${escapeAttribute(record.id)}" class="team-ir-slot ${statusClass}">
      <div class="team-ir-icon" aria-hidden="true">IR</div>
      <div class="team-ir-copy">
        <span class="team-ir-kicker">Injury Reserve · ${escapeAttribute(record.season_key)}</span>
        <strong class="ir-player-name">${escapeAttribute(record.player_name)}</strong>
        <small>${statusDescription}</small>
        ${isActive && record.compensatory_status === "used"
          ? `<div class="team-ir-progress"><span style="width:${progress}%"></span></div>`
          : ""}
        ${safeUrl ? `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">Fonte medica</a>` : ""}
      </div>
      <span class="team-ir-phase ${phase.className}">${phase.label}</span>
      ${irActions(record,day)}
    </section>
  `;
}

async function caricaEleggibilitaFp() {
  const { data, error } = await supabase.rpc("get_fp_eligibility");

  if (error) {
    console.warn("Eleggibilità FP non disponibile:", error);
    fpEligibilityByPlayerId = new Map();
    return;
  }

  fpEligibilityByPlayerId = new Map(
    (data || []).map(row => [String(row.player_id), row])
  );
}

function slug(s) {
  return String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function variantiNomeSquadra(nomeSquadra) {
  const nome = String(nomeSquadra || "").trim();

  return [
    nome,
    nome.toLowerCase(),
    nome.replaceAll(" ", "_"),
    nome.replaceAll(" ", "_").toLowerCase(),
    nome.replaceAll(" ", "-"),
    nome.replaceAll(" ", "-").toLowerCase(),
    slug(nome)
  ];
}

function buildImageCandidates(dir, nomeSquadra) {
  const estensioni = [".webp", ".jpg", ".jpeg", ".png"];
  const varianti = variantiNomeSquadra(nomeSquadra);
  const paths = [];

  for (const base of varianti) {
    for (const ext of estensioni) {
      paths.push(`${dir}${base}${ext}`);
    }
  }

  return [...new Set(paths)];
}

function applyImageFallback(imgEl, candidates, fallback = "") {
  if (!imgEl || !candidates.length) {
    if (fallback) imgEl.src = fallback;
    return;
  }

  let idx = 0;
  imgEl.src = candidates[idx];

  imgEl.onerror = function () {
    idx++;

    if (idx < candidates.length) {
      this.src = candidates[idx];
    } else if (fallback) {
      this.onerror = null;
      this.src = fallback;
    } else {
      this.style.display = "none";
    }
  };
}

function trovaLogo(nomeSquadra) {
  // Il logo Minnesode esiste con nome misto e spazi: usa il percorso certo,
  // codificato, prima dei tentativi generici. La versione evita cache di 404.
  const normalized = slug(nomeSquadra);
  if (normalized === "minnesode-timberland" || normalized === "minnesode") {
    return [
      "img/Minnesode%20Timberland.webp?v=20261120-minnesode-logo",
      "img/Minnesode%20Timberland.webp",
      ...buildImageCandidates("img/", nomeSquadra)
    ];
  }
  return buildImageCandidates("img/", nomeSquadra);
}

function trovaMaglia(nomeSquadra) {
  const key = String(nomeSquadra || "").trim().toLowerCase();

  const mascotteMap = {
    "bayern christiansen": "img/maglie/bayern-mascotte.webp",
    "team bartowski": "img/maglie/bartowski-mascotte.webp",
    "golden knights": "img/maglie/golden-mascotte.webp",
    "ibla": "img/maglie/ibla-mascotte.webp",
    "fantaugusta": "img/maglie/fantaugusta-mascotte.webp",
    "riverfilo": "img/maglie/riverfilo-mascotte.webp",
    "desperados": "img/maglie/desperados-mascotte.webp",
    "wildboys 78": "img/maglie/wildboys-mascotte.webp",
    "wildboys78": "img/maglie/wildboys-mascotte.webp",
    "pandinicoccolosini": "img/maglie/pandini-mascotte.webp",
    "pokermantra": "img/maglie/pokermantra-mascotte.webp",
    "poker mantra": "img/maglie/pokermantra-mascotte.webp",
    "minnesode timberland": "img/maglie/minnesode-mascotte.webp",
    "minnesota snakes": "img/maglie/snakes-mascotte.webp",
    "atlético leon": "img/maglie/leon-mascotte.webp",
    "eintracht franco 126": "img/maglie/franco-mascotte.webp",
    "fc disoneste": "img/maglie/disoneste-mascotte.webp",
    "athletic pongao": "img/maglie/pongao-mascotte.webp"
  };

  // Le denominazioni Wildboys possono arrivare da Supabase con o senza
  // spazi, numero 78 o separatori. In ogni caso mostra la mascotte,
  // senza ripiegare sulla vecchia immagine della maglia.
  const normalizedTeamKey = slug(nomeSquadra).replace(/-/g, "");
  if (normalizedTeamKey.startsWith("wildboys")) {
    return [
      "img/maglie/wildboys-mascotte.webp",
      "img/maglie/wildboys78-mascotte.webp"
    ];
  }

  const mascotte = mascotteMap[key];

  return mascotte
    ? [mascotte, ...buildImageCandidates("img/maglie/", nomeSquadra)]
    : buildImageCandidates("img/maglie/", nomeSquadra);
}

async function caricaRose() {
  const container = document.getElementById("contenitore-rose");

  if (container) {
    container.innerHTML = "Caricamento rose da Supabase...";
  }

  try {
    myIrTeam=null;
    isIrAdmin=false;
    const {data:{session}}=await supabase.auth.getSession();
    if(session?.user) {
      const {data}=await supabase.from("profiles").select("team_id,role").eq("id",session.user.id).maybeSingle();
      myIrTeam=data?.team_id;
      isIrAdmin=data?.role==="admin";
    }
    Object.keys(rose).forEach(k => delete rose[k]);

    const { data: teams, error: teamsError } = await supabase
      .from("teams")
      .select("id, name, conference")
      .order("name", { ascending: true });

    if (teamsError) throw teamsError;

    const teamsMap = {};

    teams.forEach(team => {
      teamsMap[team.id] = team;

      rose[team.name] = {
        logo: trovaLogo(team.name),
        maglia: trovaMaglia(team.name),
        conference: team.conference || "N/A",
        injuryReserve: null,
        giocatori: []
      };
    });

    const { data: injuryReserveRows, error: injuryReserveError } = await supabase
      .from("injury_reserve")
      .select("*")
      .eq("season_key", currentSeasonKey())
      .order("activated_on", { ascending: false });

    if (injuryReserveError) throw injuryReserveError;

    injuryReserveByTeamId = new Map(
      (injuryReserveRows || []).map(row => [String(row.team_id), row])
    );

    injuryReserveByTeamId.forEach((record, teamId) => {
      const team = teamsMap[teamId];
      if (team && rose[team.name]) {
        rose[team.name].injuryReserve = record;
        if(record.id===linkedIR)openRosterTeams.add(team.name);
      }
    });

    const activeIrPlayerIds = new Set(
      (injuryReserveRows || [])
        .filter(row => row.status === "active")
        .map(row => String(row.player_id))
    );

    const { data: players, error: playersError } = await supabase
      .from("players")
      .select(`
        id,
        name,
        role,
        role_mantra,
        serie_a_team,
            quotation,
        is_u21,
        is_u21_slot,
        is_u21_keeper,
        u21_keeper_year,
        is_fp,
        is_fp_keeper,
        is_top6_protected,
        top6_protected_team_id,
        fp_keeper_year,
        is_rfa_matched,
        owner_team_id,
        status
      `)
      .not("owner_team_id", "is", null)
      .eq("status", "active")
      .order("name", { ascending: true });

    console.log("PLAYERS ASSEGNATI ROSE:", players, playersError);

    if (playersError) throw playersError;

    await caricaEleggibilitaFp();

    players.forEach(p => {
      const team = teamsMap[p.owner_team_id];
      if (!team) return;

      const nomeSquadra = team.name;
      const fpEligibility = fpEligibilityByPlayerId.get(String(p.id));

      if (!rose[nomeSquadra]) {
        rose[nomeSquadra] = {
          logo: trovaLogo(nomeSquadra),
          maglia: trovaMaglia(nomeSquadra),
          conference: team.conference || "N/A",
          injuryReserve: injuryReserveByTeamId.get(String(team.id)) || null,
          giocatori: []
        };
      }

      const playerData = {
        id: p.id,
        nome: p.name || "",
        ruolo: p.role_mantra || p.role || "",
        squadra: p.serie_a_team || "",
        quotazione: p.quotation ?? "",

        fp: !!p.is_fp,
        fpKeeper: !!p.is_fp_keeper,
        fpKeeperYear: p.fp_keeper_year,
        fpEligible: fpEligibility?.eligible === true,
        fpEligibilityReason: fpEligibility?.reason || "",
        fpPersonalCallNumber: fpEligibility?.personal_call_number ?? null,
        fpAcquisitionType: fpEligibility?.acquisition_type || null,
        fpEffectiveQuotation: fpEligibility?.effective_quotation ?? null,

           u21: !!p.is_u21,
        u21Slot: !!p.is_u21_slot,
        u21Keeper: !!p.is_u21_keeper,
        u21KeeperYear: p.u21_keeper_year,
        top6Protected:
  !!p.is_top6_protected &&
  p.owner_team_id === p.top6_protected_team_id,
          
        rfaMatched: !!p.is_rfa_matched
      };

      if (activeIrPlayerIds.has(String(p.id))) {
        rose[nomeSquadra].injuryReserve = {
          ...rose[nomeSquadra].injuryReserve,
          player: playerData
        };
        return;
      }

      rose[nomeSquadra].giocatori.push(playerData);
    });

Object.values(rose).forEach(teamData => {
  teamData.giocatori.sort(sortRoseByMantraLine);
});

    mostraRose();
    popolaFiltri();
    if(linkedIR)requestAnimationFrame(()=>document.getElementById("ir-"+linkedIR)?.scrollIntoView({block:"center"}));

  } catch (e) {
    console.error("Errore nel caricamento rose da Supabase:", e);

    if (container) {
      container.innerHTML = `
        <p>Errore nel caricamento delle rose da Supabase.</p>
      `;
    }
  }
}

function renderPlayerBadges(g) {
  const badges = [];

  /*
    LOGICA BADGE:
    - FP confermato 1° anno       -> img/badges/fp.webp
    - FP confermato 2° anno       -> img/badges/fp-confermato.webp
    - U21 normale                 -> img/badges/u21.webp
    - U21 confermato 1° anno      -> img/badges/u21-confermato.webp
    - U21 confermato 2° anno      -> img/badges/u21-confermato-secondo-anno.webp
    - RFA pareggiato              -> badge testuale giallo RFA
  */

  if (g.fpKeeper) {
    const isSecondYear = Number(g.fpKeeperYear) === 2;
    const src = isSecondYear
      ? "img/badges/fp-confermato.webp"
      : "img/badges/fp.webp";

    badges.push(`
      <img
        class="badge-img badge-img-star"
        src="${src}"
        alt="FP"
        title="${isSecondYear ? "Franchise Player confermato 2° anno" : "Franchise Player confermato 1° anno"}"
      >
    `);
  } else if (g.fp) {
    badges.push(`
      <img
        class="badge-img badge-img-star"
        src="img/badges/fp.webp"
        alt="FP"
        title="Franchise Player"
      >
    `);
  }

  if (g.u21Keeper) {
    const isSecondYear = Number(g.u21KeeperYear) === 2;
    const src = isSecondYear
      ? "img/badges/u21-confermato-secondo-anno.webp"
      : "img/badges/u21-confermato.webp";

    badges.push(`
      <img
        class="badge-img badge-img-star"
        src="${src}"
        alt="U21"
        title="${isSecondYear ? "U21 confermato 2° anno" : "U21 confermato 1° anno"}"
      >
    `);
  } else if (g.u21Slot) {
    badges.push(`
      <img
        class="badge-img badge-img-pill"
        src="img/badges/u21.webp"
        alt="U21"
        title="Under 21"
      >
    `);
  }

if (g.rfaMatched) {
  badges.push(`
    <img
      class="badge-img badge-img-pill"
      src="img/badges/rfa.webp"
      alt="RFA"
      title="RFA pareggiato"
    >
  `);
}
if (g.top6Protected) {
  badges.push(`
    <img
      class="badge-img badge-img-protected"
      src="img/badges/protetto-p6-lucchetto.webp"
      alt="P6"
      title="Giocatore protetto mercato: può generare priorità waiver speciale"
    >
  `);
}

  return badges.join("");
}

function getTeamStats(giocatori = []) {
  return {
    totale: giocatori.length,
    fp: giocatori.filter(g => g.fp || g.fpKeeper).length,
    fpEleggibili: giocatori.filter(g => g.fpEligible).length,
    u21: giocatori.filter(g => g.u21Slot).length,
    rfa: giocatori.filter(g => g.rfaMatched).length,
    protetti: giocatori.filter(g => g.top6Protected).length
  };
}

function aggiornaEmptyState() {
  const container = document.getElementById("contenitore-rose");
  if (!container) return;

  const cards = [...container.querySelectorAll(".box-rosa")];
  const visibleCards = cards.filter(card => card.style.display !== "none");

  let empty = document.getElementById("rose-empty-state");

  if (!empty) {
    empty = document.createElement("div");
    empty.id = "rose-empty-state";
    empty.innerHTML = `
      <div class="rose-empty-icon">🔎</div>
      <strong>Nessun risultato trovato</strong>
      <span>Prova a cambiare giocatore, squadra o conference.</span>
    `;
    container.appendChild(empty);
  }

  empty.style.display = visibleCards.length === 0 ? "flex" : "none";
}

function renderRosterStats(stats, irRecord) {
  const irText = !irRecord
    ? "0/1"
    : irRecord.status === "offered"
      ? "Da attivare"
      : irRecord.status === "active"
        ? irRecord.compensatory_status === "used" ? "Attiva" : "In attesa"
        : "Usata";
  const irClass = !irRecord ? "" : isIrPending(irRecord) ? "has-ir ir-pending" : "has-ir";
  const stat = (number, label, extra = "") =>
    `<div class="rose-stat ${extra}"><strong>${number}</strong><small>${label}</small></div>`;
  return `<div class="team-roster-meta" aria-label="Statistiche della rosa">
    ${stat(stats.totale, "Giocatori")}
    ${stat(stats.fp, "FP attivi")}
    ${stat(stats.fpEleggibili, "FP eleggibili")}
    ${stat(stats.u21, "U21")}
    ${stat(stats.rfa, "RFA")}
    ${stat(stats.protetti, "P6 protetti")}
    ${stat(irText, "Injury Reserve", irClass)}
  </div>`;
}

function filterRosterPlayer(player, quick) {
  if (quick === "FP") return player.fp || player.fpKeeper;
  if (quick === "U21") return player.u21Slot || player.u21Keeper;
  if (quick === "P6") return player.top6Protected;
  if (quick === "IR") return false;
  return true;
}

function highlightRosterName(name, query) {
  const text = String(name || "");
  if (!query) return escapeAttribute(text);
  const index = text.toLocaleLowerCase("it").indexOf(query);
  if (index < 0) return escapeAttribute(text);
  return `${escapeAttribute(text.slice(0, index))}<mark class="evidenziato">${escapeAttribute(text.slice(index, index + query.length))}</mark>${escapeAttribute(text.slice(index + query.length))}`;
}

function renderGroupedRoster(players, query) {
  const groups = [
    {rank: 1, title: "Portieri"},
    {rank: 2, title: "Difensori"},
    {rank: 3, title: "Centrocampisti"},
    {rank: 4, title: "Attaccanti"},
    {rank: 99, title: "Altri ruoli"}
  ];
  return groups.map(group => {
    const members = players.filter(player => getMainRoleRank(player.ruolo) === group.rank);
    if (!members.length) return "";
    return `<section class="roster-group" aria-label="${group.title}">
      <h3 class="roster-group-title"><span>${group.title}</span><span class="roster-group-count">${members.length}</span></h3>
      ${members.map(player => `<div class="roster-player-row">
        <span class="roster-role">${escapeAttribute(player.ruolo)}</span>
        <div class="roster-player-info nome"><span class="roster-person-name">${player.fpEligible
          ? `<strong class="fp-eligible-next" title="${escapeAttribute(player.fpEligibilityReason || "Eleggibile FP per la prossima stagione")}">${highlightRosterName(player.nome, query)}</strong>`
          : highlightRosterName(player.nome, query)}</span><span class="roster-player-badges">${renderPlayerBadges(player)}</span></div>
        <span class="roster-seriea">${escapeAttribute(player.squadra)}</span>
      </div>`).join("")}
    </section>`;
  }).join("");
}

function renderQuickFilters(nome, quick, hasIr) {
  const options = [
    ["all", "Tutti"],
    ["FP", "FP"],
    ["U21", "U21"],
    ["P6", "P6"],
    ["IR", "IR"]
  ];
  return `<div class="roster-quick-wrap">
    <span class="roster-quick-title">Visualizza</span>
    <div class="roster-quick-filters" role="group" aria-label="Filtra giocatori di ${escapeAttribute(nome)}">
    ${options.map(([key, label]) => `<button type="button" class="roster-quick-filter" data-roster-filter="${key}" aria-pressed="${quick === key}" ${key === "IR" && !hasIr ? "disabled" : ""}>${label}</button>`).join("")}
    </div>
  </div>`;
}

function mostraRose() {
  const container = document.getElementById("contenitore-rose");
  if (!container) return;
  container.innerHTML = "";

  const nomeCercato = (document.getElementById("filtro-nome")?.value || "").trim().toLocaleLowerCase("it");
  const conference = document.getElementById("filtro-conference")?.value || "Tutte";
  const squadra = document.getElementById("filtro-squadra")?.value || "Tutte";

  for (const [nome, data] of Object.entries(rose)) {
    if (conference !== "Tutte" && data.conference !== conference) continue;
    if (squadra !== "Tutte" && nome !== squadra) continue;

    const irRecord = data.injuryReserve;
    const matchesIr = !!irRecord && String(irRecord.player_name || "").toLocaleLowerCase("it").includes(nomeCercato);
    const matchesPlayer = data.giocatori.some(player => String(player.nome).toLocaleLowerCase("it").includes(nomeCercato));
    if (nomeCercato && !matchesPlayer && !matchesIr) continue;

    const quick = quickRosterFilters.get(nome) || "all";
    const players = data.giocatori.filter(player =>
      (!nomeCercato || String(player.nome).toLocaleLowerCase("it").includes(nomeCercato)) &&
      filterRosterPlayer(player, quick)
    );
    const showIr = !!irRecord && (quick === "all" || quick === "IR") && (!nomeCercato || matchesIr);
    const isOpen = openRosterTeams.has(nome) || !!nomeCercato;
    const stats = getTeamStats(data.giocatori);

    const div = document.createElement("article");
    div.className = `box-rosa giocatore${isOpen ? " is-open" : ""}`;
    div.setAttribute("data-squadra", nome);
    div.setAttribute("data-conference", data.conference || "N/A");

    const header = document.createElement("div");
    header.className = "logo-nome";
    const iconsWrap = document.createElement("div");
    iconsWrap.className = "team-icons";

    const imgLogo = document.createElement("img");
    imgLogo.alt = `Logo ${nome}`;
    imgLogo.className = "team-logo";
    imgLogo.loading = "lazy";
    applyImageFallback(imgLogo, data.logo, "img/default.png");

    const imgMascotte = document.createElement("img");
    imgMascotte.alt = `Mascotte ${nome}`;
    imgMascotte.className = "team-shirt";
    imgMascotte.loading = "lazy";
    applyImageFallback(imgMascotte, data.maglia);

    iconsWrap.append(imgLogo, imgMascotte);

    const nameWrap = document.createElement("div");
    nameWrap.className = "team-title-wrap";
    const name = document.createElement("span");
    name.className = "team-name";
    name.textContent = nome;
    const conferenceBadge = document.createElement("small");
    conferenceBadge.className = "team-conference-badge";
    conferenceBadge.textContent = data.conference || "N/A";

    const meta = document.createElement("div");
    meta.innerHTML = renderRosterStats(stats, irRecord);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "roster-toggle";
    const rosterId = `roster-${slug(nome)}`;
    toggleBtn.setAttribute("aria-controls", rosterId);
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
    function updateToggle() {
      const opened = div.classList.contains("is-open");
      toggleBtn.innerHTML = `<span>${opened ? "Chiudi rosa" : "Mostra rosa"}</span><strong aria-hidden="true">${opened ? "−" : "+"}</strong>`;
      toggleBtn.setAttribute("aria-expanded", String(opened));
    }
    toggleBtn.addEventListener("click", () => {
      const opened = div.classList.toggle("is-open");
      if (opened) openRosterTeams.add(nome);
      else openRosterTeams.delete(nome);
      updateToggle();
    });
    updateToggle();

    nameWrap.append(name, conferenceBadge, meta.firstElementChild, toggleBtn);
    header.append(iconsWrap, nameWrap);
    div.appendChild(header);

    const rosterBody = document.createElement("div");
    rosterBody.className = "roster-body";
    rosterBody.id = rosterId;
    const resultContent = renderGroupedRoster(players, nomeCercato);
    rosterBody.innerHTML = `${renderQuickFilters(nome, quick, !!irRecord)}
      ${showIr ? renderInjuryReserveSlot(irRecord) : ""}
      ${resultContent || (!showIr ? '<div class="roster-empty-filter">Nessun giocatore con questo filtro.</div>' : "")}`;

    rosterBody.querySelectorAll("[data-roster-filter]").forEach(button => {
      button.addEventListener("click", () => {
        quickRosterFilters.set(nome, button.getAttribute("data-roster-filter"));
        openRosterTeams.add(nome);
        mostraRose();
      });
    });

    rosterBody.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>manageIR(data,b.dataset.choice,nome));
    div.appendChild(rosterBody);
    container.appendChild(div);
  }
  aggiornaEmptyState();
}

function popolaFiltri() {
  const selectSquadra = document.getElementById("filtro-squadra");
  const selectConference = document.getElementById("filtro-conference");

  if (!selectSquadra || !selectConference) return;

  selectSquadra.innerHTML = '<option value="Tutte">Tutte le squadre</option>';
  selectConference.innerHTML = '<option value="Tutte">Tutte le Conference</option>';

  const squadreSet = new Set();
  const conferenceSet = new Set();

  for (const squadra in rose) {
    squadreSet.add(squadra);
    conferenceSet.add(rose[squadra]?.conference || "N/A");
  }

  Array.from(squadreSet).sort().forEach(sq => {
    const option = document.createElement("option");
    option.value = sq;
    option.textContent = sq;
    selectSquadra.appendChild(option);
  });

  Array.from(conferenceSet).sort().forEach(conf => {
    const option = document.createElement("option");
    option.value = conf;
    option.textContent = conf;
    selectConference.appendChild(option);
  });
}

function filtraGiocatori() {
  mostraRose();
}

function sortRoseByMantraLine(a, b) {
  const aRank = getMainRoleRank(a.ruolo || "");
  const bRank = getMainRoleRank(b.ruolo || "");

  if (aRank !== bRank) {
    return aRank - bRank;
  }

  const aRoleDetail = getRoleDetailRank(a.ruolo || "");
  const bRoleDetail = getRoleDetailRank(b.ruolo || "");

  if (aRoleDetail !== bRoleDetail) {
    return aRoleDetail - bRoleDetail;
  }

  const roleCompare = String(a.ruolo || "").localeCompare(String(b.ruolo || ""), "it", {
    sensitivity: "base"
  });

  if (roleCompare !== 0) {
    return roleCompare;
  }

  return String(a.nome || "").localeCompare(String(b.nome || ""), "it", {
    sensitivity: "base"
  });
}

function getMainRoleRank(roleValue) {
  const rawRole = String(roleValue || "").toUpperCase().trim();

  const roles = rawRole
    .split(/[;,/|\s]+/)
    .map(role => role.trim())
    .filter(Boolean);

  // Portieri
  if (
    roles.includes("P") ||
    roles.includes("POR") ||
    roles.includes("PORTIERE") ||
    roles.includes("PORTIERI") ||
    rawRole.startsWith("P ")
  ) {
    return 1;
  }

  // Difesa
  if (
    roles.some(role =>
      ["DD", "DC", "DS", "B", "E"].includes(role)
    )
  ) {
    return 2;
  }

  // Centrocampo
  if (
    roles.some(role =>
      ["M", "C", "T", "W"].includes(role)
    )
  ) {
    return 3;
  }

  // Attacco
  if (
    roles.some(role =>
      ["A", "PC"].includes(role)
    )
  ) {
    return 4;
  }

  return 99;
}

function getRoleDetailRank(roleValue) {
  const rawRole = String(roleValue || "").toUpperCase().trim();

  const roles = rawRole
    .split(/[;,/|\s]+/)
    .map(role => role.trim())
    .filter(Boolean);

  const order = [
    "P",
    "POR",
    "DC",
    "DD",
    "DS",
    "B",
    "E",
    "M",
    "C",
    "T",
    "W",
    "A",
    "PC"
  ];

  for (const role of order) {
    if (roles.includes(role)) {
      return order.indexOf(role) + 1;
    }
  }

  return 999;
}

function resetFiltri() {
  const filtroNome = document.getElementById("filtro-nome");
  const filtroConference = document.getElementById("filtro-conference");
  const filtroSquadra = document.getElementById("filtro-squadra");
  if (filtroNome) filtroNome.value = "";
  if (filtroConference) filtroConference.value = "Tutte";
  if (filtroSquadra) filtroSquadra.value = "Tutte";
  quickRosterFilters.clear();
  openRosterTeams.clear();
  mostraRose();
}

window.resetFiltri = resetFiltri;

window.addEventListener("DOMContentLoaded", () => {
  document.getElementById("filtro-nome")?.addEventListener("input", () => { quickRosterFilters.clear(); filtraGiocatori(); });
  document.getElementById("filtro-conference")?.addEventListener("change", filtraGiocatori);
  document.getElementById("filtro-squadra")?.addEventListener("change", filtraGiocatori);

  caricaRose();
});
