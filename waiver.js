import { supabase } from "./supabase.js";
import { loadResultsRows } from "./results-source.js";

/* ===============================
   ELEMENTI BASE
================================ */

const teamNameEl = document.getElementById("teamName");
const teamConferenceEl = document.getElementById("teamConference");
const activePhaseEl = document.getElementById("activePhase");
const activeWeekEl = document.getElementById("activeWeek");

const myWaiverCallsEl = document.getElementById("myWaiverCalls");
const callMessageEl = document.getElementById("callMessage");

const myCompensatoryCallsEl = document.getElementById("myCompensatoryCalls");
const allCompensatoryCallsEl = document.getElementById("allCompensatoryCalls");
const calculateHighCompensatoryBtn = document.getElementById("calculateHighCompensatoryBtn");
const calculateCompensatoryBtn = document.getElementById("calculateCompensatoryBtn");

const allCallsEl = document.getElementById("allCalls");
const publicWaiverOrderEl = document.getElementById("publicWaiverOrder");
const injuryReserveListEl = document.getElementById("injuryReserveList");

const adminPanel = document.getElementById("adminPanel");
const generateWaiverOrderBtn = document.getElementById("generateWaiverOrderBtn");
const saveWaiverOrderBtn = document.getElementById("saveWaiverOrderBtn");

const calculateSlot1Btn = document.getElementById("calculateSlot1Btn");
const calculateSlot1SBtn = document.getElementById("calculateSlot1SBtn");
const calculateSlot2Btn = document.getElementById("calculateSlot2Btn");
const calculateSlot2SBtn = document.getElementById("calculateSlot2SBtn");

const waiverOrderMessageEl = document.getElementById("waiverOrderMessage");
const waiverOrderAdminEl = document.getElementById("waiverOrderAdmin");

const searchInput = document.getElementById("searchInput");
const freeAgentsTableBody = document.querySelector("#freeAgentsTable tbody");
const roleFilter = document.getElementById("roleFilter");
const serieATeamFilter = document.getElementById("serieATeamFilter");
const u21Filter = document.getElementById("u21Filter");

const activePhaseSelect = document.getElementById("activePhaseSelect");
const activeWeekInput = document.getElementById("activeWeekInput");

const highCompensatoryOpenInput = document.getElementById("highCompensatoryOpenInput");
const highCompensatoryCloseInput = document.getElementById("highCompensatoryCloseInput");

const slot1OpenInput = document.getElementById("slot1OpenInput");
const slot1CloseInput = document.getElementById("slot1CloseInput");

const slot1SOpenInput = document.getElementById("slot1SOpenInput");
const slot1SCloseInput = document.getElementById("slot1SCloseInput");

const slot2OpenInput = document.getElementById("slot2OpenInput");
const slot2CloseInput = document.getElementById("slot2CloseInput");

const slot2SOpenInput = document.getElementById("slot2SOpenInput");
const slot2SCloseInput = document.getElementById("slot2SCloseInput");

const compensatoryOpenInput = document.getElementById("compensatoryOpenInput");
const compensatoryCloseInput = document.getElementById("compensatoryCloseInput");
const compensatorySlot2OpenInput = document.getElementById("compensatorySlot2OpenInput");
const compensatorySlot2CloseInput = document.getElementById("compensatorySlot2CloseInput");
const highCompensatorySlot2OpenInput = document.getElementById("highCompensatorySlot2OpenInput");
const highCompensatorySlot2CloseInput = document.getElementById("highCompensatorySlot2CloseInput");

const adminCompTeamSelect = document.getElementById("adminCompTeamSelect");
const adminCompTierSelect = document.getElementById("adminCompTierSelect");
const adminCompPriorityInput = document.getElementById("adminCompPriorityInput");
const adminCompModeSelect = document.getElementById("adminCompModeSelect");
const adminCompReasonSelect = document.getElementById("adminCompReasonSelect");
const adminCompReasonNoteInput = document.getElementById("adminCompReasonNoteInput");
const addCompensatoryBtn = document.getElementById("addCompensatoryBtn");

const setStandardFridayBtn = document.getElementById("setStandardFridayBtn");
const setPlayoffFridayBtn = document.getElementById("setPlayoffFridayBtn");
const saveWaiverSettingsBtn = document.getElementById("saveWaiverSettingsBtn");
const settingsMessageEl = document.getElementById("settingsMessage");

// Admin UI compatta / workspace
const adminWorkspaceTabsEl = document.getElementById("adminWorkspaceTabs");
const adminWaiverWorkspaceEl = document.getElementById("adminWaiverWorkspace");
const adminCompensatoryWorkspaceEl = document.getElementById("adminCompensatoryWorkspace");
const adminActiveContextEl = document.getElementById("adminActiveContext");
const adminPhaseSummaryEl = document.getElementById("adminPhaseSummary");
const adminWeekSummaryEl = document.getElementById("adminWeekSummary");
const adminCallsSummaryEl = document.getElementById("adminCallsSummary");
const adminCompSummaryEl = document.getElementById("adminCompSummary");
const adminOrderPanelTitleEl = document.getElementById("adminOrderPanelTitle");
const adminCallsPanelTitleEl = document.getElementById("adminCallsPanelTitle");
const adminCompPanelTitleEl = document.getElementById("adminCompPanelTitle");
const adminCompPanelSubtitleEl = document.getElementById("adminCompPanelSubtitle");
const adminCompensatoryDialogEl = document.getElementById("adminCompensatoryDialog");
const openAdminCompensatoryDialogBtn = document.getElementById("openAdminCompensatoryDialogBtn");
const closeAdminCompensatoryDialogBtn = document.getElementById("closeAdminCompensatoryDialogBtn");

const fantacalcioFileInput = document.getElementById("fantacalcioFileInput");
const applyFantacalcioListoneBtn = document.getElementById("applyFantacalcioListoneBtn");
const fantacalcioListoneMessage = document.getElementById("fantacalcioListoneMessage");
const fantacalcioListonePreview = document.getElementById("fantacalcioListonePreview");

const teamLogoEl = document.getElementById("teamLogo");
const heroPriorityEl = document.getElementById("heroPriority");

const adminViewAsSelect = document.getElementById("adminViewAsSelect");
const adminViewAsBtn = document.getElementById("adminViewAsBtn");
const adminViewAsResetBtn = document.getElementById("adminViewAsResetBtn");
const adminViewAsBanner = document.getElementById("adminViewAsBanner");
const adminViewAsBannerTeam = document.getElementById("adminViewAsBannerTeam");
const adminViewAsBannerResetBtn = document.getElementById("adminViewAsBannerResetBtn");

const waiverTradePartnerSelect = document.getElementById("waiverTradePartnerSelect");
const waiverTradeOfferAssetsEl = document.getElementById("waiverTradeOfferAssets");
const waiverTradeRequestAssetsEl = document.getElementById("waiverTradeRequestAssets");
const waiverTradeNoteInput = document.getElementById("waiverTradeNoteInput");
const waiverTradeSubmitBtn = document.getElementById("waiverTradeSubmitBtn");
const waiverTradeMessageEl = document.getElementById("waiverTradeMessage");
const waiverTradeReceivedEl = document.getElementById("waiverTradeReceived");
const waiverTradeSentEl = document.getElementById("waiverTradeSent");
const waiverTradeHistoryEl = document.getElementById("waiverTradeHistory");
const waiverTradeReceivedCountEl = document.getElementById("waiverTradeReceivedCount");
const waiverTradeSentCountEl = document.getElementById("waiverTradeSentCount");
const mobileTradesBadge = document.getElementById("mobileTradesBadge");

/* ===============================
   STATO APP
================================ */

let currentTeam = null;
let currentSettings = null;
let currentUserEmail = null;
let currentUserIsAdmin = false;
let currentRealTeam = null;

const WAIVER_VIEW_AS_STORAGE_KEY = "waiver_admin_view_as_team_id";

let teamsCache = [];
let teamMap = {};
let waiverOrderRows = [];
let myOrderRows = [];
let mySavedCalls = [];
let freeAgents = [];
let myOwnedPlayers = [];
let myReplacementCandidates = [];
let freeAgentsSortKey = "name";
let freeAgentsSortDirection = "asc";

let activeWaiverOrderId = null;
let draggedAdminOrderId = null;
let draggedAdminGroupKey = null;

let activeAdminWorkspaceView = "waiver-1";
let adminReceivedCallsCount = 0;
let adminCompensatoryCount = 0;

let myCompensatoryCalls = [];
let activeCompensatoryCallId = null;
let activeCompensatoryChoiceRound = 1;
let activeInjuryReserveRows = [];
let currentTeamIrPlayerIds = new Set();

let playerSelectionOrigin = null;

let pendingFantacalcioRows = [];
let pendingFantacalcioFileName = "";

const WAIVER_TRADE_DEFAULT_FUTURE_WEEKS = 6;
const WAIVER_TRADE_CONFERENCE_LAST_WEEK = 15;
let waiverTradeAssets = [];
let waiverCallTrades = [];

function getWaiverTradeFutureWeeks() {
  if (isConferencePhase()) {
    return Math.max(
      WAIVER_TRADE_CONFERENCE_LAST_WEEK -
        Number(currentSettings?.active_week || 1),
      0
    );
  }

  return WAIVER_TRADE_DEFAULT_FUTURE_WEEKS;
}

function isMobileWaiverView() {
  return window.matchMedia("(max-width: 768px)").matches;
}

function activateWaiverMobileTab(tabName) {
  const tabButtons = document.querySelectorAll("[data-waiver-mobile-tab]");
  const panels = document.querySelectorAll("[data-waiver-mobile-panel]");

  if (!tabButtons.length || !panels.length) return;

  tabButtons.forEach(button => {
    const isActive = button.dataset.waiverMobileTab === tabName;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-selected", String(isActive));
  });

  panels.forEach(panel => {
    const isActive = panel.dataset.waiverMobilePanel === tabName;
    panel.classList.toggle("mobile-panel-active", isActive);
  });
}

function syncWaiverMobileTabColumns() {
  const tabs = document.querySelector(".waiver-mobile-tabs");
  if (!tabs) return;

  const visibleCount = Array.from(
    tabs.querySelectorAll("[data-waiver-mobile-tab]")
  ).filter(button => getComputedStyle(button).display !== "none").length;

  tabs.style.setProperty(
    "--waiver-mobile-tab-count",
    String(Math.max(visibleCount, 1))
  );
}

function scrollWaiverElementIntoView(element, block = "start") {
  if (!element) return;

  requestAnimationFrame(() => {
    element.scrollIntoView({
      behavior: "smooth",
      block
    });
  });
}

function setPlayerSelectionContext(text = "") {
  const contextEl = document.getElementById("playerSelectionContext");
  if (!contextEl) return;

  if (!text) {
    contextEl.hidden = true;
    contextEl.textContent = "";
    return;
  }

  contextEl.hidden = false;
  contextEl.textContent = text;
}

function clearPlayerSelectionState() {
  activeWaiverOrderId = null;
  activeCompensatoryCallId = null;
  activeCompensatoryChoiceRound = 1;
  playerSelectionOrigin = null;

  document
    .querySelectorAll(".dynamic-call-card.active-call-target")
    .forEach(card => card.classList.remove("active-call-target"));

  setPlayerSelectionContext("");
}

function beginWaiverPlayerSelection(orderId) {
  const orderRow = myOrderRows.find(
    row => String(row.id) === String(orderId)
  );

  const savedCall = getCallByOrderId(orderId);

  if (!orderRow) {
    setMessage("Chiamata non trovata: ricarica il waiver.", true);
    return;
  }
  if (!isSlotOpen(orderRow.slot)) {
    setMessage(getRegularSlotStatusMessage(orderRow.slot), true);
    syncRegularWaiverCallAvailability();
    return;
  }
  if (isFinalizedWaiverCall(savedCall)) {
    setMessage("Questa chiamata è già stata elaborata.", true);
    return;
  }

  setActiveCallCard(orderId);

  playerSelectionOrigin = {
    type: "waiver",
    id: String(orderId)
  };

  setPlayerSelectionContext(
    `🎯 Stai scegliendo il giocatore da acquistare per Chiamata #${orderRow.priority_number} · Slot ${normalizeSlot(orderRow.slot)}`
  );

  if (isMobileWaiverView()) {
    activateWaiverMobileTab("calls");
  }

  scrollWaiverElementIntoView(
    document.querySelector(".free-agents-card"),
    "start"
  );
}

function beginCompensatoryPlayerSelection(callId, choiceRound = 1) {
  const call = myCompensatoryCalls.find(
    item => String(item.id) === String(callId)
  );

  if (!call) {
    setMessage("Compensativa non trovata.", true);
    return;
  }

  const normalizedRound = Number(choiceRound) === 2 ? 2 : 1;

  if (!canEditCompensatorySlot(call, normalizedRound)) {
    setMessage("Questo slot non è aperto o non è disponibile per la chiamata.", true);
    return;
  }
  setActiveCompensatoryCallCard(callId, normalizedRound);
  activeCompensatoryChoiceRound = normalizedRound;

  playerSelectionOrigin = {
    type: "compensatory",
    id: String(callId),
    choiceRound: normalizedRound
  };

  setPlayerSelectionContext(
    `🎯 Stai scegliendo la ${normalizedRound}ª scelta per Compensativa #${call.priority_order || "-"}`
  );

  if (isMobileWaiverView()) {
    activateWaiverMobileTab("calls");
  }

  scrollWaiverElementIntoView(
    document.querySelector(".free-agents-card"),
    "start"
  );
}

function finishPlayerSelection(origin) {
  if (!origin) return;

  const targetSelector =
    origin.type === "compensatory"
      ? `.compensatory-call-card[data-call-id="${origin.id}"][data-comp-slot="${origin.choiceRound || 1}"]`
      : `.dynamic-call-card[data-order-id="${origin.id}"]`;

  if (isMobileWaiverView()) {
    activateWaiverMobileTab(
      origin.type === "compensatory" ? "extra" : "calls"
    );
  }

  clearPlayerSelectionState();

  scrollWaiverElementIntoView(
    document.querySelector(targetSelector),
    "center"
  );
}

/* ===============================
   HELPERS
================================ */

function getTeamLogoPath(teamName) {
  if (!teamName) return "";
  return `img/${teamName}.webp`;
}

function formatWaiverDateTime(value) {
  if (!value) return "";

  const rawValue = String(value).trim();

  // Se Supabase restituisce l'orario senza timezone,
  // lo trattiamo come UTC.
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(rawValue);

  const date = new Date(
    hasTimezone ? rawValue : `${rawValue}Z`
  );

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleString("it-IT", {
    timeZone: "Europe/Brussels",
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function isConferencePhase() {
  return (currentSettings?.active_phase || "").toLowerCase() === "conference";
}

function isPlayoffPhase() {
  return (currentSettings?.active_phase || "").toLowerCase() === "playoff";
}

function normalizeSlot(slot) {
  return String(slot || "").toUpperCase();
}

function isFinalizedWaiverCall(call) {
  const status = String(call?.status || "").toLowerCase();
  return status === "won" || status === "lost";
}

function normalizePlayerName(name) {
  return (name || "")
    .toLowerCase()
    .replace(/\s*\([^)]*\)/g, "")
    .trim();
}

function parseQuotation(value) {
  const n = Number(String(value ?? "").replace(",", ".").trim());
  return Number.isFinite(n) ? n : 0;
}

function findMyOwnedPlayerById(playerId) {
  if (!playerId) return null;

  return myOwnedPlayers.find(player =>
    String(player.id) === String(playerId)
  ) || null;
}

function findFreeAgentById(playerId) {
  if (!playerId) return null;

  return freeAgents.find(player =>
    String(player.id) === String(playerId)
  ) || null;
}

function validateU21WaiverRule(playerOutId, playerInId) {
  const playerOut = findMyOwnedPlayerById(playerOutId);
  const playerIn = findFreeAgentById(playerInId);

  if (!playerOut || !playerIn) {
    return { valid: true };
  }

  // Regola SOLO per U21 normali.
  // Gli U21 confermati/keeper non entrano in questa regola.
  const isDroppingNormalU21 = playerOut.is_u21_slot === true;

  if (!isDroppingNormalU21) {
    return { valid: true };
  }

  const incomingIsU21 = playerIn.is_u21 === true;
  const incomingQuotation = parseQuotation(playerIn.quotation);

  if (!incomingIsU21) {
    return {
      valid: false,
      message: `${playerOut.name} è un U21 normale: puoi svincolarlo solo per prendere un altro U21.`
    };
  }

  if (incomingQuotation > 5) {
    return {
      valid: false,
      message: `${playerOut.name} è un U21 normale: puoi svincolarlo solo per un U21 con quotazione uguale o inferiore a 5. ${playerIn.name} ha quotazione ${incomingQuotation}.`
    };
  }

  return { valid: true };
}

function getPriorityGroupForTeam(team) {
  if (isConferencePhase()) {
    return team.conference || "Senza Conference";
  }

  return "Totale";
}

function getCompensatoryGroupForTeamId(teamId) {
  if (!isConferencePhase()) {
    return "Totale";
  }

  const team = teamMap[teamId];

  return team?.conference || "Senza Conference";
}

function getCompensatoryReasonLabel(call) {
  const reasonType = String(call?.reason_type || "trade").toLowerCase();
  const note = String(call?.reason_note || "").trim();

  if (reasonType === "serie_a_exit") {
    return note || "giocatore uscito dalla Serie A";
  }

  if (reasonType === "injury_reserve") {
    return note || "Injury Reserve";
  }

  if (reasonType === "other") {
    return note || "compensativa speciale";
  }

  return note || "trade sbilanciata";
}

function escapeWaiverHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function localWaiverDateValue() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function getIrDay(record) {
  if (!record?.activated_on) return 0;
  const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Brussels"}).format(new Date());
  return Math.max(1,1+(Date.parse(today)-Date.parse(record.activated_on))/86400000);
}

function getIrPhase(record) {
  const day = getIrDay(record);
  if (day <= 60) return { label: "Protetto", className: "protected" };
  if (day <= 90) return { label: "Scelta disponibile", className: "flexible" };
  return { label: "Decisione obbligatoria", className: "final" };
}

function formatIrDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(`${String(value).slice(0, 10)}T00:00:00`));
}

function renderInjuryReserveMonitor() {
  if (!injuryReserveListEl) return;

  if (!activeInjuryReserveRows.length) {
    injuryReserveListEl.innerHTML = `
      <div class="ir-monitor-empty">
        <strong>Nessuna IR attiva</strong>
        <span>Gli slot attivati compariranno qui.</span>
      </div>
    `;
    return;
  }

  injuryReserveListEl.innerHTML = activeInjuryReserveRows.map(record => {
    const team = teamMap[record.team_id];
    const phase = getIrPhase(record);
    const day = getIrDay(record);
    const progress = Math.min(100, Math.max(2, (day / 104) * 100));

    return `
      <article class="ir-monitor-row">
        <div class="ir-monitor-icon">IR</div>
        <div class="ir-monitor-main">
          <strong>${escapeWaiverHtml(record.player_name)}</strong>
          <span>${escapeWaiverHtml(team?.name || "Squadra sconosciuta")}</span>
          <small>Giorno ${day} di 104 · scadenza ${formatIrDate(record.expires_on)}</small>
          <div class="ir-monitor-progress"><span style="width:${progress}%"></span></div>
        </div>
        <span class="ir-monitor-phase ${phase.className}">${phase.label}</span>
      </article>
    `;
  }).join("");
}

async function loadInjuryReserveMonitor() {
  if (!injuryReserveListEl) return;

  const { data, error } = await supabase
    .from("injury_reserve")
    .select("id, team_id, player_id, player_name, activated_on, expires_on, status, compensatory_status")
    .eq("status", "active")
    .order("expires_on", { ascending: true });

  if (error) {
    console.error("Errore caricamento Injury Reserve:", error);
    injuryReserveListEl.innerHTML = "<p>Errore nel caricamento delle Injury Reserve.</p>";
    return;
  }

  activeInjuryReserveRows = data || [];
  currentTeamIrPlayerIds = new Set(
    activeInjuryReserveRows
      .filter(record => String(record.team_id) === String(currentTeam?.id))
      .map(record => String(record.player_id))
  );
  renderInjuryReserveMonitor();
}

function getCompensatoryModeLabel(call) {
  return call?.requires_player_out
    ? "sostituzione 1→1"
    : "solo ingresso";
}

function getCompensatoryStatusLabel(status) {
  const normalizedStatus = String(status || "pending").toLowerCase();

  if (normalizedStatus === "submitted") return "salvata";
  if (normalizedStatus === "second_round") return "richiamo disponibile: da compilare";
  if (normalizedStatus === "second_submitted") return "richiamo salvato";
  if (normalizedStatus === "won") return "assegnata";
  if (normalizedStatus === "lost") return "non assegnata";
  if (normalizedStatus === "manual_required") return "da risolvere manualmente";
  if (normalizedStatus === "cancelled") return "annullata";
  return "da compilare";
}

function normalizeCompensatoryTier(value) {
  const tier = typeof value === "object" ? value?.priority_tier : value;
  return String(tier || "normal").toLowerCase() === "high"
    ? "high"
    : "normal";
}

function getCompensatoryTierLabel(value) {
  const tier = typeof value === "object"
    ? normalizeCompensatoryTier(value?.priority_tier)
    : normalizeCompensatoryTier(value);

  return tier === "high"
    ? "Compensativa prioritaria"
    : "Compensativa normale";
}

function getCompensatoryTierShortLabel(value) {
  return normalizeCompensatoryTier(
    typeof value === "object" ? value?.priority_tier : value
  ) === "high"
    ? "Prioritaria"
    : "Normale";
}

function getCompensatoryTierSortValue(value) {
  return normalizeCompensatoryTier(
    typeof value === "object" ? value?.priority_tier : value
  ) === "high"
    ? 0
    : 1;
}

function sortCompensatoryCalls(a, b) {
  return (
    getCompensatoryTierSortValue(a) - getCompensatoryTierSortValue(b) ||
    (Number(a?.priority_order) || 999) - (Number(b?.priority_order) || 999) ||
    String(a?.id || "").localeCompare(String(b?.id || ""))
  );
}

function getCompensatoryPositionLabel(callOrPriority, tierValue = null) {
  const call = typeof callOrPriority === "object" ? callOrPriority : null;
  const tier = normalizeCompensatoryTier(call || tierValue);
  const priority = call
    ? Number(call.priority_order) || "-"
    : Number(callOrPriority) || "-";

  return `${tier === "high" ? "P" : "C"}${priority}`;
}

function isInjuryCompensatoryCall(call) {
  return Boolean(call?.injury_reserve_id) ||
    String(call?.reason_type || "").toLowerCase() === "injury_reserve";
}

function isCompensatoryOrderEditable(calls = []) {
  if (isAdminViewingAsTeam() || calls.length < 2) return false;
  if (!calls.every(call => String(call.status || "pending") === "pending")) {
    return false;
  }

  const { closeAt } = getCompensatoryTimesForTier(calls[0]);
  return !closeAt || new Date() < new Date(closeAt);
}

function buildCompensatoryOrderManager(tier, calls = []) {
  if (calls.length < 2) return null;

  const sortedCalls = calls.slice().sort(sortCompensatoryCalls);
  // Le IR vanno sempre dopo tutte le altre compensative dello stesso tier.
  // Il manager può invertire solo posizioni del medesimo tipo.
  const positionsForCall = call => sortedCalls
    .filter(other => isInjuryCompensatoryCall(other) === isInjuryCompensatoryCall(call))
    .map(other => Number(other.priority_order))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const hasSwappablePositions = sortedCalls.some(call => positionsForCall(call).length >= 2);
  const canEdit = isCompensatoryOrderEditable(sortedCalls) && hasSwappablePositions;
  const hasSubmittedCall = sortedCalls.some(
    call => String(call.status || "pending") !== "pending"
  );

  const manager = document.createElement("section");
  manager.className = `my-compensatory-order-manager compensatory-tier-${tier}`;
  manager.dataset.tier = tier;
  manager.innerHTML = `
    <div class="my-compensatory-order-head">
      <div>
        <strong>Scegli come usare le tue priorità</strong>
        <span>Assegna ogni diritto a una delle tue posizioni ${tier === "high" ? "prioritarie" : "compensative"}. Le IR rimangono dopo le altre compensative.</span>
      </div>
      <span class="my-compensatory-order-count">${sortedCalls.length} diritti</span>
    </div>

    <div class="my-compensatory-order-list">
      ${sortedCalls.map(call => `
        <div class="my-compensatory-order-row">
          <div class="my-compensatory-order-reason">
            <strong>${escapeWaiverHtml(getCompensatoryReasonLabel(call))}</strong>
            <span>Attualmente ${getCompensatoryPositionLabel(call)}</span>
          </div>
          <label>
            Posizione
            <select
              class="my-compensatory-order-select"
              data-tier="${tier}"
              data-call-id="${call.id}"
              data-selected-priority="${call.priority_order}"
              ${canEdit && positionsForCall(call).length > 1 ? "" : "disabled"}
            >
              ${positionsForCall(call).map(priority => `
                <option value="${priority}" ${Number(call.priority_order) === priority ? "selected" : ""}>
                  ${getCompensatoryPositionLabel(priority, tier)}
                </option>
              `).join("")}
            </select>
          </label>
        </div>
      `).join("")}
    </div>

    <div class="my-compensatory-order-actions">
      <small>
        ${
          canEdit
            ? "Puoi cambiare l’ordine solo tra chiamate dello stesso tipo, senza spostare le altre squadre."
            : hasSubmittedCall
              ? "Ordine bloccato perché almeno una chiamata è già stata inviata."
              : !hasSwappablePositions
                ? "Le Injury Reserve rimangono dopo le compensative ordinarie."
                : "Ordine non modificabile dopo la chiusura della finestra."
        }
      </small>
      <button
        type="button"
        class="primary-btn save-compensatory-order-btn"
        data-tier="${tier}"
        ${canEdit ? "" : "disabled"}
      >
        Salva ordine
      </button>
    </div>
  `;

  return manager;
}

function getGeneratedSlots() {
  if (isPlayoffPhase()) {
    return ["1", "1S", "2", "2S"];
  }

  return ["1", "2"];
}

function getRecallSlotAfterLoss(slot) {
  const normalizedSlot = normalizeSlot(slot);

  if (normalizedSlot === "1") return "2";

  // In caso playoff, se vuoi usare anche i supplementari:
  if (normalizedSlot === "1S") return "2S";

  return null;
}

async function activateRecallSlotForLosers(currentSlot, loserEntries = []) {
  console.log("=== RICHIAMO AUTOMATICO START ===", {
    currentSlot,
    loserEntries,
    currentSettings
  });

  if (!currentSettings || !loserEntries.length) {
    console.warn("Stop richiamo: mancano settings o loserEntries vuoto.");
    return 0;
  }

  const recallSlot = getRecallSlotAfterLoss(currentSlot);

  console.log("Slot richiamo calcolato:", {
    currentSlot,
    recallSlot
  });

  if (!recallSlot) return 0;

  const losersByPackage = new Map();
  let activated = 0;

  loserEntries.forEach(entry => {
    const call = entry.call;
    const order = entry.order;

    const loserTeamId = call.owner_team_id || call.team_id;
    const packageOriginalTeamId =
      order?.original_team_id || call.original_team_id || loserTeamId;
    const conference = order?.conference || call.conference || "Totale";

    console.log("Analizzo loser:", {
      call,
      order,
      loserTeamId,
      packageOriginalTeamId,
      conference
    });

    if (!loserTeamId || !packageOriginalTeamId) return;

    const key = `${loserTeamId}__${packageOriginalTeamId}__${conference}`;

    if (!losersByPackage.has(key)) {
      losersByPackage.set(key, {
        teamId: loserTeamId,
        originalTeamId: packageOriginalTeamId,
        conference
      });
    }
  });

  console.log(
    "Pacchetti persi da richiamare:",
    Array.from(losersByPackage.values())
  );

  for (const loser of losersByPackage.values()) {
    console.log("Cerco riga waiver_order richiamo:", {
      week: currentSettings.active_week,
      phase: currentSettings.active_phase,
      conference: loser.conference,
      slot: recallSlot,
      original_team_id: loser.originalTeamId,
      owner_team_id: loser.teamId
    });

    const { data: recallOrder, error: recallOrderError } = await supabase
      .from("waiver_order")
      .select("id, owner_team_id, original_team_id, conference, slot, priority_number")
      .eq("week", currentSettings.active_week)
      .eq("phase", currentSettings.active_phase)
      .eq("conference", loser.conference)
      .eq("slot", recallSlot)
      .eq("original_team_id", loser.originalTeamId)
      .maybeSingle();

    console.log("Risultato ricerca richiamo:", {
      recallOrder,
      recallOrderError
    });

    if (recallOrderError) {
      console.error("Errore ricerca richiamo waiver:", recallOrderError);
      continue;
    }

    if (!recallOrder) {
      console.warn("Nessuna chiamata richiamo trovata per:", loser);
      continue;
    }

    if (
      recallOrder.owner_team_id &&
      String(recallOrder.owner_team_id) !== String(loser.teamId)
    ) {
      console.warn("Richiamo già assegnato ad altra squadra, non sovrascrivo:", {
        recallOrder,
        loser
      });
      continue;
    }

    const { data: updatedRecall, error: updateError } = await supabase
      .from("waiver_order")
      .update({
        owner_team_id: loser.teamId,
        updated_at: new Date().toISOString()
      })
      .eq("id", recallOrder.id)
      .select("id, owner_team_id, original_team_id, conference, slot, priority_number")
      .maybeSingle();

    console.log("Risultato update richiamo:", {
      updatedRecall,
      updateError
    });

    if (updateError) {
      console.error("Errore assegnazione richiamo waiver:", updateError);
      continue;
    }

    if (
      updatedRecall &&
      String(updatedRecall.owner_team_id) === String(loser.teamId)
    ) {
      activated++;
    }
  }

  console.log("=== RICHIAMO AUTOMATICO END ===");
  return activated;
}

async function syncRecallSlotsFromLostCalls(sourceSlot) {
  if (!currentSettings) return 0;

  const normalizedSourceSlot = normalizeSlot(sourceSlot);
  const recallSlot = getRecallSlotAfterLoss(normalizedSourceSlot);

  if (!recallSlot) return 0;

  const { data: lostCalls, error: lostError } = await supabase
    .from("waiver_calls")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("slot", normalizedSourceSlot)
    .eq("status", "lost");

  if (lostError) {
    console.error("Errore caricamento chiamate perse per richiamo:", lostError);
    return 0;
  }

  if (!lostCalls || lostCalls.length === 0) {
    console.log("Nessuna chiamata persa da sincronizzare.");
    return 0;
  }

  let activated = 0;

  for (const call of lostCalls) {
    const loserTeamId = call.owner_team_id || call.team_id;
    const packageOriginalTeamId = call.original_team_id || loserTeamId;
    const conference = call.conference || "Totale";

    if (!loserTeamId || !packageOriginalTeamId) continue;

    const { data: recallOrder, error: recallOrderError } = await supabase
      .from("waiver_order")
      .select("id, owner_team_id, original_team_id, conference, slot")
      .eq("week", currentSettings.active_week)
      .eq("phase", currentSettings.active_phase)
      .eq("conference", conference)
      .eq("slot", recallSlot)
      .eq("original_team_id", packageOriginalTeamId)
      .maybeSingle();

    if (recallOrderError) {
      console.error("Errore ricerca slot richiamo:", recallOrderError);
      continue;
    }

    if (!recallOrder) {
      console.warn("Slot richiamo non trovato per chiamata persa:", call);
      continue;
    }

    if (
      recallOrder.owner_team_id &&
      String(recallOrder.owner_team_id) !== String(loserTeamId)
    ) {
      console.warn("Slot richiamo già assegnato ad altra squadra:", {
        recallOrder,
        call
      });
      continue;
    }

    const { data: updatedRecall, error: updateError } = await supabase
      .from("waiver_order")
      .update({
        owner_team_id: loserTeamId,
        updated_at: new Date().toISOString()
      })
      .eq("id", recallOrder.id)
      .select("id, owner_team_id")
      .maybeSingle();

    if (updateError) {
      console.error("Errore aggiornamento slot richiamo:", updateError);
      continue;
    }

    if (updatedRecall && String(updatedRecall.owner_team_id) === String(loserTeamId)) {
      activated++;
    }
  }
console.log(`Richiami sincronizzati da chiamate lost nello slot ${recallSlot}:`, activated);

  return activated;
}

function populateFreeAgentsFilters() {
  if (!serieATeamFilter) return;

  const currentTeam = serieATeamFilter.value;

  const serieATeams = [...new Set(
    freeAgents
      .map(player => player.serieATeam)
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));

  serieATeamFilter.innerHTML = `
    <option value="">Tutte le squadre</option>
    ${serieATeams
      .map(team => `<option value="${team}">${team}</option>`)
      .join("")}
  `;

  serieATeamFilter.value = currentTeam;
}

function getCompensatoryTimes() {
  if (!currentSettings) return { openAt: null, closeAt: null };

  return {
    openAt: currentSettings.compensatory_open_at || null,
    closeAt: currentSettings.compensatory_close_at || null
  };
}

function getCompensatoryTimesForTier(value, slot = 1) {
  const tier = normalizeCompensatoryTier(typeof value === "object" ? value?.priority_tier : value);
  if (Number(slot) === 2) {
    const prefix = tier === "high" ? "high_compensatory_slot2" : "compensatory_slot2";
    return { openAt: currentSettings?.[prefix + "_open_at"] || null,
      closeAt: currentSettings?.[prefix + "_close_at"] || null };
  }
  if (tier === "high") return {
    openAt: currentSettings?.high_compensatory_open_at || currentSettings?.slot1_open_at || null,
    closeAt: currentSettings?.high_compensatory_close_at || currentSettings?.slot1_close_at || null
  };
  return getCompensatoryTimes();
}
function isCompensatoryOpen(value = "normal", slot = 1) {
  const { openAt, closeAt } = getCompensatoryTimesForTier(value, slot);
  if (!openAt || !closeAt) return false;
  return Date.now() >= new Date(openAt).getTime() && Date.now() < new Date(closeAt).getTime();
}
function getCompensatoryPublishAt(value = "normal", slot = 1) {
  return getCompensatoryTimesForTier(value, slot).closeAt;
}
function hasCompensatoryRecall(call) {
  return call.first_round_status === "lost" ||
    ["second_round", "second_submitted", "manual_required"].includes(call.status) ||
    Number(call.winning_round) === 2;
}
function canEditCompensatorySlot(call, slot) {
  if (isAdminViewingAsTeam() || !isCompensatoryOpen(call, slot)) return false;
  return Number(slot) === 2
    ? ["second_round", "second_submitted"].includes(call.status)
    : ["pending", "submitted"].includes(call.status || "pending");
}
function compensatorySlotWindowLabel(tier, slot) {
  const { openAt, closeAt } = getCompensatoryTimesForTier(tier, slot);
  if (!openAt || !closeAt) return "Orari da impostare dall’admin";
  return "Apre " + formatWaiverDateTime(openAt) + " · chiude " + formatWaiverDateTime(closeAt);
}

function areCompensatoryResultsPublic(value = "normal") {
  const publishAt = getCompensatoryPublishAt(value);

  if (!publishAt) return false;

  return new Date() >= new Date(publishAt);
}

function getSlotTimes(slot) {
  if (!currentSettings) return { openAt: null, closeAt: null };

  const normalizedSlot = normalizeSlot(slot);

  if (normalizedSlot === "1") {
    return {
      openAt: currentSettings.slot1_open_at,
      closeAt: currentSettings.slot1_close_at
    };
  }

  if (normalizedSlot === "1S") {
    return {
      openAt: currentSettings.slot1s_open_at,
      closeAt: currentSettings.slot1s_close_at
    };
  }

  if (normalizedSlot === "2") {
    return {
      openAt: currentSettings.slot2_open_at,
      closeAt: currentSettings.slot2_close_at
    };
  }

  if (normalizedSlot === "2S") {
    return {
      openAt: currentSettings.slot2s_open_at,
      closeAt: currentSettings.slot2s_close_at
    };
  }

  return { openAt: null, closeAt: null };
}

function isSlotOpen(slot) {
  const { openAt, closeAt } = getSlotTimes(slot);
  const now = new Date();

  if (!openAt || !closeAt) return true;

  return now >= new Date(openAt) && now < new Date(closeAt);
}

// Usato sia al clic sia durante l'aggiornamento della UI per evitare pulsanti
// ancora attivi dopo la chiusura effettiva dello slot.
function getRegularSlotStatusMessage(slot) {
  const normalizedSlot = normalizeSlot(slot);
  const { openAt, closeAt } = getSlotTimes(slot);
  const now = Date.now();
  if (closeAt && now >= new Date(closeAt).getTime()) {
    return `Slot ${normalizedSlot} chiuso alle ${formatWaiverDateTime(closeAt)}.`;
  }
  if (openAt && now < new Date(openAt).getTime()) {
    return `Slot ${normalizedSlot} non ancora aperto: apre ${formatWaiverDateTime(openAt)}.`;
  }
  return `Slot ${normalizedSlot} non disponibile in questo momento.`;
}

function isSlotPublic(slot) {
  const { closeAt } = getSlotTimes(slot);
  const now = new Date();

  if (!closeAt) return false;

  return now >= new Date(closeAt);
}

function setMessage(text, isError = false) {
  if (!callMessageEl) return;

  callMessageEl.textContent = text || "";
  callMessageEl.style.color = isError ? "#dc2626" : "#334155";
}

function setAdminMessage(text, isError = false) {
  if (!waiverOrderMessageEl) return;

  waiverOrderMessageEl.textContent = text || "";
  waiverOrderMessageEl.style.color = isError ? "#dc2626" : "#334155";
}

function setActiveCallCard(orderId) {
  if (isAdminViewingAsTeam()) return;
  activeWaiverOrderId = orderId;
  activeCompensatoryCallId = null;
  activeCompensatoryChoiceRound = 1;

  document.querySelectorAll(".dynamic-call-card").forEach(card => {
    card.classList.toggle(
      "active-call-target",
      card.dataset.orderId === String(orderId)
    );
  });

  document.querySelectorAll(".compensatory-call-card").forEach(card => {
    card.classList.remove("active-call-target");
  });
}

function setActiveCompensatoryCallCard(callId, slot = 1) {
  if (isAdminViewingAsTeam()) return;
  activeCompensatoryCallId = callId;
  activeWaiverOrderId = null;
  document.querySelectorAll(".dynamic-call-card").forEach(card => {
    card.classList.toggle("active-call-target",
      card.dataset.callId === String(callId) && card.dataset.compSlot === String(slot));
  });
}

function getCallByOrderId(orderId) {
  return mySavedCalls.find(call => String(call.waiver_order_id) === String(orderId));
}

function getAdminOrderGroupKey(row) {
  return `${row.conference || "Totale"}__slot_${normalizeSlot(row.slot)}`;
}

function groupRowsByConferenceAndSlot(rows) {
  const groups = {};

  rows.forEach(row => {
    const conference = row.conference || "Totale";
    const slot = normalizeSlot(row.slot);
    const key = `${conference}__slot_${slot}`;

    if (!groups[key]) {
      groups[key] = {
        conference,
        slot,
        rows: []
      };
    }

    groups[key].rows.push(row);
  });

  Object.values(groups).forEach(group => {
    group.rows.sort((a, b) => a.priority_number - b.priority_number);
  });

  return groups;
}

function sortGroupKeys(keys) {
  return keys.sort((a, b) => {
    const order = [
      "Conference League__slot_1",
      "Conference League__slot_1S",
      "Conference League__slot_2",
      "Conference League__slot_2S",
      "Conference Championship__slot_1",
      "Conference Championship__slot_1S",
      "Conference Championship__slot_2",
      "Conference Championship__slot_2S",
      "Totale__slot_1",
      "Totale__slot_1S",
      "Totale__slot_2",
      "Totale__slot_2S"
    ];

    const indexA = order.indexOf(a);
    const indexB = order.indexOf(b);

    if (indexA !== -1 || indexB !== -1) {
      return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
    }

    return a.localeCompare(b);
  });
}

function getAdminWorkspaceMeta(view = activeAdminWorkspaceView) {
  const meta = {
    "waiver-1": { label: "Waiver · Slot 1", slot: "1", type: "waiver" },
    "waiver-1S": { label: "Waiver · Slot 1S", slot: "1S", type: "waiver" },
    "waiver-2": { label: "Waiver · Slot 2", slot: "2", type: "waiver" },
    "waiver-2S": { label: "Waiver · Slot 2S", slot: "2S", type: "waiver" },
    "comp-normal": { label: "Compensative normali", tier: "normal", type: "comp" },
    "comp-high": { label: "Compensative prioritarie", tier: "high", type: "comp" }
  };

  return meta[view] || meta["waiver-1"];
}

function syncAdminCommandCenter() {
  if (adminPhaseSummaryEl) {
    const phase = String(currentSettings?.active_phase || "-");
    adminPhaseSummaryEl.textContent = phase === "round_robin"
      ? "Round Robin"
      : phase.charAt(0).toUpperCase() + phase.slice(1);
  }

  if (adminWeekSummaryEl) {
    adminWeekSummaryEl.textContent = currentSettings?.active_week || "-";
  }

  if (adminCallsSummaryEl) {
    adminCallsSummaryEl.textContent = String(adminReceivedCallsCount || 0);
  }

  if (adminCompSummaryEl) {
    adminCompSummaryEl.textContent = String(adminCompensatoryCount || 0);
  }

  if (adminActiveContextEl) {
    adminActiveContextEl.textContent = getAdminWorkspaceMeta().label;
  }
}

function applyAdminWorkspaceView() {
  if (!adminWorkspaceTabsEl) {
    syncAdminCommandCenter();
    return;
  }

  const playoff = isPlayoffPhase();

  if (!playoff && ["waiver-1S", "waiver-2S"].includes(activeAdminWorkspaceView)) {
    activeAdminWorkspaceView = "waiver-1";
  }

  const meta = getAdminWorkspaceMeta();

  adminWorkspaceTabsEl
    .querySelectorAll("[data-admin-workspace-view]")
    .forEach(button => {
      const view = button.dataset.adminWorkspaceView;
      const isSupplementalWaiver = view === "waiver-1S" || view === "waiver-2S";
      button.hidden = isSupplementalWaiver && !playoff;

      const active = view === activeAdminWorkspaceView;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });

  const compensatoryView = meta.type === "comp";

  if (adminWaiverWorkspaceEl) {
    adminWaiverWorkspaceEl.hidden = compensatoryView;
  }

  if (adminCompensatoryWorkspaceEl) {
    adminCompensatoryWorkspaceEl.hidden = !compensatoryView;
  }

  document.querySelectorAll("[data-admin-calc-view]").forEach(button => {
    button.hidden = button.dataset.adminCalcView !== activeAdminWorkspaceView;
  });

  if (meta.type === "waiver") {
    const slot = normalizeSlot(meta.slot);

    if (adminOrderPanelTitleEl) {
      adminOrderPanelTitleEl.textContent = `Ordine Waiver · Slot ${slot}`;
    }

    if (adminCallsPanelTitleEl) {
      adminCallsPanelTitleEl.textContent = `Chiamate ricevute · Slot ${slot}`;
    }

    document
      .querySelectorAll("#waiverOrderAdmin [data-admin-waiver-slot]")
      .forEach(group => {
        group.hidden = normalizeSlot(group.dataset.adminWaiverSlot) !== slot;
      });

    document
      .querySelectorAll("#allCalls [data-admin-waiver-slot]")
      .forEach(group => {
        group.hidden = normalizeSlot(group.dataset.adminWaiverSlot) !== slot;
      });
  } else {
    const tier = normalizeCompensatoryTier(meta.tier);

    if (adminCompPanelTitleEl) {
      adminCompPanelTitleEl.textContent = tier === "high"
        ? "Compensative prioritarie"
        : "Compensative normali";
    }

    if (adminCompPanelSubtitleEl) {
      adminCompPanelSubtitleEl.textContent = tier === "high"
        ? "Le prioritarie vengono risolte prima del waiver. Sono qui in fondo solo per tenere pulito l’admin quotidiano."
        : "Le normali vengono risolte dopo il waiver e sono la sezione compensative usata più spesso.";
    }

    const compGroups = Array.from(
      document.querySelectorAll("#allCompensatoryCalls [data-admin-comp-tier]")
    );

    let visibleCompGroups = 0;

    compGroups.forEach(group => {
      const visible = normalizeCompensatoryTier(group.dataset.adminCompTier) === tier;
      group.hidden = !visible;
      if (visible) visibleCompGroups += 1;
    });

    let filteredEmpty = document.getElementById("adminCompFilteredEmpty");

    if (!filteredEmpty && allCompensatoryCallsEl) {
      filteredEmpty = document.createElement("div");
      filteredEmpty.id = "adminCompFilteredEmpty";
      filteredEmpty.className = "admin-empty-state";
      allCompensatoryCallsEl.appendChild(filteredEmpty);
    }

    if (filteredEmpty) {
      filteredEmpty.hidden = adminCompensatoryCount === 0 || visibleCompGroups > 0;
      filteredEmpty.innerHTML = tier === "high"
        ? "<strong>Nessuna compensativa prioritaria</strong><span>Perfetto. Questa tab può continuare a vivere la sua serena vita annuale.</span>"
        : "<strong>Nessuna compensativa normale</strong><span>Non ci sono chiamate normali attive per questa settimana.</span>";
    }
  }

  syncAdminCommandCenter();
}

function setAdminWorkspaceView(view) {
  if (!view) return;
  activeAdminWorkspaceView = view;
  applyAdminWorkspaceView();
}

function openAdminCompensatoryDialog() {
  if (!adminCompensatoryDialogEl) return;

  if (adminCompTierSelect) {
    adminCompTierSelect.value = activeAdminWorkspaceView === "comp-high"
      ? "high"
      : "normal";
  }

  if (typeof adminCompensatoryDialogEl.showModal === "function") {
    adminCompensatoryDialogEl.showModal();
  } else {
    adminCompensatoryDialogEl.setAttribute("open", "");
  }
}

function closeAdminCompensatoryDialog() {
  if (!adminCompensatoryDialogEl) return;

  if (typeof adminCompensatoryDialogEl.close === "function") {
    adminCompensatoryDialogEl.close();
  } else {
    adminCompensatoryDialogEl.removeAttribute("open");
  }
}

function setupAdminWorkspace() {
  adminWorkspaceTabsEl
    ?.querySelectorAll("[data-admin-workspace-view]")
    .forEach(button => {
      button.addEventListener("click", () => {
        setAdminWorkspaceView(button.dataset.adminWorkspaceView);
      });
    });

  openAdminCompensatoryDialogBtn?.addEventListener("click", openAdminCompensatoryDialog);
  closeAdminCompensatoryDialogBtn?.addEventListener("click", closeAdminCompensatoryDialog);

  adminCompensatoryDialogEl?.addEventListener("click", event => {
    if (event.target === adminCompensatoryDialogEl) {
      closeAdminCompensatoryDialog();
    }
  });

  applyAdminWorkspaceView();
}

function updateHeroPriority() {
  if (!heroPriorityEl) return;

  if (!myOrderRows || myOrderRows.length === 0) {
    heroPriorityEl.textContent = "-";
    return;
  }

  const firstOpenCall =
    myOrderRows.find(row => isSlotOpen(row.slot)) ||
    myOrderRows[0];

  heroPriorityEl.textContent = firstOpenCall?.priority_number
    ? `#${firstOpenCall.priority_number}`
    : "-";
}

/* ===============================
   CLASSIFICHE PER ORDINE WAIVER
================================ */

const GOAL_BASE = 66;
const GOAL_STEP = 6;

function teamKey(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[👑🎖️💀]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function cleanTeamName(name) {
  return String(name || "")
    .replace(/[👑🎖️💀]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseNumber(value) {
  const n = parseFloat(String(value || "").replace(",", ".").trim());
  return Number.isFinite(n) ? n : 0;
}

function pointsToGoals(points) {
  const p = parseNumber(points);
  if (p < GOAL_BASE) return 0;
  return 1 + Math.floor((p - GOAL_BASE) / GOAL_STEP);
}

function parseCSV(text) {
  const rows = [];
  let field = "";
  let row = [];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];

    if (c === '"') {
      if (inQuotes && text[i + 1] === '"') {
        field += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      row.push(field);
      field = "";
    } else if ((c === "\n" || c === "\r") && !inQuotes) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      field = "";
      row = [];
    } else {
      field += c;
    }
  }

  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  const headers = rows.shift().map(h => String(h || "").trim());

  return rows
    .filter(r => r.some(c => String(c || "").trim() !== ""))
    .map(r => {
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = String(r[i] ?? "").trim();
      });
      return obj;
    });
}

async function fetchStatsRows() {
  const rows = await loadResultsRows();
  return removeDuplicateStatsRows(rows);
}

function removeDuplicateStatsRows(rows) {
  const seen = new Set();

  return rows.filter(r => {
    const key = [
      String(r.GW || "").trim(),
      String(r.GW_Stagionale || "").trim(),
      cleanTeamName(r.Team),
      cleanTeamName(r.Opponent),
      String(r.PointsFor || "").replace(",", ".").trim(),
      String(r.PointsAgainst || "").replace(",", ".").trim(),
      String(r.Conference || "").trim()
    ].join("|");

    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

function getStatsRowsForConference(rows, conferenceName) {
  return rows.filter(r => {
    const team = cleanTeamName(r.Team);
    const opponent = cleanTeamName(r.Opponent);
    const pf = parseNumber(r.PointsFor);
    const pa = parseNumber(r.PointsAgainst);
    const conference = String(r.Conference || "").trim();
    const phase = String(r.Phase || "").trim();

    if (!team || !opponent) return false;
    if (pf === 0 && pa === 0) return false;
    if (phase !== "Regular") return false;

    return conference === conferenceName;
  });
}

function buildStandingsFromRows(rows) {
  const table = new Map();

  rows.forEach(r => {
    const squadra = cleanTeamName(r.Team);
    const key = teamKey(squadra);

    if (!key) return;

    const pf = parseNumber(r.PointsFor);
    const pa = parseNumber(r.PointsAgainst);

    const gf = pointsToGoals(pf);
    const gs = pointsToGoals(pa);

    if (!table.has(key)) {
      table.set(key, {
        squadra,
        g: 0,
        v: 0,
        n: 0,
        p: 0,
        gf: 0,
        gs: 0,
        pt: 0,
        mp: 0
      });
    }

    const rec = table.get(key);

    rec.g += 1;
    rec.gf += gf;
    rec.gs += gs;
    rec.mp += pf;

    if (gf > gs) {
      rec.v += 1;
      rec.pt += 3;
    } else if (gf === gs) {
      rec.n += 1;
      rec.pt += 1;
    } else {
      rec.p += 1;
    }
  });

  return Array.from(table.values()).sort((a, b) => {
    return (
      b.pt - a.pt ||
      b.mp - a.mp ||
      b.gf - a.gf ||
      (a.gs - b.gs) ||
      a.squadra.localeCompare(b.squadra)
    );
  });
}

function mergeStandings(...standingsLists) {
  const merged = new Map();

  standingsLists.flat().forEach(r => {
    const key = teamKey(r.squadra);

    if (!merged.has(key)) {
      merged.set(key, {
        squadra: r.squadra,
        g: 0,
        v: 0,
        n: 0,
        p: 0,
        gf: 0,
        gs: 0,
        pt: 0,
        mp: 0
      });
    }

    const rec = merged.get(key);

    rec.g += r.g;
    rec.v += r.v;
    rec.n += r.n;
    rec.p += r.p;
    rec.gf += r.gf;
    rec.gs += r.gs;
    rec.pt += r.pt;
    rec.mp += r.mp;
  });

  return Array.from(merged.values()).sort((a, b) => {
    return (
      b.pt - a.pt ||
      b.mp - a.mp ||
      b.gf - a.gf ||
      (a.gs - b.gs) ||
      a.squadra.localeCompare(b.squadra)
    );
  });
}

function buildWaiverPriorityMapFromStats(rows) {
  const confLeague = buildStandingsFromRows(
    getStatsRowsForConference(rows, "Conf A")
  );

  const confChampionship = buildStandingsFromRows(
    getStatsRowsForConference(rows, "Conf B")
  );

  const roundRobin = buildStandingsFromRows(
    getStatsRowsForConference(rows, "Unificata")
  );

  const totale = mergeStandings(
    confLeague,
    confChampionship,
    roundRobin
  );

  return {
    "Conference League": confLeague.slice().reverse(),
    "Conference Championship": confChampionship.slice().reverse(),
    "Totale": totale.slice().reverse()
  };
}

function getTeamPriorityIndex(teamName, priorityList) {
  const key = teamKey(teamName);
  const index = priorityList.findIndex(row => teamKey(row.squadra) === key);

  return index === -1 ? 999 : index;
}

async function sortWaiverGroupsByStandings(groups) {
  const statsRows = await fetchStatsRows();
  const priorityMap = buildWaiverPriorityMapFromStats(statsRows);

  Object.keys(groups).forEach(groupKey => {
    const priorityList = priorityMap[groupKey] || [];
    const missingTeams = groups[groupKey]
      .filter(team => getTeamPriorityIndex(team.name, priorityList) === 999)
      .map(team => team.name);

    if (priorityList.length === 0 || missingTeams.length > 0) {
      const details = missingTeams.length
        ? ` Squadre non trovate: ${missingTeams.join(", ")}.`
        : "";

      throw new Error(
        `Classifica ${groupKey} incompleta: trovate ${priorityList.length} squadre su ${groups[groupKey].length}.${details}`
      );
    }

    groups[groupKey].sort((a, b) => {
      const rankA = getTeamPriorityIndex(a.name, priorityList);
      const rankB = getTeamPriorityIndex(b.name, priorityList);

      if (rankA !== rankB) return rankA - rankB;

      return a.name.localeCompare(b.name);
    });
  });
}


function isAdminViewingAsTeam() {
  return Boolean(
    currentUserIsAdmin &&
    currentRealTeam &&
    currentTeam &&
    String(currentRealTeam.id) !== String(currentTeam.id)
  );
}

function renderCurrentTeamIdentity() {
  if (!currentTeam) return;

  if (teamNameEl) {
    teamNameEl.textContent = currentTeam.name || "Squadra";
  }

  if (teamConferenceEl) {
    teamConferenceEl.textContent = currentTeam.conference || "Non assegnata";
  }

  if (teamLogoEl) {
    teamLogoEl.style.display = "";
    teamLogoEl.src = getTeamLogoPath(currentTeam.name);
    teamLogoEl.alt = `Logo ${currentTeam.name}`;

    teamLogoEl.onerror = () => {
      teamLogoEl.style.display = "none";
    };
  }
}

function populateAdminViewAsSelect() {
  if (!adminViewAsSelect || !currentUserIsAdmin) return;

  const selectedValue = isAdminViewingAsTeam()
    ? String(currentTeam.id)
    : "";

  adminViewAsSelect.innerHTML = `
    <option value="">Seleziona squadra</option>
    ${
      (teamsCache || [])
        .slice()
        .sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")))
        .map(team => `
          <option value="${team.id}">
            ${team.name}${String(team.id) === String(currentRealTeam?.id) ? " (la mia)" : ""}
          </option>
        `)
        .join("")
    }
  `;

  adminViewAsSelect.value = selectedValue;
}

function updateAdminViewAsUI() {
  const active = isAdminViewingAsTeam();

  document.body.classList.toggle("waiver-view-as-mode", active);

  if (adminViewAsBanner) {
    adminViewAsBanner.style.display = active ? "flex" : "none";
  }

  if (adminViewAsBannerTeam) {
    adminViewAsBannerTeam.textContent = active
      ? currentTeam?.name || "Squadra"
      : "-";
  }

  const adminMobileTab = document.querySelector(".admin-mobile-tab");

  if (active) {
    if (adminPanel) adminPanel.style.display = "none";
    if (adminMobileTab) adminMobileTab.style.display = "none";

    const currentAdminTab = document.querySelector(
      '.waiver-mobile-tab[data-waiver-mobile-tab="admin"].active'
    );

    if (currentAdminTab) {
      document
        .querySelector('.waiver-mobile-tab[data-waiver-mobile-tab="calls"]')
        ?.click();
    }
  } else if (currentUserIsAdmin) {
    if (adminPanel) adminPanel.style.display = "block";
    if (adminMobileTab) adminMobileTab.style.display = "";
  }

  populateAdminViewAsSelect();
  syncWaiverMobileTabColumns();
}

function blockTeamWriteWhileViewingAs() {
  if (!isAdminViewingAsTeam()) return false;

  setMessage(
    `Modalità test: stai visualizzando come ${currentTeam?.name || "un'altra squadra"}. Le modifiche sono disabilitate.`,
    true
  );

  return true;
}

async function refreshTeamScopedWaiverView() {
  activeWaiverOrderId = null;
  activeCompensatoryCallId = null;
  activeCompensatoryChoiceRound = 1;

  myOrderRows = [];
  mySavedCalls = [];
  myCompensatoryCalls = [];
  myOwnedPlayers = [];
  myReplacementCandidates = [];
  freeAgents = [];
  waiverTradeAssets = [];
  waiverCallTrades = [];

  renderCurrentTeamIdentity();
  updateAdminViewAsUI();

  await loadInjuryReserveMonitor();
  await loadMyOwnedPlayers();
  await loadMyReplacementCandidates();
  await loadMyWaiverCalls();
  await loadWaiverCallTrades();
  await loadMyCompensatoryCalls();
  await loadFreeAgents();

  updateAdminViewAsUI();
}

async function enterAdminViewAsTeam(teamId) {
  if (!currentUserIsAdmin) return;

  const targetTeam = teamMap[teamId];

  if (!targetTeam) {
    setAdminMessage("Squadra da visualizzare non trovata.", true);
    return;
  }

  if (String(targetTeam.id) === String(currentRealTeam?.id)) {
    await exitAdminViewAsTeam();
    return;
  }

  currentTeam = targetTeam;
  sessionStorage.setItem(WAIVER_VIEW_AS_STORAGE_KEY, String(targetTeam.id));

  await refreshTeamScopedWaiverView();
}

async function exitAdminViewAsTeam() {
  if (!currentUserIsAdmin || !currentRealTeam) return;

  currentTeam = currentRealTeam;
  sessionStorage.removeItem(WAIVER_VIEW_AS_STORAGE_KEY);

  await refreshTeamScopedWaiverView();

  setAdminMessage("Modalità test terminata. Sei tornato alla tua squadra.");
}

function restoreAdminViewAsTeamFromSession() {
  if (!currentUserIsAdmin) return;

  const savedTeamId = sessionStorage.getItem(WAIVER_VIEW_AS_STORAGE_KEY);

  if (!savedTeamId) return;

  const targetTeam = teamMap[savedTeamId];

  if (
    targetTeam &&
    String(targetTeam.id) !== String(currentRealTeam?.id)
  ) {
    currentTeam = targetTeam;
  } else {
    sessionStorage.removeItem(WAIVER_VIEW_AS_STORAGE_KEY);
  }
}

/* ===============================
   AUTH / TEAM / SETTINGS
================================ */

async function getMyTeam() {
  const { data: authData, error: authError } = await supabase.auth.getUser();

  if (authError || !authData?.user) {
    console.error("Utente non loggato:", authError);
    teamNameEl.textContent = "Utente non loggato";
    return null;
  }

  currentUserEmail = authData.user.email;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, email, team_id, role")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    console.error("Profilo non trovato:", profileError);
    teamNameEl.textContent = "Profilo non trovato";
    currentUserIsAdmin = false;
    return null;
  }

  currentUserIsAdmin = ["admin", "commissioner"].includes(
    String(profile.role || "").toLowerCase()
  );

  const { data: team, error: teamError } = await supabase
    .from("teams")
    .select("id, name, conference")
    .eq("id", profile.team_id)
    .single();

  if (teamError || !team) {
    console.error("Squadra non trovata:", teamError);
    teamNameEl.textContent = "Squadra non trovata";
    return null;
  }

  return team;
}

async function getWaiverSettings() {
  const { data, error } = await supabase
    .from("waiver_settings")
    .select("*")
    .order("id", { ascending: false })
    .limit(1);

  if (error || !data || data.length === 0) {
    console.error("Impostazioni waiver non trovate:", error);
    return null;
  }

  return data[0];
}

async function loadTeams() {
  const { data, error } = await supabase
    .from("teams")
    .select("id, name, conference")
.order("name", { ascending: true });

  if (error) {
    console.error("Errore caricamento squadre:", error);
    teamsCache = [];
    teamMap = {};
    return;
  }

  teamsCache = data || [];
  teamMap = {};

  teamsCache.forEach(team => {
    teamMap[team.id] = team;
  });
}

function populateAdminCompensatoryTeamSelect() {
  if (!adminCompTeamSelect) return;

  const currentValue = adminCompTeamSelect.value;

  adminCompTeamSelect.innerHTML = `
    <option value="">Seleziona squadra</option>
    ${
      teamsCache
        .map(team => `
          <option value="${team.id}">
            ${team.name}
          </option>
        `)
        .join("")
    }
  `;

  adminCompTeamSelect.value = currentValue;
}

/* ===============================
   WAIVER ORDER
================================ */

async function loadWaiverOrder() {
  if (!currentSettings) return [];

  const { data, error } = await supabase
    .from("waiver_order")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .order("conference", { ascending: true })
    .order("slot", { ascending: true })
    .order("priority_number", { ascending: true });

  if (error) {
    console.error("Errore caricamento waiver_order:", error);
    return [];
  }

  waiverOrderRows = data || [];
  return waiverOrderRows;
}

async function generateWaiverOrder() {
  if (!currentSettings) return;

  if (!teamsCache || teamsCache.length === 0) {
    await loadTeams();
  }

  setAdminMessage("Generazione ordine waiver in corso...");

  const existingCallsResult = await supabase
    .from("waiver_calls")
    .select("id")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .limit(1);

  if (existingCallsResult.data && existingCallsResult.data.length > 0) {
    const confirmed = confirm(
      "Esistono già chiamate salvate per questa settimana/fase. Generare di nuovo l'ordine può creare confusione. Vuoi continuare?"
    );

    if (!confirmed) {
      setAdminMessage("Generazione annullata.");
      return;
    }
  }

  const groups = {};

  teamsCache.forEach(team => {
    const groupKey = getPriorityGroupForTeam(team);

    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }

    groups[groupKey].push(team);
  });

try {
  await sortWaiverGroupsByStandings(groups);
} catch (err) {
  console.error("Errore ordinamento waiver da classifiche:", err);
  setAdminMessage(
    "Impossibile generare l'ordine dalla classifica: " + err.message,
    true
  );
  return;
}

  const rows = [];
  const slots = getGeneratedSlots();

  Object.keys(groups).forEach(groupKey => {
    slots.forEach(slot => {
      groups[groupKey].forEach((team, index) => {
        const normalizedSlot = normalizeSlot(slot);

        let ownerTeamId = null;

        if (isPlayoffPhase()) {
          ownerTeamId =
            normalizedSlot === "1" || normalizedSlot === "2"
              ? team.id
              : null;
        } else {
          ownerTeamId = normalizedSlot === "1" ? team.id : null;
        }

        rows.push({
          week: currentSettings.active_week,
          phase: currentSettings.active_phase,
          conference: groupKey,
          slot: normalizedSlot,
          priority_number: index + 1,
          original_team_id: team.id,
          owner_team_id: ownerTeamId,
          updated_at: new Date().toISOString()
        });
      });
    });
  });

  const { error } = await supabase
    .from("waiver_order")
    .upsert(rows, {
      onConflict: "week,phase,conference,slot,priority_number"
    });

  if (error) {
    console.error("Errore generazione ordine waiver:", error);
    setAdminMessage("Errore generazione ordine waiver: " + error.message, true);
    return;
  }

  const { error: tradedRightsError } = await supabase.rpc(
    "apply_waiver_call_rights_to_order",
    {
      p_week: currentSettings.active_week,
      p_phase: currentSettings.active_phase
    }
  );

  if (tradedRightsError) {
    console.error("Errore applicazione chiamate scambiate:", tradedRightsError);
    setAdminMessage(
      "Ordine generato, ma non riesco ad applicare gli scambi: " +
        tradedRightsError.message,
      true
    );
    return;
  }

  setAdminMessage("Ordine waiver generato correttamente.");

await loadWaiverOrder();
renderWaiverOrderAdmin();
await renderPublicWaiverOrder();
await loadMyWaiverCalls();
}

async function saveWaiverOrderAdmin() {
  if (!waiverOrderRows || waiverOrderRows.length === 0) {
    setAdminMessage("Nessun ordine waiver da salvare.", true);
    return;
  }

  setAdminMessage("Salvataggio ordine waiver in corso...");

  // Prima fase: sposta temporaneamente i priority_number in negativo
  // per evitare conflitti tipo #1 ↔ #2 durante il salvataggio.
  for (const row of waiverOrderRows) {
    const { error } = await supabase
      .from("waiver_order")
      .update({
        priority_number: -Math.abs(row.priority_number),
        updated_at: new Date().toISOString()
      })
      .eq("id", row.id);

    if (error) {
      console.error("Errore salvataggio temporaneo ordine waiver:", error);
      setAdminMessage("Errore salvataggio ordine waiver: " + error.message, true);
      return;
    }
  }

  // Seconda fase: salva valori definitivi
  for (const row of waiverOrderRows) {
    const { error } = await supabase
      .from("waiver_order")
      .update({
        week: row.week,
        phase: row.phase,
        conference: row.conference,
        slot: normalizeSlot(row.slot),
        priority_number: row.priority_number,
        original_team_id: row.original_team_id,
        owner_team_id: row.owner_team_id,
        updated_at: new Date().toISOString()
      })
      .eq("id", row.id);

    if (error) {
      console.error("Errore salvataggio ordine waiver:", error);
      setAdminMessage("Errore salvataggio ordine waiver: " + error.message, true);
      return;
    }
  }

  const { error: rightsSyncError } = await supabase.rpc(
    "admin_sync_waiver_call_rights_from_order",
    {
      p_week: currentSettings.active_week,
      p_phase: currentSettings.active_phase
    }
  );

  if (rightsSyncError) {
    console.error(
      "Errore sincronizzazione correzioni manuali chiamate:",
      rightsSyncError
    );
    setAdminMessage(
      "Ordine salvato, ma la correzione manuale non è stata memorizzata nel registro scambi: " +
        rightsSyncError.message,
      true
    );
    return;
  }

  setAdminMessage("Ordine waiver salvato correttamente.");

await loadWaiverOrder();
renderWaiverOrderAdmin();
await renderPublicWaiverOrder();
await loadMyWaiverCalls();
    }

/* ===============================
   ADMIN ORDER UI
================================ */

function reorderAdminWaiverOrder(groupKey, draggedId, targetId) {
  const groupRows = waiverOrderRows
    .filter(row => getAdminOrderGroupKey(row) === groupKey)
    .sort((a, b) => a.priority_number - b.priority_number);

  const draggedIndex = groupRows.findIndex(row => String(row.id) === String(draggedId));
  const targetIndex = groupRows.findIndex(row => String(row.id) === String(targetId));

  if (draggedIndex === -1 || targetIndex === -1) return;

  const [draggedRow] = groupRows.splice(draggedIndex, 1);
  groupRows.splice(targetIndex, 0, draggedRow);

  groupRows.forEach((row, index) => {
    row.priority_number = index + 1;
  });

  waiverOrderRows = waiverOrderRows.map(row => {
    const updatedRow = groupRows.find(item => String(item.id) === String(row.id));
    return updatedRow || row;
  });

  renderWaiverOrderAdmin();

  setAdminMessage("Ordine modificato. Ricordati di premere Salva ordine waiver.");
}

function renderWaiverOrderAdmin() {
  if (!waiverOrderAdminEl) return;

  waiverOrderAdminEl.innerHTML = "";

  if (!waiverOrderRows || waiverOrderRows.length === 0) {
    waiverOrderAdminEl.innerHTML = `
      <p>Nessun ordine waiver trovato. Premi <strong>Genera ordine waiver</strong>.</p>
    `;
    return;
  }

  const groups = groupRowsByConferenceAndSlot(waiverOrderRows);
  const sortedKeys = sortGroupKeys(Object.keys(groups));

  sortedKeys.forEach(key => {
    const group = groups[key];

    const groupDiv = document.createElement("div");
    groupDiv.className = "waiver-admin-group";
    groupDiv.dataset.adminWaiverSlot = normalizeSlot(group.slot);

    groupDiv.innerHTML = `
      <h4>${group.conference} - Slot ${group.slot}</h4>
    `;

    group.rows.forEach(row => {
      const originalTeam = teamMap[row.original_team_id];

      const rowDiv = document.createElement("div");
      rowDiv.className = "waiver-admin-row";
      rowDiv.dataset.orderId = row.id;
      rowDiv.dataset.groupKey = key;
      rowDiv.draggable = true;

      const selectOptions = `
        <option value="" ${!row.owner_team_id ? "selected" : ""}>
          Nessuna
        </option>
        ${
          teamsCache
            .map(team => `
              <option value="${team.id}" ${String(team.id) === String(row.owner_team_id) ? "selected" : ""}>
                ${team.name}
              </option>
            `)
            .join("")
        }
      `;

      rowDiv.innerHTML = `
        <span class="priority-rank">${row.priority_number}</span>

        <div class="waiver-admin-original">
          <strong>${originalTeam?.name || row.original_team_id}</strong>
          <span>Chiamata originale</span>
        </div>

        <select class="waiver-owner-select" data-order-id="${row.id}">
          ${selectOptions}
        </select>
      `;

      const select = rowDiv.querySelector(".waiver-owner-select");

      select.addEventListener("change", event => {
        const newOwnerId = event.target.value || null;

        waiverOrderRows = waiverOrderRows.map(item => {
          if (String(item.id) === String(row.id)) {
            return {
              ...item,
              owner_team_id: newOwnerId
            };
          }

          return item;
        });

        const newOwner = newOwnerId ? teamMap[newOwnerId] : null;

        setAdminMessage(
          newOwner
            ? `Modifica pronta: ${originalTeam?.name || "chiamata"} ora appartiene a ${newOwner.name}. Ricordati di salvare.`
            : `Modifica pronta: ${originalTeam?.name || "chiamata"} non appartiene a nessuno. Ricordati di salvare.`
        );
      });

      rowDiv.addEventListener("dragstart", () => {
        draggedAdminOrderId = String(row.id);
        draggedAdminGroupKey = key;
        rowDiv.classList.add("dragging");
      });

      rowDiv.addEventListener("dragend", () => {
        draggedAdminOrderId = null;
        draggedAdminGroupKey = null;
        rowDiv.classList.remove("dragging");
      });

      rowDiv.addEventListener("dragover", event => {
        event.preventDefault();
      });

      rowDiv.addEventListener("drop", event => {
        event.preventDefault();

        const targetOrderId = String(row.id);
        const targetGroupKey = key;

        if (!draggedAdminOrderId || !draggedAdminGroupKey) return;

        if (draggedAdminGroupKey !== targetGroupKey) {
          setAdminMessage("Puoi riordinare solo dentro lo stesso slot.", true);
          return;
        }

        if (draggedAdminOrderId === targetOrderId) return;

        reorderAdminWaiverOrder(targetGroupKey, draggedAdminOrderId, targetOrderId);
      });

      groupDiv.appendChild(rowDiv);
    });

    waiverOrderAdminEl.appendChild(groupDiv);
  });

  applyAdminWorkspaceView();
}

async function renderPublicWaiverOrder() {
  if (!publicWaiverOrderEl || !currentSettings) return;

  publicWaiverOrderEl.innerHTML = "";

  if (!waiverOrderRows || waiverOrderRows.length === 0) {
    publicWaiverOrderEl.innerHTML = `
      <p>Nessun ordine waiver generato per questa settimana/fase.</p>
    `;
    return;
  }

  const { data: calls, error } = await supabase
    .from("waiver_calls")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase);

  if (error) {
    console.error("Errore caricamento chiamate per ordine pubblico:", error);
    publicWaiverOrderEl.innerHTML = `
      <p>Errore nel caricamento dell'ordine waiver pubblico.</p>
    `;
    return;
  }

  adminReceivedCallsCount = (calls || []).length;
  syncAdminCommandCenter();

  const callsByOrderId = {};

  (calls || []).forEach(call => {
    if (call.waiver_order_id) {
      callsByOrderId[String(call.waiver_order_id)] = call;
    }
  });

  const groups = groupRowsByConferenceAndSlot(waiverOrderRows);
  const sortedKeys = sortGroupKeys(Object.keys(groups));

  sortedKeys.forEach(key => {
    const group = groups[key];
    const slotPublic = isSlotPublic(group.slot);
    const { closeAt } = getSlotTimes(group.slot);

    const isCollapsiblePublicSlot =
      normalizeSlot(group.slot) === "2" || normalizeSlot(group.slot) === "2S";

    const groupBlock = document.createElement("div");
    groupBlock.className = "public-waiver-group";

    if (isCollapsiblePublicSlot) {
      groupBlock.classList.add("public-collapsible-slot", "public-slot-closed");
    }

    groupBlock.innerHTML = `
      <button
        type="button"
        class="public-waiver-group-title public-waiver-toggle"
        aria-expanded="${isCollapsiblePublicSlot ? "false" : "true"}"
      >
        <h3>${group.conference} - Slot ${group.slot}</h3>

        <span>
          ${
            slotPublic
              ? "Risultati visibili"
              : closeAt
                ? `Risultati visibili ${formatWaiverDateTime(closeAt)}`
                : "Risultati non ancora programmati"
          }
          ${
            isCollapsiblePublicSlot
              ? `<strong class="public-toggle-icon">▾</strong>`
              : ""
          }
        </span>
      </button>

      <div class="public-waiver-group-content"></div>
    `;

    const groupContent = groupBlock.querySelector(".public-waiver-group-content");

    group.rows
      .sort((a, b) => a.priority_number - b.priority_number)
      .forEach(row => {
        const originalTeam = teamMap[row.original_team_id];
        const ownerTeam = row.owner_team_id ? teamMap[row.owner_team_id] : null;
        const call = callsByOrderId[String(row.id)];

        const ownerName = ownerTeam?.name || "Nessun proprietario";
        const originalName = originalTeam?.name || "Squadra originale";

        const isVia =
          ownerTeam &&
          originalTeam &&
          String(ownerTeam.id) !== String(originalTeam.id);

        let statusClass = "waiting";
        let resultText = "";

        if (!slotPublic) {
          // La data compare gia' nell'intestazione dello slot.
          resultText = "";
        } else if (!call) {
          statusClass = "empty";
          resultText = "Nessuna chiamata registrata.";
        } else if (call.status === "won") {
          statusClass = "won";
          resultText = `🟢 Prende ${call.player_in || "-"}<br>🔻 Svincola ${call.player_out || "-"}`;
        } else if (call.status === "lost") {
          statusClass = "lost";
          resultText = `🔴 Perde ${call.player_in || "-"}`;
        } else {
          statusClass = "pending";
          resultText = `⏳ Chiama ${call.player_in || "-"}`;
        }

        const rowDiv = document.createElement("div");
        rowDiv.className = `public-waiver-row ${statusClass}`;

        rowDiv.innerHTML = `
          <div class="public-waiver-rank">#${row.priority_number}</div>

          <div class="public-waiver-main">
            <strong>${ownerName}</strong>
            ${
              isVia
                ? `<span class="public-waiver-via">via ${originalName}</span>`
                : ""
            }
            <span class="public-waiver-result">${resultText}</span>
          </div>
        `;

        groupContent.appendChild(rowDiv);
      });

    const publicToggleBtn = groupBlock.querySelector(".public-waiver-toggle");

    if (isCollapsiblePublicSlot && publicToggleBtn) {
      publicToggleBtn.addEventListener("click", () => {
        const isClosed = groupBlock.classList.toggle("public-slot-closed");
        publicToggleBtn.setAttribute("aria-expanded", String(!isClosed));
      });
    }

    publicWaiverOrderEl.appendChild(groupBlock);
  });
     await renderPublicCompensatoryOrder();
}

async function renderPublicCompensatoryOrder() {
  if (!publicWaiverOrderEl || !currentSettings) return;
  const { data, error } = await supabase.rpc("get_public_waiver_compensatory_calls", {
    p_week: Number(currentSettings.active_week), p_phase: currentSettings.active_phase
  });
  if (error) { console.error("Errore compensative pubbliche:", error); return; }
  const allCalls = (data || []).filter(c => c.status !== "cancelled");
  const highSections = [];
  const groups = isConferencePhase() ? ["Conference League", "Conference Championship"] : ["Totale"];
  for (const tier of ["high", "normal"]) {
    for (const slot of [1, 2]) {
      const calls = allCalls.filter(c => normalizeCompensatoryTier(c.priority_tier) === tier &&
        (slot === 1 || c.is_recalled === true)).sort(sortCompensatoryCalls);
      if (!calls.length) continue;
      const block = document.createElement("div");
      block.className = "public-waiver-group public-compensatory-group compensatory-tier-" + tier;
      const title = (tier === "high" ? "Compensative prioritarie" : "Compensative normali") +
        " · Slot " + slot + (slot === 2 ? " · richiami" : "");
      block.innerHTML = '<button type="button" class="public-waiver-group-title public-waiver-toggle" aria-expanded="true">' +
        '<h3>' + title + '</h3><span>' + escapeWaiverHtml(compensatorySlotWindowLabel(tier, slot)) +
        '</span></button><div class="public-waiver-group-content"></div>';
      const content = block.querySelector(".public-waiver-group-content");
      for (const group of groups) {
        const groupedCalls = calls.filter(c => getCompensatoryGroupForTeamId(c.team_id) === group);
        if (!groupedCalls.length) continue;
        const section = document.createElement("div");
        section.className = "public-compensatory-subgroup";
        section.innerHTML = '<h4 class="public-compensatory-subtitle">' + escapeWaiverHtml(group) + '</h4>';
        for (const call of groupedCalls) {
          const revealed = slot === 1 ? call.is_revealed === true : call.is_second_revealed === true;
          const status = slot === 1 ? (call.slot1_status || call.status) : call.slot2_status;
          const player = slot === 1 ? call.player_in : call.player_in_second;
          let result = "", state = "waiting";
          if (!revealed) {
            const publishAt = getCompensatoryPublishAt(tier, slot);
            result = publishAt ? "Chiamata visibile " + formatWaiverDateTime(publishAt) : "Orari da impostare dall’admin";
          } else if (status === "won") {
            state = "won";
            result = "🟢 Prende " + escapeWaiverHtml(call.awarded_player || player || "-");
            if (call.requires_player_out && call.player_out) result += "<br>🔻 Svincola " + escapeWaiverHtml(call.player_out);
          } else if (slot === 1 && status === "lost") {
            state = "lost";
            result = "🔴 Perde " + escapeWaiverHtml(player || "-") +
              (call.is_recalled ? " · passa allo Slot 2" : " · risultato precedente");
          } else if (status === "manual_required") {
            state = "lost";
            result = "⚠️ Da risolvere manualmente" + (player ? " · " + escapeWaiverHtml(player) : " · richiamo non inviato");
          } else if (!player) {
            state = "empty"; result = "Nessuna chiamata registrata.";
          } else {
            state = "pending"; result = "⏳ Chiama " + escapeWaiverHtml(player);
          }
          const row = document.createElement("div");
          row.className = "public-waiver-row public-compensatory-row compensatory-tier-" + tier + " " + state;
          row.innerHTML = '<div class="public-waiver-rank">' + getCompensatoryPositionLabel(call) +
            '</div><div class="public-waiver-main"><strong>' +
            escapeWaiverHtml(teamMap[call.team_id]?.name || "Squadra sconosciuta") +
            '</strong><span class="public-waiver-via">' + escapeWaiverHtml(getCompensatoryReasonLabel(call)) +
            ' · ' + getCompensatoryModeLabel(call) + '</span><span class="public-waiver-result">' + result + '</span></div>';
          section.appendChild(row);
        }
        content.appendChild(section);
      }
      block.querySelector(".public-waiver-toggle").addEventListener("click", event => {
        const closed = block.classList.toggle("public-slot-closed");
        event.currentTarget.setAttribute("aria-expanded", String(!closed));
      });
      if (tier === "high") highSections.push(block); else publicWaiverOrderEl.appendChild(block);
    }
  }
  for (const block of highSections.reverse()) publicWaiverOrderEl.prepend(block);
}

/* ===============================
   LE MIE CHIAMATE DINAMICHE
================================ */

async function loadMyWaiverCalls() {
  if (!currentTeam || !currentSettings || !myWaiverCallsEl) return;

  const { data: orders, error: orderError } = await supabase
    .from("waiver_order")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("owner_team_id", currentTeam.id)
    .order("slot", { ascending: true })
    .order("priority_number", { ascending: true });

  if (orderError) {
    console.error("Errore caricamento mie chiamate:", orderError);
    myWaiverCallsEl.innerHTML = "<p>Errore nel caricamento chiamate disponibili.</p>";
    return;
  }

  myOrderRows = orders || [];
   updateHeroPriority();

  const { data: calls, error: callsError } = await supabase
    .from("waiver_calls")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("owner_team_id", currentTeam.id);

  if (callsError) {
    console.error("Errore caricamento chiamate salvate:", callsError);
    myWaiverCallsEl.innerHTML = "<p>Errore nel caricamento chiamate salvate.</p>";
    return;
  }

  mySavedCalls = calls || [];

  renderMyWaiverCalls();
}

function getOwnedPlayerBadges(player) {
  const badges = [];

  if (player.is_u21_slot) {
    badges.push("🟡 U21");
  }

  if (player.is_u21_keeper) {
    badges.push("🔒 U21 confermato");
  }

  if (player.is_fp) {
    badges.push("⭐ FP");
  }

  return badges;
}

function getOwnedPlayerOptionLabel(player) {
  const role = player.role ? ` (${player.role})` : "";
  const badges = getOwnedPlayerBadges(player);

  return `${player.name}${role}${badges.length ? `  ${badges.join(" ")}` : ""}`;
}

function buildPlayerOutOptions(savedPlayerOutId = null, savedPlayerOutName = "") {
  const options = [
    `<option value="">Seleziona giocatore da svincolare</option>`
  ];

  myOwnedPlayers.forEach(player => {
    const selected =
      String(player.id) === String(savedPlayerOutId)
        ? "selected"
        : "";

    const label = getOwnedPlayerOptionLabel(player);

    options.push(`
      <option value="${player.id}" ${selected}>
        ${label}
      </option>
    `);
  });

  // Paracadute: se esiste una vecchia chiamata salvata solo come testo,
  // la mostriamo comunque.
  if (savedPlayerOutName && !savedPlayerOutId) {
    options.push(`
      <option value="" selected>
        ${savedPlayerOutName}
      </option>
    `);
  }

  return options.join("");
}

function buildCompensatoryPlayerOutOptions(savedPlayerOutId = null, savedPlayerOutName = "") {
  const options = [
    `<option value="">Seleziona giocatore da sostituire</option>`
  ];

  myReplacementCandidates.forEach(player => {
    const selected =
      String(player.id) === String(savedPlayerOutId)
        ? "selected"
        : "";

    const statusBadge = player.status && player.status !== "active"
      ? "  🚪 fuori Serie A / inattivo"
      : "";

    const label = `${getOwnedPlayerOptionLabel(player)}${statusBadge}`;

    options.push(`
      <option value="${player.id}" ${selected}>
        ${label}
      </option>
    `);
  });

  if (savedPlayerOutName && !savedPlayerOutId) {
    options.push(`
      <option value="" selected>
        ${savedPlayerOutName}
      </option>
    `);
  }

  return options.join("");
}

function renderMyWaiverCalls() {
  if (!myWaiverCallsEl) return;

  myWaiverCallsEl.innerHTML = "";

  if (!myOrderRows || myOrderRows.length === 0) {
    myWaiverCallsEl.innerHTML = `
      <p>Nessuna chiamata disponibile per la tua squadra. Se l'ordine non è stato generato, contatta l'admin.</p>
    `;
    return;
  }

  const groups = groupRowsByConferenceAndSlot(myOrderRows);
  const sortedKeys = sortGroupKeys(Object.keys(groups));

  sortedKeys.forEach(key => {
    const group = groups[key];

    const slotBlock = document.createElement("div");
    slotBlock.className = "waiver-slot-block";

slotBlock.innerHTML = `
  <h3 class="waiver-slot-title">${group.conference} - Slot ${group.slot}</h3>
  <div class="waiver-slot-content"></div>
`;

    group.rows.forEach(orderRow => {
      const originalTeam = teamMap[orderRow.original_team_id];
      const savedCall = getCallByOrderId(orderRow.id);
      const slotActuallyOpen = isSlotOpen(orderRow.slot);
      const slotOpen = slotActuallyOpen && !isAdminViewingAsTeam();
      const callEditable = slotOpen && !isFinalizedWaiverCall(savedCall);

      const isVia = String(orderRow.original_team_id) !== String(orderRow.owner_team_id);

      const card = document.createElement("div");
      card.className = "dynamic-call-card";
      card.dataset.orderId = orderRow.id;

      if (String(activeWaiverOrderId) === String(orderRow.id)) {
        card.classList.add("active-call-target");
      }

      card.innerHTML = `
        <div class="dynamic-call-header">
          <div class="dynamic-call-title">
            <strong>Chiamata #${orderRow.priority_number} - Slot ${normalizeSlot(orderRow.slot)}</strong>
            <span>${group.conference}</span>
            ${isVia ? `<span class="via-badge">via ${originalTeam?.name || "squadra originale"}</span>` : ""}
          </div>

          <span class="order-position-pill">#${orderRow.priority_number}</span>
        </div>

        <label class="player-choice-label">Giocatore da acquistare</label>
        <input
          type="text"
          class="dynamic-player-in ${savedCall?.player_in ? "has-player-selection" : ""}"
          data-order-id="${orderRow.id}"
          readonly
          placeholder="Nessun giocatore selezionato"
          value="${savedCall?.player_in || ""}"
          ${callEditable ? "" : "disabled"}
        />

        <div class="player-choice-actions">
          <button
            type="button"
            class="secondary-btn choose-player-btn select-dynamic-call-btn"
            data-order-id="${orderRow.id}"
            ${callEditable ? "" : "disabled"}
          >
            ${savedCall?.player_in ? "✏️ Cambia giocatore" : "🔍 Scegli giocatore"}
          </button>
        </div>

        <label>Giocatore da svincolare</label>
        <select
          class="dynamic-player-out"
          data-order-id="${orderRow.id}"
          ${callEditable ? "" : "disabled"}
        >
          ${buildPlayerOutOptions(savedCall?.player_out_id, savedCall?.player_out || "")}
        </select>

        <div class="call-actions">
          <button
            type="button"
            class="primary-btn save-dynamic-call-btn"
            data-order-id="${orderRow.id}"
            ${callEditable ? "" : "disabled"}
          >
            Salva chiamata
          </button>

          <button
            type="button"
            class="secondary-btn reset-dynamic-call-btn"
            data-order-id="${orderRow.id}"
            ${callEditable ? "" : "disabled"}
          >
            Cancella chiamata
          </button>
        </div>

        <p class="call-message">
          ${
            isAdminViewingAsTeam()
              ? savedCall
                ? `👁️ Modalità test · chiamata salvata il ${formatWaiverDateTime(savedCall.updated_at)}`
                : "👁️ Modalità test · nessuna chiamata salvata."
              : savedCall
                ? isFinalizedWaiverCall(savedCall)
                  ? String(savedCall.status).toLowerCase() === "won"
                    ? `🏆 Chiamata completata il ${formatWaiverDateTime(savedCall.updated_at)}`
                    : `⛔ Chiamata elaborata il ${formatWaiverDateTime(savedCall.updated_at)}`
                  : `✅ Chiamata salvata il ${formatWaiverDateTime(savedCall.updated_at)}`
                : slotOpen
                  ? "Nessuna chiamata salvata."
                  : `Slot ${normalizeSlot(orderRow.slot)} chiuso o non disponibile.`
          }
        </p>
      `;

     const slotContent = slotBlock.querySelector(".waiver-slot-content");
slotContent.appendChild(card);
    });
     
    myWaiverCallsEl.appendChild(slotBlock);
  });

  document.querySelectorAll(".select-dynamic-call-btn").forEach(button => {
    button.addEventListener("click", () => {
      beginWaiverPlayerSelection(button.dataset.orderId);
    });
  });

  document.querySelectorAll(".save-dynamic-call-btn").forEach(button => {
    button.addEventListener("click", () => {
      saveDynamicCall(button.dataset.orderId);
    });
  });

  document.querySelectorAll(".reset-dynamic-call-btn").forEach(button => {
    button.addEventListener("click", () => {
      resetDynamicCall(button.dataset.orderId);
    });
  });
  syncRegularWaiverCallAvailability();
}

// Aggiorna lo stato delle chiamate normali senza ricostruire le card:
// un render periodico cancellerebbe i giocatori scelti ma non ancora salvati.
function syncRegularWaiverCallAvailability() {
  if (!myWaiverCallsEl || !currentSettings) return;
  myWaiverCallsEl.querySelectorAll(".dynamic-call-card[data-order-id]").forEach(card => {
    const row = myOrderRows.find(item => String(item.id) === String(card.dataset.orderId));
    if (!row) return;
    const savedCall = getCallByOrderId(row.id);
    const isOpen = isSlotOpen(row.slot);
    const editable = isOpen && !isAdminViewingAsTeam() && !isFinalizedWaiverCall(savedCall);
    card.querySelectorAll(
      ".dynamic-player-in, .dynamic-player-out, .select-dynamic-call-btn, .save-dynamic-call-btn, .reset-dynamic-call-btn"
    ).forEach(control => { control.disabled = !editable; });
    const messageEl = card.querySelector(".call-message");
    if (!messageEl || isAdminViewingAsTeam() || isFinalizedWaiverCall(savedCall)) return;
    if (!isOpen) {
      const timingMessage = getRegularSlotStatusMessage(row.slot);
      messageEl.textContent = savedCall
        ? `Chiamata salvata · ${timingMessage}`
        : timingMessage;
    } else if (!savedCall) {
      messageEl.textContent = "Nessuna chiamata salvata.";
    }
  });

  if (activeWaiverOrderId) {
    const selectedOrder = myOrderRows.find(item => String(item.id) === String(activeWaiverOrderId));
    if (selectedOrder && !isSlotOpen(selectedOrder.slot)) {
      const message = getRegularSlotStatusMessage(selectedOrder.slot);
      clearPlayerSelectionState();
      setMessage(message, true);
    }
  }
}

let compensatoryRefreshBusy = false;
let compensatorySnapshot = "";
async function refreshCompensatorySlots(force = false) {
  if (compensatoryRefreshBusy || !currentTeam || !currentSettings) return;
  if (document.visibilityState === "hidden" && !force) return;
  compensatoryRefreshBusy = true;
  try {
    const { data: settings, error: settingsError } = await supabase
      .from("waiver_settings").select("*").order("id", { ascending: false }).limit(1).maybeSingle();
    if (settingsError || !settings) throw settingsError || new Error("Impostazioni non trovate");
    if (settings.active_week !== currentSettings.active_week || settings.active_phase !== currentSettings.active_phase) {
      setMessage("La settimana o la fase sono cambiate: ricarica la pagina per continuare.");
      return;
    }
    const { data, error } = await supabase.from("waiver_compensatory_calls").select("*")
      .eq("week", settings.active_week).eq("phase", settings.active_phase)
      .eq("team_id", currentTeam.id).neq("status", "cancelled").order("priority_order", { ascending: true });
    if (error) throw error;
    const drafts = Array.from(document.querySelectorAll('.compensatory-call-card[data-dirty="true"]')).map(card => {
      const input = card.querySelector(".compensatory-player-in, .compensatory-player-in-second");
      return { id: card.dataset.callId, slot: Number(card.dataset.compSlot), value: input?.value || "",
        playerId: input?.dataset.playerId || "", out: card.querySelector(".compensatory-player-out")?.value || "" };
    });
    currentSettings = settings;
    syncRegularWaiverCallAvailability();
    const snapshot = JSON.stringify([currentTeam.id, data, settings,
      ["high", "normal"].map(tier => [isCompensatoryOpen(tier, 1), isCompensatoryOpen(tier, 2)])]);
    if (!force && snapshot === compensatorySnapshot) return;
    compensatorySnapshot = snapshot;
    myCompensatoryCalls = (data || []).slice().sort(sortCompensatoryCalls);
    await loadInjuryReserveMonitor();
    await loadMyOwnedPlayers();
    await loadMyReplacementCandidates();
    renderMyCompensatoryCalls();
    for (const draft of drafts) {
      const call = myCompensatoryCalls.find(c => String(c.id) === draft.id);
      if (!call || !canEditCompensatorySlot(call, draft.slot)) continue;
      const card = document.querySelector('.compensatory-call-card[data-call-id="' + draft.id +
        '"][data-comp-slot="' + draft.slot + '"]');
      const input = card?.querySelector(".compensatory-player-in, .compensatory-player-in-second");
      if (input) {
        input.value = draft.value; input.dataset.playerId = draft.playerId;
        input.classList.toggle("has-player-selection", Boolean(draft.playerId));
        card.dataset.dirty = "true";
      }
      const out = card?.querySelector(".compensatory-player-out");
      if (out) out.value = draft.out;
    }
    if (activeCompensatoryCallId) {
      const active = myCompensatoryCalls.find(c => String(c.id) === String(activeCompensatoryCallId));
      if (!active || !canEditCompensatorySlot(active, activeCompensatoryChoiceRound)) clearPlayerSelectionState();
      else setActiveCompensatoryCallCard(active.id, activeCompensatoryChoiceRound);
    }
    await loadFreeAgents();
    if (currentUserIsAdmin) await loadAllCompensatoryCalls();
    await renderPublicWaiverOrder();
  } catch (error) {
    console.error("Aggiornamento slot compensative:", error);
    if (force) setMessage("Aggiornamento non riuscito: " + (error?.message || error), true);
  } finally {
    compensatoryRefreshBusy = false;
  }
}
async function loadMyCompensatoryCalls() {
  if (!currentTeam || !currentSettings || !myCompensatoryCallsEl) return;

  const { data, error } = await supabase
    .from("waiver_compensatory_calls")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("team_id", currentTeam.id)
    .neq("status", "cancelled")
    .order("priority_order", { ascending: true });

  if (error) {
    console.error("Errore caricamento compensative:", error);
    myCompensatoryCallsEl.innerHTML = "<p>Errore nel caricamento delle chiamate compensative.</p>";
    return;
  }

  myCompensatoryCalls = (data || []).slice().sort(sortCompensatoryCalls);
  renderMyCompensatoryCalls();
}

function renderCompensatorySlotCard(call, slot) {
  const tier = normalizeCompensatoryTier(call.priority_tier);
  const disabled = canEditCompensatorySlot(call, slot) ? "" : "disabled";
  const second = slot === 2;
  const player = second ? call.player_in_second : call.player_in;
  const playerId = second ? call.player_in_second_id : call.player_in_id;
  const inputClass = second ? "compensatory-player-in-second" : "compensatory-player-in";
  const displayStatus = !second && hasCompensatoryRecall(call) ? "lost" : call.status;
  const wonHere = call.status === "won" && Number(call.winning_round || 1) === slot;
  const result = wonHere
    ? "🟢 Assegnato: " + escapeWaiverHtml(call.awarded_player || player || "-")
    : !second && hasCompensatoryRecall(call)
      ? "Slot 1 perso: compila il richiamo nello Slot 2."
      : second && call.status === "manual_required"
        ? "⚠️ Nessuna assegnazione nello Slot 2: contatta l’admin."
        : getCompensatoryStatusLabel(displayStatus);
  const attrs = ' data-call-id="' + call.id + '" data-choice-round="' + slot + '" ' + disabled;
  const saveLabel = !second && call.injury_reserve_id && call.status === "pending"
    ? "Attiva IR e salva Slot 1" : "Salva Slot " + slot;
  const outHtml = !call.requires_player_out ? "" :
    '<label class="player-choice-label">Giocatore da svincolare (solo se vinci)</label>' +
    '<select class="compensatory-player-out"' + attrs + '>' +
    buildCompensatoryPlayerOutOptions(call.player_out_id, call.player_out || "") + '</select>';
  return '<div class="dynamic-call-card compensatory-call-card compensatory-tier-' + tier +
    '" data-call-id="' + call.id + '" data-comp-slot="' + slot + '">' +
    '<div class="dynamic-call-header"><div class="dynamic-call-title"><strong>' +
    getCompensatoryPositionLabel(call) + ' · Slot ' + slot + (second ? ' · richiamo' : '') +
    '</strong><span>' + escapeWaiverHtml(getCompensatoryReasonLabel(call)) + ' · ' +
    getCompensatoryModeLabel(call) + '</span></div><span class="order-position-pill">' +
    getCompensatoryPositionLabel(call) + '</span></div>' +
    '<label class="player-choice-label">' + (second ? 'Nuovo giocatore per il richiamo' : 'Giocatore da acquistare') +
    '</label><input type="text" class="' + inputClass + (player ? ' has-player-selection' : '') +
    '" data-call-id="' + call.id + '" data-player-id="' + (playerId || '') +
    '" readonly value="' + escapeWaiverHtml(player || '') + '" placeholder="Nessun giocatore selezionato" ' +
    disabled + '><div class="player-choice-actions">' +
    '<button type="button" class="secondary-btn choose-player-btn select-compensatory-call-btn"' + attrs + '>' +
    (player ? '✏️ Cambia giocatore' : '🔍 Scegli giocatore') + '</button></div>' + outHtml +
    '<div class="call-actions"><button type="button" class="primary-btn save-compensatory-call-btn"' +
    attrs + '>' + saveLabel + '</button><button type="button" class="secondary-btn reset-compensatory-call-btn"' +
    attrs + '>' + (second ? 'Cancella richiamo' : 'Cancella chiamata') + '</button></div>' +
    '<p class="call-message">' + result + '</p>' +
    (second ? '<small>Stessa priorità originale. Se anche questo slot fallisce, interviene l’admin.</small>' : '') + '</div>';
}

function renderMyCompensatoryCalls() {
  if (!myCompensatoryCallsEl) return;
  const badge = document.getElementById("mobileExtraBadge");
  if (badge) badge.style.display = myCompensatoryCalls.length ? "inline-flex" : "none";
  myCompensatoryCallsEl.innerHTML = "";
  if (!myCompensatoryCalls.length) {
    myCompensatoryCallsEl.innerHTML = "<p>Nessuna chiamata compensativa disponibile.</p>";
    return;
  }
  for (const tier of ["high", "normal"]) {
    const calls = myCompensatoryCalls.filter(c => normalizeCompensatoryTier(c.priority_tier) === tier);
    if (!calls.length) continue;
    const header = document.createElement("div");
    header.className = "my-compensatory-tier-header compensatory-tier-" + tier;
    header.innerHTML = "<strong>" + getCompensatoryTierLabel(tier) + "</strong><span>" +
      (tier === "high" ? "Prima del waiver" : "Dopo il waiver") + "</span>";
    myCompensatoryCallsEl.appendChild(header);
    const orderManager = buildCompensatoryOrderManager(tier, calls);
    if (orderManager) myCompensatoryCallsEl.appendChild(orderManager);
    for (const slot of [1, 2]) {
      const slotCalls = slot === 1 ? calls : calls.filter(hasCompensatoryRecall);
      const section = document.createElement("section");
      section.className = "compensatory-slot-section compensatory-slot-" + slot;
      section.innerHTML = '<div class="compensatory-slot-heading"><strong>Slot ' + slot +
        (slot === 2 ? " · richiami" : "") + '</strong><span>' +
        escapeWaiverHtml(compensatorySlotWindowLabel(tier, slot)) + "</span></div>";
      section.innerHTML += slotCalls.length
        ? slotCalls.map(call => renderCompensatorySlotCard(call, slot)).join("")
        : '<p class="compensatory-slot-empty">Qui compariranno soltanto le chiamate perse nello Slot 1.</p>';
      myCompensatoryCallsEl.appendChild(section);
    }
  }
  document.querySelectorAll(".select-compensatory-call-btn").forEach(button => {
    button.addEventListener("click", () => beginCompensatoryPlayerSelection(
      button.dataset.callId, Number(button.dataset.choiceRound)));
  });
  document.querySelectorAll(".save-compensatory-call-btn").forEach(button => {
    button.addEventListener("click", () => saveCompensatoryCall(
      button.dataset.callId, Number(button.dataset.choiceRound)));
  });
  document.querySelectorAll(".reset-compensatory-call-btn").forEach(button => {
    button.addEventListener("click", () => resetCompensatoryCall(
      button.dataset.callId, Number(button.dataset.choiceRound)));
  });
  document.querySelectorAll(".compensatory-player-out").forEach(select => {
    select.addEventListener("change", () => { select.closest(".compensatory-call-card").dataset.dirty = "true"; });
  });
  document.querySelectorAll(".save-compensatory-order-btn").forEach(button => {
    button.addEventListener("click", () => {
      saveMyCompensatoryOrder(button.dataset.tier);
    });
  });

  document.querySelectorAll(".my-compensatory-order-select").forEach(select => {
    select.addEventListener("change", () => {
      const previousPriority = String(select.dataset.selectedPriority || "");
      const selectedPriority = String(select.value || "");
      const tier = select.dataset.tier;
      const sibling = Array.from(document.querySelectorAll(
        `.my-compensatory-order-select[data-tier="${tier}"]`
      )).find(item => item !== select && String(item.value) === selectedPriority);

      if (sibling && previousPriority) {
        sibling.value = previousPriority;
        sibling.dataset.selectedPriority = previousPriority;
      }

      select.dataset.selectedPriority = selectedPriority;
    });
  });
}

async function saveMyCompensatoryOrder(tierValue) {
  if (blockTeamWriteWhileViewingAs()) return;

  const tier = normalizeCompensatoryTier(tierValue);
  const calls = myCompensatoryCalls.filter(
    call => normalizeCompensatoryTier(call.priority_tier) === tier
  );

  if (!isCompensatoryOrderEditable(calls)) {
    setMessage("L’ordine di queste compensative non è modificabile.", true);
    return;
  }

  const selects = Array.from(document.querySelectorAll(
    `.my-compensatory-order-select[data-tier="${tier}"]`
  ));
  const assignments = selects.map(select => ({
    call_id: select.dataset.callId,
    priority_order: Number(select.value)
  }));
  const selectedPriorities = assignments.map(item => item.priority_order);
  const availablePriorities = calls
    .map(call => Number(call.priority_order))
    .sort((a, b) => a - b);

  if (
    assignments.length !== calls.length ||
    new Set(selectedPriorities).size !== selectedPriorities.length ||
    selectedPriorities.slice().sort((a, b) => a - b).join(",") !==
      availablePriorities.join(",")
  ) {
    setMessage("Ogni posizione può essere assegnata a un solo diritto.", true);
    return;
  }

  const saveButton = document.querySelector(
    `.save-compensatory-order-btn[data-tier="${tier}"]`
  );
  if (saveButton) saveButton.disabled = true;

  const { error } = await supabase.rpc("reorder_my_compensatory_calls", {
    p_assignments: assignments
  });

  if (error) {
    console.error("Errore modifica ordine compensative:", error);
    setMessage("Errore modifica ordine: " + error.message, true);
    if (saveButton) saveButton.disabled = false;
    return;
  }

  setMessage("Ordine delle compensative aggiornato correttamente.");
  await loadMyCompensatoryCalls();
  await renderPublicWaiverOrder();

  if (currentUserIsAdmin) {
    await loadAllCompensatoryCalls();
  }
}

async function saveCompensatoryCall(callId, slot = 1) {
  if (blockTeamWriteWhileViewingAs()) return;
  const call = myCompensatoryCalls.find(c => String(c.id) === String(callId));
  if (!call || !canEditCompensatorySlot(call, slot)) {
    setMessage("Questo slot è chiuso o non disponibile per la chiamata.", true); return;
  }
  const inputClass = slot === 2 ? "compensatory-player-in-second" : "compensatory-player-in";
  const input = document.querySelector("." + inputClass + '[data-call-id="' + callId + '"]');
  const playerId = input?.dataset.playerId || null;
  const out = document.querySelector('.compensatory-player-out[data-call-id="' + callId +
    '"][data-choice-round="' + slot + '"]');
  if (!playerId) { setMessage("Seleziona il giocatore per lo Slot " + slot + ".", true); return; }
  if (call.requires_player_out && !out?.value) {
    setMessage("Seleziona anche il giocatore da svincolare.", true); return;
  }
  const { error } = await supabase.rpc("save_my_compensatory_slot", {
    p_call_id: callId, p_slot: slot, p_player_id: playerId,
    p_player_out_id: call.requires_player_out ? out.value : null, p_reset: false
  });
  if (error) { setMessage("Errore salvataggio: " + error.message, true); return; }
  setMessage(slot === 2 ? "Richiamo salvato. Sarà elaborato alla chiusura dello Slot 2."
    : "Slot 1 salvato. Se perdi, potrai scegliere un nuovo giocatore nello Slot 2.");
  await loadInjuryReserveMonitor();
  await loadMyOwnedPlayers();
  await loadMyReplacementCandidates();
  await loadMyCompensatoryCalls();
  await loadFreeAgents();
  if (currentUserIsAdmin) await loadAllCompensatoryCalls();
}
async function resetCompensatoryCall(callId, slot = 1) {
  if (blockTeamWriteWhileViewingAs()) return;
  const call = myCompensatoryCalls.find(c => String(c.id) === String(callId));
  if (!call || !canEditCompensatorySlot(call, slot)) {
    setMessage("Questo slot è chiuso o non disponibile.", true); return;
  }
  const question = slot === 2
    ? "Cancellare il giocatore del richiamo? Il diritto allo Slot 2 e l’eventuale IR restano attivi."
    : call.injury_reserve_id
      ? "Annullare la chiamata IR? Lo slot tornerà disponibile e il conteggio sarà azzerato."
      : "Cancellare la scelta dello Slot 1?";
  if (!confirm(question)) return;
  const { error } = await supabase.rpc("save_my_compensatory_slot", {
    p_call_id: callId, p_slot: slot, p_player_id: null, p_player_out_id: null, p_reset: true
  });
  if (error) { setMessage("Errore cancellazione: " + error.message, true); return; }
  setMessage(slot === 2 ? "Richiamo cancellato: puoi compilarlo nuovamente fino alla chiusura." : "Chiamata cancellata.");
  await loadInjuryReserveMonitor();
  await loadMyOwnedPlayers();
  await loadMyReplacementCandidates();
  await loadMyCompensatoryCalls();
  await loadFreeAgents();
  if (currentUserIsAdmin) await loadAllCompensatoryCalls();
}

function fillActiveCallWithPlayer(player) {
  if (blockTeamWriteWhileViewingAs()) return;

  const origin = playerSelectionOrigin
    ? { ...playerSelectionOrigin }
    : null;

  if (activeCompensatoryCallId) {
    const callId = String(activeCompensatoryCallId);
    const choiceRound = Number(activeCompensatoryChoiceRound) === 2 ? 2 : 1;
    const inputClass = choiceRound === 2
      ? "compensatory-player-in-second"
      : "compensatory-player-in";
    const otherInputClass = choiceRound === 2
      ? "compensatory-player-in"
      : "compensatory-player-in-second";

    const input = document.querySelector(
      `.${inputClass}[data-call-id="${callId}"]`
    );

    if (!input) return;

    const otherInput = document.querySelector(
      `.${otherInputClass}[data-call-id="${callId}"]`
    );

    if (
      otherInput &&
      (
        String(otherInput.dataset.playerId || "") === String(player.id || "") ||
        normalizePlayerName(otherInput.value) === normalizePlayerName(player.name)
      )
    ) {
      setMessage("Prima e seconda scelta devono essere due giocatori diversi.", true);
      return;
    }

    input.value = player.role ? `${player.name} (${player.role})` : player.name;
    input.dataset.playerId = player.id || "";
    input.classList.add("has-player-selection");
    input.closest(".compensatory-call-card").dataset.dirty = "true";

    const chooseButton = document.querySelector(
      `.select-compensatory-call-btn[data-call-id="${callId}"][data-choice-round="${choiceRound}"]`
    );

    if (chooseButton) {
      chooseButton.textContent = choiceRound === 2
        ? "✏️ Cambia seconda scelta"
        : "✏️ Cambia prima scelta";
    }

    document
      .querySelectorAll("#freeAgentsTable tbody tr.selected-player")
      .forEach(row => row.classList.remove("selected-player"));

    if (player.rowElement) {
      player.rowElement.classList.add("selected-player");
    }

    setMessage(`${choiceRound}ª scelta selezionata: ${input.value}`);
    finishPlayerSelection(origin || {
      type: "compensatory",
      id: callId,
      choiceRound
    });
    return;
  }

  if (!activeWaiverOrderId) {
    alert('Prima premi "Scegli giocatore" nella chiamata che vuoi compilare.');
    return;
  }

  const orderId = String(activeWaiverOrderId);

  const orderRow = myOrderRows.find(
    row => String(row.id) === orderId
  );

  if (!orderRow) {
    alert("Chiamata non trovata.");
    return;
  }

  if (!isSlotOpen(orderRow.slot)) {
    alert("Questo slot non è aperto.");
    return;
  }

  const input = document.querySelector(
    `.dynamic-player-in[data-order-id="${orderId}"]`
  );

  if (!input) return;

  input.value = player.role ? `${player.name} (${player.role})` : player.name;
  input.dataset.playerId = player.id || "";
  input.classList.add("has-player-selection");

  const chooseButton = document.querySelector(
    `.select-dynamic-call-btn[data-order-id="${orderId}"]`
  );

  if (chooseButton) {
    chooseButton.textContent = "✏️ Cambia giocatore";
  }

  document
    .querySelectorAll("#freeAgentsTable tbody tr.selected-player")
    .forEach(row => row.classList.remove("selected-player"));

  if (player.rowElement) {
    player.rowElement.classList.add("selected-player");
  }

  setMessage(`Giocatore da acquistare selezionato: ${input.value}`);
  finishPlayerSelection(origin || { type: "waiver", id: orderId });
}

async function saveDynamicCall(orderId) {
  if (blockTeamWriteWhileViewingAs()) return;
  if (!currentTeam || !currentSettings) return;

  const orderRow = myOrderRows.find(row => String(row.id) === String(orderId));

  if (!orderRow) {
    setMessage("Errore: chiamata non trovata.", true);
    return;
  }

  if (!isSlotOpen(orderRow.slot)) {
    setMessage("Questo slot non è aperto.", true);
    return;
  }

  const cachedCall = getCallByOrderId(orderRow.id);

  if (isFinalizedWaiverCall(cachedCall)) {
    setMessage("Questa chiamata è già stata calcolata e non può più essere modificata.", true);
    await loadMyWaiverCalls();
    return;
  }

  const playerInEl = document.querySelector(`.dynamic-player-in[data-order-id="${orderId}"]`);
  const playerOutEl = document.querySelector(`.dynamic-player-out[data-order-id="${orderId}"]`);

const playerIn = playerInEl?.value.trim() || "";
const playerInId = playerInEl?.dataset.playerId || null;

const playerOutId = playerOutEl?.value || null;
const selectedOutOption = playerOutEl?.selectedOptions?.[0];
const playerOut = selectedOutOption && playerOutId
  ? selectedOutOption.textContent.trim()
  : "";

if (!playerIn || !playerInId || !playerOut || !playerOutId) {
  setMessage("Seleziona giocatore chiamato e giocatore da svincolare.", true);
  return;
}

   const u21RuleCheck = validateU21WaiverRule(playerOutId, playerInId);

if (!u21RuleCheck.valid) {
  setMessage(u21RuleCheck.message, true);
  return;
}

  const payload = {
    waiver_order_id: orderRow.id,
    team_id: currentTeam.id,
    owner_team_id: orderRow.owner_team_id,
    original_team_id: orderRow.original_team_id,
    priority_number: orderRow.priority_number,
    week: currentSettings.active_week,
    phase: currentSettings.active_phase,
    conference: orderRow.conference,
    slot: normalizeSlot(orderRow.slot),
   player_in: playerIn,
player_out: playerOut,
player_in_id: playerInId,
player_out_id: playerOutId,
status: "pending",
    updated_at: new Date().toISOString()
  };

  const { data: existingCall, error: existingError } = await supabase
    .from("waiver_calls")
    .select("id, status")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("slot", normalizeSlot(orderRow.slot))
    .eq("waiver_order_id", orderRow.id)
    .maybeSingle();

  if (existingError) {
    console.error("Errore ricerca chiamata esistente:", existingError);
    setMessage("Errore nel salvataggio.", true);
    return;
  }

  if (isFinalizedWaiverCall(existingCall)) {
    setMessage("Questa chiamata è già stata calcolata e non può più essere modificata.", true);
    await loadMyWaiverCalls();
    return;
  }

  let error;
  let updatedCall = null;

  if (existingCall) {
    const result = await supabase
      .from("waiver_calls")
      .update(payload)
      .eq("id", existingCall.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    error = result.error;
    updatedCall = result.data;
  } else {
    const result = await supabase
      .from("waiver_calls")
      .insert(payload);

    error = result.error;
  }

  if (error) {
    console.error("Errore salvataggio chiamata:", error);
    setMessage("Errore salvataggio: " + error.message, true);
    return;
  }

  if (existingCall && !updatedCall) {
    setMessage("La chiamata è stata chiusa o calcolata nel frattempo. Nessuna modifica applicata.", true);
    await loadMyWaiverCalls();
    return;
  }

  setMessage("Chiamata salvata correttamente.");

  await loadMyWaiverCalls();
  await loadAllCalls();
   await renderPublicWaiverOrder();
}

async function resetDynamicCall(orderId) {
  if (blockTeamWriteWhileViewingAs()) return;

  const orderRow = myOrderRows.find(
    row => String(row.id) === String(orderId)
  );

  if (!orderRow || !isSlotOpen(orderRow.slot)) {
    setMessage("Lo slot è chiuso: la chiamata non può più essere cancellata.", true);
    await loadMyWaiverCalls();
    return;
  }

  const playerInEl = document.querySelector(`.dynamic-player-in[data-order-id="${orderId}"]`);
  const playerOutEl = document.querySelector(`.dynamic-player-out[data-order-id="${orderId}"]`);

  const chooseButton = document.querySelector(
    `.select-dynamic-call-btn[data-order-id="${orderId}"]`
  );

  const existingCall = mySavedCalls.find(
    call => String(call.waiver_order_id) === String(orderId)
  );

  if (existingCall) {
    if (isFinalizedWaiverCall(existingCall)) {
      setMessage("Questa chiamata è già stata calcolata e non può essere cancellata.", true);
      await loadMyWaiverCalls();
      return;
    }

    const confirmed = confirm("Vuoi cancellare questa chiamata salvata?");
    if (!confirmed) return;

    const { data: deletedCall, error } = await supabase
      .from("waiver_calls")
      .delete()
      .eq("id", existingCall.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("Errore cancellazione chiamata:", error);
      setMessage("Errore nella cancellazione.", true);
      return;
    }

    if (!deletedCall) {
      setMessage("La chiamata è stata chiusa o calcolata nel frattempo e non è stata cancellata.", true);
      await loadMyWaiverCalls();
      return;
    }

    if (playerInEl) {
      playerInEl.value = "";
      delete playerInEl.dataset.playerId;
      playerInEl.classList.remove("has-player-selection");
    }

    if (chooseButton) {
      chooseButton.textContent = "🔍 Scegli giocatore";
    }

    if (playerOutEl) playerOutEl.value = "";

    setMessage("Chiamata cancellata.");
    await loadMyWaiverCalls();
    await loadAllCalls();
     await renderPublicWaiverOrder();
    return;
  }

  if (playerInEl) {
    playerInEl.value = "";
    delete playerInEl.dataset.playerId;
    playerInEl.classList.remove("has-player-selection");
  }

  if (chooseButton) {
    chooseButton.textContent = "🔍 Scegli giocatore";
  }

  if (playerOutEl) playerOutEl.value = "";

  setMessage("Box pulito.");
}

/* ===============================
   ADMIN CHIAMATE
================================ */

async function loadAllCalls() {
  if (!currentSettings || !allCallsEl) return;

  /*
    PRIVACY ADMIN:
    NON carichiamo player_in, player_out o relativi ID.
    L'admin deve sapere solo se una chiamata è stata ricevuta.
  */
  const { data: calls, error } = await supabase
    .from("waiver_calls")
    .select(`
      id,
      waiver_order_id,
      team_id,
      owner_team_id,
      original_team_id,
      priority_number,
      conference,
      slot,
      status,
      updated_at
    `)
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase);

  if (error) {
    console.error("Errore caricamento ricevute chiamate admin:", error);
    allCallsEl.innerHTML =
      "<p>Errore nel caricamento dello stato delle chiamate.</p>";
    return;
  }

  const callsByOrderId = {};

  (calls || []).forEach(call => {
    if (call.waiver_order_id) {
      callsByOrderId[String(call.waiver_order_id)] = call;
    }
  });

  allCallsEl.innerHTML = "";

  if (!waiverOrderRows || waiverOrderRows.length === 0) {
    allCallsEl.innerHTML = "<p>Nessun ordine waiver disponibile.</p>";
    return;
  }

  const groups = groupRowsByConferenceAndSlot(waiverOrderRows);
  const sortedKeys = sortGroupKeys(Object.keys(groups));

  sortedKeys.forEach(key => {
    const group = groups[key];

    const groupDiv = document.createElement("div");
    groupDiv.className = "admin-calls-group";
    groupDiv.dataset.adminWaiverSlot = normalizeSlot(group.slot);

    groupDiv.innerHTML = `
      <h4>${group.conference} - Slot ${group.slot}</h4>
    `;

    group.rows
      .slice()
      .sort((a, b) => a.priority_number - b.priority_number)
      .forEach(orderRow => {
        const call = callsByOrderId[String(orderRow.id)];

        const originalTeam = teamMap[orderRow.original_team_id];
        const ownerTeam = orderRow.owner_team_id
          ? teamMap[orderRow.owner_team_id]
          : null;

        const ownerName =
          ownerTeam?.name ||
          originalTeam?.name ||
          "Squadra sconosciuta";

        const isVia =
          ownerTeam &&
          originalTeam &&
          String(ownerTeam.id) !== String(originalTeam.id);

        const div = document.createElement("div");
        div.className = "admin-call-receipt";

        div.innerHTML = `
          <strong>#${orderRow.priority_number} ${ownerName}</strong>

          ${
            isVia
              ? `<span>via ${originalTeam.name}</span>`
              : ""
          }

          <span>
            ${
              call
                ? "✅ Chiamata ricevuta"
                : "⏳ Nessuna chiamata ricevuta"
            }
          </span>

          ${
            call?.updated_at
              ? `<small>Ultimo salvataggio: ${formatWaiverDateTime(call.updated_at)}</small>`
              : ""
          }
        `;

        groupDiv.appendChild(div);
      });

    allCallsEl.appendChild(groupDiv);
  });

  applyAdminWorkspaceView();
}

async function loadAllCompensatoryCalls() {
  if (!currentSettings || !allCompensatoryCallsEl) return;

  /*
    PRIVACY ADMIN COMPENSATIVE:
    niente player_in / player_out.
    L'admin vede stato, tipo e motivo, ma non il giocatore chiamato.
  */
  const { data, error } = await supabase
    .from("waiver_compensatory_calls")
    .select(`
      id,
      team_id,
      priority_tier,
      priority_order,
      requires_player_out,
      reason_type,
      reason_note,
      injury_reserve_id,
      status,
      updated_at
    `)
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .order("priority_order", { ascending: true });

  if (error) {
    console.error("Errore caricamento compensative admin:", error);
    allCompensatoryCallsEl.innerHTML =
      "<p>Errore nel caricamento compensative.</p>";
    return;
  }

  const activeCalls = (data || []).filter(call => call.status !== "cancelled");
  adminCompensatoryCount = activeCalls.length;
  syncAdminCommandCenter();

  if (activeCalls.length === 0) {
    allCompensatoryCallsEl.innerHTML = `
      <div class="admin-empty-state">
        <strong>Nessuna compensativa attiva</strong>
        <span>Quando ne aggiungi una comparirà qui senza trasformare la pagina in un papiro amministrativo.</span>
      </div>
    `;
    applyAdminWorkspaceView();
    return;
  }

  allCompensatoryCallsEl.innerHTML = "";

  const groups = {};

  activeCalls.forEach(call => {
    const groupName = getCompensatoryGroupForTeamId(call.team_id);
    const tier = normalizeCompensatoryTier(call.priority_tier);
    const key = `${groupName}__${tier}`;

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(call);
  });

  const groupOrder = isConferencePhase()
    ? ["Conference League", "Conference Championship"]
    : ["Totale"];

  // Solo nell'admin: prima le normali, poi le prioritarie.
  ["normal", "high"].forEach(tier => {
    groupOrder.forEach(groupName => {
      const calls = groups[`${groupName}__${tier}`];

      if (!calls || calls.length === 0) return;

      calls.sort(sortCompensatoryCalls);

      const groupDiv = document.createElement("div");
      groupDiv.className = "admin-calls-group admin-compensatory-group";
      groupDiv.dataset.adminCompTier = tier;

      groupDiv.innerHTML = `
        <div class="admin-compensatory-group-head">
          <h4>
            ${
              groupName === "Totale"
                ? getCompensatoryTierLabel(tier)
                : `${groupName} · ${getCompensatoryTierLabel(tier)}`
            }
          </h4>
          <span class="compensatory-tier-badge ${tier}">${calls.length} ${calls.length === 1 ? "chiamata" : "chiamate"}</span>
        </div>
      `;

      calls.forEach(call => {
        const team = teamMap[call.team_id];
        const isSystemIrCall = Boolean(call.injury_reserve_id);
        const normalizedStatus = String(call.status || "pending").toLowerCase();

        const submitted = [
          "submitted",
          "second_round",
          "second_submitted",
          "won",
          "lost",
          "manual_required"
        ].includes(normalizedStatus);

        let statusLabel = "In attesa";
        let statusClass = "pending";

        if (normalizedStatus === "manual_required") {
          statusLabel = "Da risolvere manualmente";
          statusClass = "warning";
        } else if (normalizedStatus === "second_round") {
          statusLabel = "Slot 2 da compilare";
          statusClass = "warning";
        } else if (normalizedStatus === "second_submitted") {
          statusLabel = "Richiamo ricevuto";
          statusClass = "received";
        } else if (normalizedStatus === "won") {
          statusLabel = "Assegnata";
          statusClass = "won";
        } else if (normalizedStatus === "lost") {
          statusLabel = "Non assegnata";
          statusClass = "lost";
        } else if (submitted) {
          statusLabel = "Chiamata ricevuta";
          statusClass = "received";
        }

        const teamOptions = teamsCache
          .map(item => `
            <option value="${item.id}" ${String(item.id) === String(call.team_id) ? "selected" : ""}>
              ${escapeWaiverHtml(item.name)}
            </option>
          `)
          .join("");

        const div = document.createElement("div");
        div.className = `admin-compensatory-row compensatory-tier-${tier}`;

        div.innerHTML = `
          <div class="admin-compensatory-compact-row">
            <span class="admin-comp-priority-badge ${tier}">
              ${tier === "high" ? "P" : "C"}${call.priority_order || "-"}
            </span>

            <div class="admin-compensatory-main">
              <strong>${escapeWaiverHtml(team?.name || "Squadra sconosciuta")}</strong>
              <span>${escapeWaiverHtml(getCompensatoryModeLabel(call))} · ${escapeWaiverHtml(getCompensatoryReasonLabel(call))}</span>
              ${
                submitted && call.updated_at
                  ? `<small>Aggiornata ${escapeWaiverHtml(formatWaiverDateTime(call.updated_at))}</small>`
                  : ""
              }
            </div>

            <span class="admin-comp-status ${statusClass}">${statusLabel}</span>

            <details class="admin-compensatory-editor">
              <summary>Modifica</summary>

              <div class="admin-compensatory-edit-grid">
                <label>
                  Squadra
                  <select class="waiver-owner-select admin-comp-team-edit" data-call-id="${call.id}" ${isSystemIrCall ? "disabled" : ""}>
                    ${teamOptions}
                  </select>
                </label>

                <label>
                  Priorità
                  <input
                    type="number"
                    min="1"
                    class="admin-comp-priority-edit"
                    data-call-id="${call.id}"
                    value="${call.priority_order || 1}"
                  />
                </label>

                <label>
                  Tipo
                  <select class="waiver-owner-select admin-comp-tier-edit" data-call-id="${call.id}" ${isSystemIrCall ? "disabled" : ""}>
                    <option value="normal" ${tier === "normal" ? "selected" : ""}>Normale</option>
                    <option value="high" ${tier === "high" ? "selected" : ""}>Prioritaria</option>
                  </select>
                </label>

                <label>
                  Modalità
                  <select class="waiver-owner-select admin-comp-mode-edit" data-call-id="${call.id}" ${isSystemIrCall ? "disabled" : ""}>
                    <option value="extra" ${call.requires_player_out ? "" : "selected"}>Solo ingresso</option>
                    <option value="replace" ${call.requires_player_out ? "selected" : ""}>Sostituzione 1→1</option>
                  </select>
                </label>

                <label>
                  Motivo
                  <select class="waiver-owner-select admin-comp-reason-edit" data-call-id="${call.id}" ${isSystemIrCall ? "disabled" : ""}>
                    <option value="trade" ${(call.reason_type || "trade") === "trade" ? "selected" : ""}>Trade sbilanciata</option>
                    <option value="serie_a_exit" ${call.reason_type === "serie_a_exit" ? "selected" : ""}>Giocatore uscito dalla Serie A</option>
                    <option value="injury_reserve" ${call.reason_type === "injury_reserve" ? "selected" : ""}>Injury Reserve</option>
                    <option value="other" ${call.reason_type === "other" ? "selected" : ""}>Altro</option>
                  </select>
                </label>

                <label>
                  Nota / descrizione
                  <input
                    type="text"
                    class="admin-comp-note-edit"
                    data-call-id="${call.id}"
                    value="${escapeWaiverHtml(call.reason_note || "")}"
                    placeholder="Opzionale"
                    ${isSystemIrCall ? "disabled" : ""}
                  />
                </label>
              </div>

              <div class="admin-compensatory-actions">
                <button
                  type="button"
                  class="primary-btn small-btn save-admin-compensatory-btn"
                  data-call-id="${call.id}"
                >
                  ${isSystemIrCall ? "Salva priorità IR" : "Salva modifiche"}
                </button>

                <button
                  type="button"
                  class="secondary-btn small-btn delete-compensatory-btn"
                  data-call-id="${call.id}"
                  ${isSystemIrCall ? "disabled" : ""}
                >
                  Elimina
                </button>
              </div>
            </details>
          </div>
        `;

        groupDiv.appendChild(div);
      });

      allCompensatoryCallsEl.appendChild(groupDiv);
    });
  });

  document
    .querySelectorAll(".save-admin-compensatory-btn")
    .forEach(button => {
      button.addEventListener("click", () => {
        updateAdminCompensatoryCall(button.dataset.callId);
      });
    });

  document
    .querySelectorAll(".delete-compensatory-btn")
    .forEach(button => {
      button.addEventListener("click", () => {
        deleteAdminCompensatoryCall(button.dataset.callId);
      });
    });

  applyAdminWorkspaceView();
}

async function updateAdminCompensatoryCall(callId) {
  const teamId = document.querySelector(
    `.admin-comp-team-edit[data-call-id="${callId}"]`
  )?.value || "";

  const priority = Number(document.querySelector(
    `.admin-comp-priority-edit[data-call-id="${callId}"]`
  )?.value || 0);

  const priorityTier = normalizeCompensatoryTier(document.querySelector(
    `.admin-comp-tier-edit[data-call-id="${callId}"]`
  )?.value || "normal");

  const mode = document.querySelector(
    `.admin-comp-mode-edit[data-call-id="${callId}"]`
  )?.value || "extra";

  const reasonType = document.querySelector(
    `.admin-comp-reason-edit[data-call-id="${callId}"]`
  )?.value || "trade";
const reasonNote = document.querySelector(
    `.admin-comp-note-edit[data-call-id="${callId}"]`
  )?.value?.trim() || null;

  if (!teamId || !priority || priority < 1) {
    setAdminMessage("Controlla squadra e priorità della compensativa.", true);
    return;
  }

  const requiresPlayerOut = mode === "replace";

  const { data: existingCall, error: existingCallError } = await supabase
    .from("waiver_compensatory_calls")
    .select("team_id, priority_tier, requires_player_out, injury_reserve_id, status")
    .eq("id", callId)
    .maybeSingle();

  if (existingCallError || !existingCall) {
    console.error("Errore lettura compensativa prima della modifica:", existingCallError);
    setAdminMessage("Impossibile leggere la compensativa da modificare.", true);
    return;
  }

  if (existingCall.injury_reserve_id) {
    const { error: irPriorityError } = await supabase
      .from("waiver_compensatory_calls")
      .update({
        priority_order: priority,
        updated_at: new Date().toISOString()
      })
      .eq("id", callId);

    if (irPriorityError) {
      console.error("Errore modifica priorità compensativa IR:", irPriorityError);
      setAdminMessage(
        "Errore modifica priorità IR: " + irPriorityError.message,
        true
      );
      return;
    }

    setAdminMessage("Priorità della compensativa IR aggiornata correttamente.");
    await loadMyCompensatoryCalls();
    await loadAllCompensatoryCalls();
    await renderPublicWaiverOrder();
    return;
  }

  const structureChanged =
    String(existingCall.team_id) !== String(teamId) ||
    normalizeCompensatoryTier(existingCall.priority_tier) !== priorityTier ||
    existingCall.requires_player_out === true !== requiresPlayerOut;

  const { error } = await supabase
    .from("waiver_compensatory_calls")
    .update({
      team_id: teamId,
      priority_tier: priorityTier,
      priority_order: priority,
      requires_player_out: requiresPlayerOut,
      reason_type: reasonType,
      reason_note: reasonNote,
      ...(structureChanged
        ? {
            player_in: null,
            player_in_id: null,
            player_in_second: null,
            player_in_second_id: null,
            player_out: null,
            player_out_id: null,
            awarded_player: null,
            awarded_player_id: null,
            winning_round: null,
            first_round_status: null,
            first_round_processed_at: null,
            second_submitted_at: null,
            status: "pending"
          }
        : requiresPlayerOut
          ? {}
          : {
              player_out: null,
              player_out_id: null
            }),
      updated_at: new Date().toISOString()
    })
    .eq("id", callId);

  if (error) {
    console.error("Errore modifica compensativa admin:", error);
    setAdminMessage("Errore modifica compensativa: " + error.message, true);
    return;
  }

  setAdminMessage("Compensativa aggiornata correttamente.");

  await loadMyReplacementCandidates();
  await loadMyCompensatoryCalls();
  await loadAllCompensatoryCalls();
  await renderPublicWaiverOrder();
}

/* ===============================
   SVINCOLATI
================================ */

function getPoolForTeamConference(team) {
  if (!team) return null;

  return team.conference === "Conference Championship"
    ? "conference_championship"
    : "conference_league";
}

function isUnifiedWaiverPhase() {
  const phase = String(currentSettings?.active_phase || "").toLowerCase();
  return phase === "round_robin" || phase === "playoff";
}

function mapPlayerRow(p) {
  return {
    id: p.id,
    external_id: p.external_id,
    name: p.name || "",
    role: p.role_mantra || p.role || "",
    serieATeam: p.serie_a_team || "",
    quotation: p.quotation ?? "",
is_u21: !!p.is_u21,
is_u21_slot: !!p.is_u21_slot,
is_u21_keeper: !!p.is_u21_keeper,
is_fp: !!p.is_fp,
    pool: p.pool,
    status: p.status || "",
    unavailable_until_week: p.unavailable_until_week,
    unavailable_until_phase: p.unavailable_until_phase,
    unavailable_reason: p.unavailable_reason
  };
}

function isPlayerBlockedThisWaiverWeek(player) {
  if (!currentSettings) return false;

  const blockedReasons = [
    "trade_cut",
    "waiver_cut",
    "ir_cut",
    "ir_reintegration_cut",
    "ir_auto_cut"
  ];

  return (
    blockedReasons.includes(String(player.unavailable_reason || "")) &&
    Number(player.unavailable_until_week) === Number(currentSettings.active_week) &&
    String(player.unavailable_until_phase || "") === String(currentSettings.active_phase || "")
  );
}

function filterAvailableFreeAgents(players) {
  return (players || []).filter(player => !isPlayerBlockedThisWaiverWeek(player));
}

async function loadMyOwnedPlayers() {
  if (!currentTeam || !currentSettings) return;

const selectFields = `
  id,
  external_id,
  name,
  role,
  role_mantra,
  serie_a_team,
  quotation,
  is_u21,
  is_u21_slot,
  is_u21_keeper,
  is_fp,
  owner_team_id,
  status,
  pool
`;

  let query = supabase
    .from("players")
    .select(selectFields)
    .eq("status", "active")
    .eq("owner_team_id", currentTeam.id);

  // In Conference vedo solo la mia copia/pool.
  // In Round Robin e Playoff vedo tutti i miei giocatori, anche se arrivano dai due pool.
  if (!isUnifiedWaiverPhase()) {
    query = query.eq("pool", getPoolForTeamConference(currentTeam));
  }

  const { data, error } = await query.order("name", { ascending: true });

  if (error) {
    console.error("Errore caricamento rosa squadra:", error);
    myOwnedPlayers = [];
    return;
  }

  myOwnedPlayers = (data || [])
    .filter(player => !currentTeamIrPlayerIds.has(String(player.id)))
    .map(mapPlayerRow);
}

async function loadMyReplacementCandidates() {
  if (!currentTeam || !currentSettings) return;

  const selectFields = `
    id,
    external_id,
    name,
    role,
    role_mantra,
    serie_a_team,
    quotation,
    is_u21,
    is_u21_slot,
    is_u21_keeper,
    is_fp,
    owner_team_id,
    status,
    pool
  `;

  let query = supabase
    .from("players")
    .select(selectFields)
    .eq("owner_team_id", currentTeam.id);

  // Qui NON filtro status=active: il giocatore da sostituire può essere
  // proprio quello appena uscito dalla Serie A e quindi già inattivo.
  if (!isUnifiedWaiverPhase()) {
    query = query.eq("pool", getPoolForTeamConference(currentTeam));
  }

  const { data, error } = await query.order("name", { ascending: true });

  if (error) {
    console.error("Errore caricamento candidati sostituzione:", error);
    myReplacementCandidates = [];
    return;
  }

  myReplacementCandidates = (data || [])
    .filter(player => !currentTeamIrPlayerIds.has(String(player.id)))
    .map(mapPlayerRow);
}

async function loadFreeAgents() {
  try {
    if (!currentSettings) return;

    freeAgents = [];

const selectFields = `
  id,
  external_id,
  name,
  role,
  role_mantra,
  serie_a_team,
  quotation,
  is_u21,
  is_fp,
  owner_team_id,
  status,
  pool,
  unavailable_until_week,
  unavailable_until_phase,
  unavailable_reason
`;

    // FASE CONFERENCE: ogni Conference vede solo il proprio pool
    if (!isUnifiedWaiverPhase()) {
      const pool = getPoolForTeamConference(currentTeam);

      const { data, error } = await supabase
        .from("players")
        .select(selectFields)
        .eq("status", "active")
        .eq("pool", pool)
        .is("owner_team_id", null)
        .order("name", { ascending: true });

      if (error) throw error;

freeAgents = filterAvailableFreeAgents((data || []).map(mapPlayerRow));
populateFreeAgentsFilters();
renderFreeAgents();
return;
    }

// ROUND ROBIN / PLAYOFF:
// la lista è unica come competizione, ma mantiene le due copie dei pool.
// Se un giocatore è libero in entrambe le Conference, compare due volte.
// Se è libero solo in una Conference, compare una volta.
const { data, error } = await supabase
  .from("players")
  .select(selectFields)
  .eq("status", "active")
  .is("owner_team_id", null)
  .in("pool", ["conference_league", "conference_championship"])
  .order("name", { ascending: true })
  .order("pool", { ascending: true });

if (error) throw error;

freeAgents = filterAvailableFreeAgents((data || []).map(mapPlayerRow));
populateFreeAgentsFilters();
renderFreeAgents();

  } catch (err) {
    console.error("Errore caricamento svincolati da Supabase:", err);

    if (freeAgentsTableBody) {
      freeAgentsTableBody.innerHTML = `
        <tr>
          <td colspan="4">Errore caricamento svincolati da Supabase.</td>
        </tr>
      `;
    }
  }
}

function sortFreeAgentsList(players) {
  return [...players].sort((a, b) => {
    let aValue = a[freeAgentsSortKey];
    let bValue = b[freeAgentsSortKey];

    if (freeAgentsSortKey === "quotation") {
      aValue = Number(aValue) || 0;
      bValue = Number(bValue) || 0;

      return freeAgentsSortDirection === "asc"
        ? aValue - bValue
        : bValue - aValue;
    }

    if (freeAgentsSortKey === "is_u21") {
      aValue = a.is_u21 ? 1 : 0;
      bValue = b.is_u21 ? 1 : 0;

      return freeAgentsSortDirection === "asc"
        ? bValue - aValue
        : aValue - bValue;
    }

    aValue = String(aValue || "").toLowerCase();
    bValue = String(bValue || "").toLowerCase();

    return freeAgentsSortDirection === "asc"
      ? aValue.localeCompare(bValue)
      : bValue.localeCompare(aValue);
  });
}

function updateFreeAgentsSortArrows() {
  document.querySelectorAll("#freeAgentsTable thead th[data-sort]").forEach(th => {
    const baseLabel = th.dataset.label || th.textContent.replace(/[↑↓]/g, "").trim();
    th.dataset.label = baseLabel;

    if (th.dataset.sort === freeAgentsSortKey) {
      th.textContent = `${baseLabel} ${freeAgentsSortDirection === "asc" ? "↑" : "↓"}`;
    } else {
      th.textContent = baseLabel;
    }
  });
}

function setupFreeAgentsSorting() {
  document.querySelectorAll("#freeAgentsTable thead th[data-sort]").forEach(th => {
    th.style.cursor = "pointer";

    th.addEventListener("click", () => {
      const sortKey = th.dataset.sort;

      if (freeAgentsSortKey === sortKey) {
        freeAgentsSortDirection = freeAgentsSortDirection === "asc" ? "desc" : "asc";
      } else {
        freeAgentsSortKey = sortKey;
        freeAgentsSortDirection = "asc";
      }

      updateFreeAgentsSortArrows();
      renderFreeAgents();
    });
  });

  updateFreeAgentsSortArrows();
}

function renderFreeAgents() {
  if (!freeAgentsTableBody) return;

  const query = (searchInput?.value || "").toLowerCase().trim();
  const selectedRole = (roleFilter?.value || "").toLowerCase().trim();
  const selectedSerieATeam = (serieATeamFilter?.value || "").toLowerCase().trim();
  const selectedU21 = u21Filter?.value || "";

  const filtered = freeAgents.filter(player => {
    const name = String(player.name || "").toLowerCase();
    const role = String(player.role || "").toLowerCase();
    const serieATeam = String(player.serieATeam || "").toLowerCase();
    const quotation = String(player.quotation || "").toLowerCase();

    const blob = `${name} ${role} ${serieATeam} ${quotation}`;

    const matchSearch = !query || blob.includes(query);
    const roleParts = role
  .split(";")
  .map(r => r.trim())
  .filter(Boolean);

const matchRole =
  !selectedRole ||
  roleParts.includes(selectedRole);
    const matchSerieATeam = !selectedSerieATeam || serieATeam === selectedSerieATeam;

    let matchU21 = true;

    if (selectedU21 === "u21") {
      matchU21 = player.is_u21 === true;
    }

    if (selectedU21 === "non-u21") {
      matchU21 = player.is_u21 !== true;
    }

    return matchSearch && matchRole && matchSerieATeam && matchU21;
  });

   const sortedFiltered = sortFreeAgentsList(filtered);

  freeAgentsTableBody.innerHTML = "";
sortedFiltered.forEach(player => {
    const tr = document.createElement("tr");

    const poolBadge =
      player.pool === "conference_league"
        ? "🟨"
        : player.pool === "conference_championship"
          ? "🟦"
          : "";

    const fpBadge = player.is_fp ? "⭐ FP" : "";

    tr.innerHTML = `
      <td>
        ${player.name}
        ${player.is_u21 ? `<span class="waiver-mobile-u21">U21</span>` : ""}
        ${poolBadge || fpBadge ? `<span class="player-badges">${poolBadge} ${fpBadge}</span>` : ""}
      </td>
      <td>${player.role}</td>
      <td>${player.serieATeam}</td>
      <td>${player.quotation}</td>
      <td class="u21-cell">
        ${player.is_u21 ? `<span class="u21-table-badge">U21</span>` : ""}
      </td>
    `;

    tr.addEventListener("click", () => {
      if (isAdminViewingAsTeam()) return;

      fillActiveCallWithPlayer({
        ...player,
        rowElement: tr
      });
    });

    freeAgentsTableBody.appendChild(tr);
  });
}

async function applyWinningWaiverCall(call) {
  const winningTeamId = call.owner_team_id || call.team_id;

  if (!winningTeamId) {
    throw new Error("Squadra vincitrice non trovata.");
  }

  if (!call.player_in_id || !call.player_out_id) {
    throw new Error("Chiamata senza player_in_id o player_out_id.");
  }

  const nowIso = new Date().toISOString();

  // Leggiamo prima il giocatore in uscita.
  // Se occupa lo slot U21 normale, lo slot deve passare al nuovo U21.
  const { data: outgoingBefore, error: outgoingBeforeError } = await supabase
    .from("players")
    .select("id, name, is_u21_slot, is_u21_keeper")
    .eq("id", call.player_out_id)
    .eq("owner_team_id", winningTeamId)
    .maybeSingle();

  if (outgoingBeforeError) {
    throw outgoingBeforeError;
  }

  if (!outgoingBefore) {
    throw new Error("Il giocatore da svincolare non appartiene più alla squadra vincitrice.");
  }

  const transferU21Slot =
    outgoingBefore.is_u21_slot === true &&
    outgoingBefore.is_u21_keeper !== true;

  // 1. assegna il giocatore preso alla squadra vincitrice
  const { data: incomingPlayer, error: incomingError } = await supabase
    .from("players")
    .update({
      owner_team_id: winningTeamId,
      unavailable_until_week: null,
      unavailable_until_phase: null,
      unavailable_reason: null,
      ...(transferU21Slot ? { is_u21_slot: true } : {}),
      updated_at: nowIso
    })
    .eq("id", call.player_in_id)
    .is("owner_team_id", null)
    .select("id, name, is_u21_slot")
    .maybeSingle();

  if (incomingError) {
    throw incomingError;
  }

  if (!incomingPlayer) {
    throw new Error("Il giocatore richiesto non è più disponibile.");
  }

  // 2. svincola il giocatore in uscita e lo blocca fino al waiver successivo.
  // Se era lo slot U21 normale, togliamo il flag perché è passato al nuovo giocatore.
  const { data: outgoingPlayer, error: outgoingError } = await supabase
    .from("players")
    .update({
      owner_team_id: null,
      unavailable_until_week: Number(currentSettings.active_week),
      unavailable_until_phase: currentSettings.active_phase,
      unavailable_reason: "waiver_cut",
      ...(transferU21Slot ? { is_u21_slot: false } : {}),
      updated_at: nowIso
    })
    .eq("id", call.player_out_id)
    .eq("owner_team_id", winningTeamId)
    .select("id, name, is_u21_slot")
    .maybeSingle();

  if (outgoingError || !outgoingPlayer) {
    await supabase
      .from("players")
      .update({
        owner_team_id: null,
        ...(transferU21Slot ? { is_u21_slot: false } : {}),
        updated_at: new Date().toISOString()
      })
      .eq("id", call.player_in_id)
      .eq("owner_team_id", winningTeamId);

    if (outgoingError) throw outgoingError;
    throw new Error("Impossibile completare lo svincolo del giocatore in uscita.");
  }
}

/* ===============================
   CALCOLO RISULTATI
================================ */

async function hasSubmittedHighCompensatoryCalls() {
  if (!currentSettings) return false;

  const { count, error } = await supabase
    .from("waiver_compensatory_calls")
    .select("id", { count: "exact", head: true })
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("priority_tier", "high")
    .in("status", ["submitted", "second_round", "second_submitted"]);

  if (error) throw error;
  return Number(count || 0) > 0;
}

async function hasPendingRegularWaiverCalls() {
  if (!currentSettings) return false;

  const { count, error } = await supabase
    .from("waiver_calls")
    .select("id", { count: "exact", head: true })
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("status", "pending");

  if (error) throw error;
  return Number(count || 0) > 0;
}

async function hasCalculatedRegularWaiverCalls() {
  if (!currentSettings) return false;

  const { count, error } = await supabase
    .from("waiver_calls")
    .select("id", { count: "exact", head: true })
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .in("status", ["won", "lost"]);

  if (error) throw error;
  return Number(count || 0) > 0;
}

async function isPlayerCurrentlyAvailable(playerId) {
  if (!playerId) return false;

  const { data, error } = await supabase
    .from("players")
    .select("id, owner_team_id")
    .eq("id", playerId)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data) && !data.owner_team_id;
}

async function sendWaiverResultNotifications({ kind = "regular", slot, priorityTier = null }) {
  if (!currentSettings || !currentUserIsAdmin || isAdminViewingAsTeam()) return;

  try {
    const payload = {
      week: Number(currentSettings.active_week),
      phase: currentSettings.active_phase,
      kind,
      slot: String(slot),
      ...(kind === "compensatory"
        ? { priority_tier: normalizeCompensatoryTier(priorityTier) }
        : {})
    };

    const { data, error } = await supabase.functions.invoke(
      "send-waiver-result-notifications",
      { body: payload }
    );

    if (error) {
      console.warn("Notifiche risultati waiver non inviate:", error);
      return;
    }

    if (data?.error) {
      console.warn("Notifiche risultati waiver non inviate:", data.error);
      return;
    }

    console.log("📬 Risultati waiver notificati:", data);
  } catch (error) {
    // Le notifiche sono accessorie: un errore qui non deve mai annullare
    // o interrompere un calcolo waiver già completato.
    console.warn("Errore invio notifiche risultati waiver:", error);
  }
}

async function calculateResultsForSlot(slot) {
  if (!currentSettings) return;

  try {
    if (await hasSubmittedHighCompensatoryCalls()) {
      alert("Calcola prima le compensative prioritarie: vengono prima di tutte le chiamate waiver.");
      return;
    }
  } catch (error) {
    console.error("Errore controllo compensative prioritarie:", error);
    alert("Impossibile verificare le compensative prioritarie.");
    return;
  }

  const normalizedSlot = normalizeSlot(slot);

  // Unified phases must use the same transactional calculator as the cron.
  if (isUnifiedWaiverPhase()) {
    if (!currentUserIsAdmin || isAdminViewingAsTeam()) return;
    const { data, error } = await supabase.rpc("admin_process_normal_waiver_slot", {
      p_week: Number(currentSettings.active_week),
      p_phase: currentSettings.active_phase,
      p_slot: normalizedSlot
    });
    if (error) {
      setAdminMessage("Errore calcolo: " + error.message, true);
      alert("Errore calcolo: " + error.message);
      return;
    }
    const { count: pending, error: pendingError } = await supabase
      .from("waiver_calls").select("id", { count: "exact", head: true })
      .eq("week", currentSettings.active_week).eq("phase", currentSettings.active_phase)
      .eq("slot", normalizedSlot).eq("status", "pending");
    if (pendingError || pending) {
      setAdminMessage("Calcolo incompleto: verificare le chiamate ancora in sospeso.", true);
      return;
    }
    setAdminMessage(`Risultati slot ${normalizedSlot} calcolati. Chiamate elaborate: ${Number(data || 0)}.`);
    await sendWaiverResultNotifications({ kind: "regular", slot: normalizedSlot });
    await loadWaiverOrder();
    await loadMyOwnedPlayers();
    await loadFreeAgents();
    await loadAllCalls();
    await loadMyWaiverCalls();
    if (currentUserIsAdmin) renderWaiverOrderAdmin();
    await renderPublicWaiverOrder();
    return;
  }
   console.log("=== CALCOLO SLOT START ===", {
  slot,
  normalizedSlot,
  activeWeek: currentSettings?.active_week,
  activePhase: currentSettings?.active_phase
});

  const { data: calls, error: callsError } = await supabase
    .from("waiver_calls")
    .select("*")
    .eq("week", currentSettings.active_week)
    .eq("phase", currentSettings.active_phase)
    .eq("slot", normalizedSlot)
    .eq("status", "pending");
   console.log("Chiamate trovate per slot:", calls);

  if (callsError) {
    console.error("Errore caricamento chiamate:", callsError);
    alert("Errore caricamento chiamate.");
    return;
  }

  if (!calls || calls.length === 0) {
    alert(`Nessuna chiamata da calcolare per lo slot ${normalizedSlot}.`);
    return;
  }

  const orderIds = calls
    .map(call => call.waiver_order_id)
    .filter(Boolean);

  const { data: orders, error: ordersError } = await supabase
    .from("waiver_order")
    .select("*")
    .in("id", orderIds);

  if (ordersError) {
    console.error("Errore caricamento ordine waiver:", ordersError);
    alert("Errore caricamento ordine waiver.");
    return;
  }

  const orderMap = {};

  orders?.forEach(order => {
    orderMap[order.id] = order;
  });
   console.log("Ordini collegati alle chiamate:", orders);

  const callsByPlayer = {};

  calls.forEach(call => {
    const order = orderMap[call.waiver_order_id];

    if (!order) return;

const playerKey = call.player_in_id
  ? String(call.player_in_id)
  : isConferencePhase()
    ? `${normalizePlayerName(call.player_in)}__${order.conference}`
    : normalizePlayerName(call.player_in);

    if (!callsByPlayer[playerKey]) {
      callsByPlayer[playerKey] = [];
    }

    callsByPlayer[playerKey].push({
      call,
      order
    });
  });

const loserEntriesForRecall = [];   
  for (const playerKey in callsByPlayer) {
    const entries = callsByPlayer[playerKey];

    entries.sort((a, b) => {
      return a.order.priority_number - b.order.priority_number;
    });

    const winner = entries[0];
    const losers = entries.slice(1);

     console.log("Gruppo chiamate stesso giocatore:", {
  playerKey,
  winner,
  losers
});

    try {
  const playerIsAvailable = await isPlayerCurrentlyAvailable(winner.call.player_in_id);

  if (!playerIsAvailable) {
    for (const unavailableEntry of entries) {
      await supabase
        .from("waiver_calls")
        .update({ status: "lost" })
        .eq("id", unavailableEntry.call.id);

      loserEntriesForRecall.push(unavailableEntry);
    }

    continue;
  }

  await applyWinningWaiverCall(winner.call);

  await supabase
    .from("waiver_calls")
    .update({ status: "won" })
    .eq("id", winner.call.id);

for (const loser of losers) {
  await supabase
    .from("waiver_calls")
    .update({ status: "lost" })
    .eq("id", loser.call.id);

  loserEntriesForRecall.push(loser);
}
} catch (err) {
  console.error("Errore aggiornamento rosa waiver:", err);
  alert(`Errore aggiornamento rosa: ${err.message || err}`);
  return;
}
  }
   
const activatedFromLiveCalc = await activateRecallSlotForLosers(
  normalizedSlot,
  loserEntriesForRecall
);

const activatedFromLostCalls = await syncRecallSlotsFromLostCalls(normalizedSlot);

const totalActivated = Math.max(activatedFromLiveCalc, activatedFromLostCalls);

if (totalActivated > 0) {
  setAdminMessage(
    `Risultati slot ${normalizedSlot} calcolati. Richiami automatici attivati: ${totalActivated}.`
  );
} else {
  setAdminMessage(
    `Risultati slot ${normalizedSlot} calcolati. Nessun richiamo automatico attivato.`,
    true
  );
}

alert(`Risultati slot ${normalizedSlot} calcolati.`);

await sendWaiverResultNotifications({
  kind: "regular",
  slot: normalizedSlot
});

await loadWaiverOrder();
await loadMyOwnedPlayers();
await loadFreeAgents();
await loadAllCalls();
await loadMyWaiverCalls();

if (currentUserIsAdmin) {
  renderWaiverOrderAdmin();
}

await renderPublicWaiverOrder();
}

async function applyWinningCompensatoryCall(call) {
  const winningTeamId = call.team_id;

  if (!winningTeamId) {
    throw new Error("Squadra vincitrice non trovata.");
  }

  if (!call.player_in_id) {
    throw new Error("Compensativa senza player_in_id.");
  }

  const nowIso = new Date().toISOString();
  const requiresPlayerOut = call.requires_player_out === true;

  // Per le sostituzioni controlliamo PRIMA che il giocatore in uscita
  // appartenga ancora alla squadra. Può essere anche inattivo/fuori Serie A.
  if (requiresPlayerOut) {
    if (!call.player_out_id) {
      throw new Error("Compensativa di sostituzione senza giocatore in uscita.");
    }

    const { data: outgoingCheck, error: outgoingCheckError } = await supabase
      .from("players")
      .select("id, name, owner_team_id")
      .eq("id", call.player_out_id)
      .eq("owner_team_id", winningTeamId)
      .maybeSingle();

    if (outgoingCheckError) {
      throw outgoingCheckError;
    }

    if (!outgoingCheck) {
      throw new Error("Il giocatore da sostituire non appartiene più alla squadra.");
    }
  }

  const { data: incomingPlayer, error: incomingError } = await supabase
    .from("players")
    .update({
      owner_team_id: winningTeamId,
      unavailable_until_week: null,
      unavailable_until_phase: null,
      unavailable_reason: null,
      updated_at: nowIso
    })
    .eq("id", call.player_in_id)
    .is("owner_team_id", null)
    .select("id, name")
    .maybeSingle();

  if (incomingError) {
    throw incomingError;
  }

  if (!incomingPlayer) {
    throw new Error("Il giocatore richiesto non è più disponibile.");
  }

  if (!requiresPlayerOut) return;

  const { data: outgoingPlayer, error: outgoingError } = await supabase
    .from("players")
    .update({
      owner_team_id: null,
      unavailable_until_week: Number(currentSettings.active_week),
      unavailable_until_phase: currentSettings.active_phase,
      unavailable_reason: "waiver_cut",
      updated_at: nowIso
    })
    .eq("id", call.player_out_id)
    .eq("owner_team_id", winningTeamId)
    .select("id, name")
    .maybeSingle();

  if (outgoingError || !outgoingPlayer) {
    // Rollback prudenziale: se l'uscita fallisce, restituiamo il nuovo giocatore
    // agli svincolati per non lasciare la rosa con un uomo in più.
    await supabase
      .from("players")
      .update({
        owner_team_id: null,
        updated_at: new Date().toISOString()
      })
      .eq("id", call.player_in_id)
      .eq("owner_team_id", winningTeamId);

    if (outgoingError) throw outgoingError;
    throw new Error("Impossibile completare la sostituzione del giocatore in uscita.");
  }
}

async function calculateCompensatoryResults(priorityTier = "normal", slot = 1) {
  if (!currentSettings || !currentUserIsAdmin || isAdminViewingAsTeam()) return;
  const tier = normalizeCompensatoryTier(priorityTier);
  const { closeAt } = getCompensatoryTimesForTier(tier, slot);
  if (!closeAt || Date.now() < new Date(closeAt).getTime()) {
    setAdminMessage("Il calcolo è disponibile solo dopo la chiusura dello Slot " + slot + ".", true); return;
  }
  const { data, error } = await supabase.rpc("admin_process_waiver_compensatory_slot", {
    p_week: Number(currentSettings.active_week), p_phase: currentSettings.active_phase,
    p_priority_tier: tier, p_slot: slot
  });
  if (error) { setAdminMessage("Errore calcolo: " + error.message, true); return; }
  setAdminMessage(getCompensatoryTierLabel(tier) + " · Slot " + slot + ": elaborate " + Number(data || 0) +
    ". Il secondo slot richiede la propria chiusura; zero può indicare una fase precedente ancora da completare.");

  await sendWaiverResultNotifications({
    kind: "compensatory",
    slot,
    priorityTier: tier
  });

  await loadInjuryReserveMonitor();
  await loadMyOwnedPlayers();
  await loadMyReplacementCandidates();
  await loadFreeAgents();
  await loadMyCompensatoryCalls();
  await loadAllCompensatoryCalls();
  await renderPublicWaiverOrder();
}

function setPhaseMessage(text, isError = false) {
  if (!phaseMessageEl) return;

  phaseMessageEl.textContent = text || "";
  phaseMessageEl.style.color = isError ? "#dc2626" : "#334155";
}

function syncPhaseSelect() {
  if (!activePhaseSelect || !currentSettings) return;

  activePhaseSelect.value = currentSettings.active_phase || "conference";
}

async function saveActivePhase() {
  if (!currentSettings || !activePhaseSelect) return;

  const newPhase = activePhaseSelect.value;

  setPhaseMessage("Salvataggio fase in corso...");

  const { error } = await supabase
    .from("waiver_settings")
    .update({
      active_phase: newPhase,
      updated_at: new Date().toISOString()
    })
    .eq("id", currentSettings.id);

  if (error) {
    console.error("Errore salvataggio fase:", error);
    setPhaseMessage("Errore salvataggio fase: " + error.message, true);
    return;
  }

  currentSettings.active_phase = newPhase;
  activePhaseEl.textContent = newPhase;

  activeWaiverOrderId = null;
  waiverOrderRows = [];
  myOrderRows = [];
  mySavedCalls = [];

  await loadWaiverOrder();

  if (currentUserIsAdmin) {
    renderWaiverOrderAdmin();
    await loadAllCalls();
  }

  await loadMyWaiverCalls();

  setPhaseMessage(
    `Fase aggiornata a ${newPhase}. Se l'ordine è vuoto, premi Genera ordine waiver.`
  );
}

function setSettingsMessage(text, isError = false) {
  if (!settingsMessageEl) return;

  settingsMessageEl.textContent = text || "";
  settingsMessageEl.style.color = isError ? "#dc2626" : "#334155";
}

function toDateTimeLocalValue(dateValue) {
  if (!dateValue) return "";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const pad = number => String(number).padStart(2, "0");

  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function fromDateTimeLocalValue(value) {
if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return date.toISOString();
}

function syncSettingsPanel() {
  if (!currentSettings) return;
  [
    [highCompensatorySlot2OpenInput, "high_compensatory_slot2_open_at"],
    [highCompensatorySlot2CloseInput, "high_compensatory_slot2_close_at"],
    [compensatorySlot2OpenInput, "compensatory_slot2_open_at"],
    [compensatorySlot2CloseInput, "compensatory_slot2_close_at"]
  ].forEach(([input, key]) => {
    if (input) input.value = toDateTimeLocalValue(currentSettings[key]);
  });

  if (activePhaseSelect) {
    activePhaseSelect.value = currentSettings.active_phase || "conference";
  }

  if (activeWeekInput) {
    activeWeekInput.value = currentSettings.active_week || "";
  }

  if (highCompensatoryOpenInput) {
    highCompensatoryOpenInput.value = toDateTimeLocalValue(
      currentSettings.high_compensatory_open_at || currentSettings.slot1_open_at
    );
  }

  if (highCompensatoryCloseInput) {
    highCompensatoryCloseInput.value = toDateTimeLocalValue(
      currentSettings.high_compensatory_close_at || currentSettings.slot1_close_at
    );
  }

  if (slot1OpenInput) {
    slot1OpenInput.value = toDateTimeLocalValue(currentSettings.slot1_open_at);
  }

  if (slot1CloseInput) {
    slot1CloseInput.value = toDateTimeLocalValue(currentSettings.slot1_close_at);
  }

  if (slot1SOpenInput) {
    slot1SOpenInput.value = toDateTimeLocalValue(currentSettings.slot1s_open_at);
  }

  if (slot1SCloseInput) {
    slot1SCloseInput.value = toDateTimeLocalValue(currentSettings.slot1s_close_at);
  }

  if (slot2OpenInput) {
    slot2OpenInput.value = toDateTimeLocalValue(currentSettings.slot2_open_at);
  }

  if (slot2CloseInput) {
    slot2CloseInput.value = toDateTimeLocalValue(currentSettings.slot2_close_at);
  }

  if (slot2SOpenInput) {
    slot2SOpenInput.value = toDateTimeLocalValue(currentSettings.slot2s_open_at);
  }

  if (slot2SCloseInput) {
    slot2SCloseInput.value = toDateTimeLocalValue(currentSettings.slot2s_close_at);
  }

   if (compensatoryOpenInput) {
  compensatoryOpenInput.value = toDateTimeLocalValue(currentSettings.compensatory_open_at);
}

if (compensatoryCloseInput) {
  compensatoryCloseInput.value = toDateTimeLocalValue(currentSettings.compensatory_close_at);
}

  syncAdminCommandCenter();
  applyAdminWorkspaceView();
}

function getNextFriday() {
  const now = new Date();
  const result = new Date(now);

  const day = result.getDay();
  const daysUntilFriday = (5 - day + 7) % 7 || 7;

  result.setDate(result.getDate() + daysUntilFriday);
  result.setHours(15, 0, 0, 0);

  return result;
}

function setInputDateTime(input, date) {
  if (!input || !date) return;

  input.value = toDateTimeLocalValue(date.toISOString());
}

function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function fillCompensatoryPreset(firstOpen, firstClose, lastRegularClose) {
  setInputDateTime(highCompensatoryOpenInput, firstOpen);
  setInputDateTime(highCompensatoryCloseInput, addMinutes(firstClose, -60));
  setInputDateTime(highCompensatorySlot2OpenInput, addMinutes(firstClose, -59));
  setInputDateTime(highCompensatorySlot2CloseInput, addMinutes(firstClose, -30));
  setInputDateTime(compensatoryOpenInput, addMinutes(lastRegularClose, 1));
  setInputDateTime(compensatoryCloseInput, addMinutes(lastRegularClose, 30));
  setInputDateTime(compensatorySlot2OpenInput, addMinutes(lastRegularClose, 31));
  setInputDateTime(compensatorySlot2CloseInput, addMinutes(lastRegularClose, 60));
}

function validateCompensatoryTimingPayload(payload) {
  for (const prefix of ["high_compensatory", "compensatory"]) {
    const label = prefix === "high_compensatory" ? "Prioritarie" : "Normali";
    const o1 = payload[prefix + "_open_at"], c1 = payload[prefix + "_close_at"];
    const o2 = payload[prefix + "_slot2_open_at"], c2 = payload[prefix + "_slot2_close_at"];
    if ([o1, c1, o2, c2].some(Boolean) && ![o1, c1, o2, c2].every(Boolean)) {
      return label + ": imposta apertura e chiusura di entrambi gli slot.";
    }
    if (!o1) continue;
    if (new Date(c1) <= new Date(o1) || new Date(c2) <= new Date(o2)) {
      return label + ": ogni chiusura deve essere successiva all’apertura.";
    }
    if (new Date(o2) < new Date(c1)) return label + ": lo Slot 2 deve aprire dopo la chiusura dello Slot 1.";
    if (prefix === "high_compensatory" && payload.slot1_close_at &&
      new Date(c2) > new Date(payload.slot1_close_at)) {
      return "Le prioritarie Slot 2 devono chiudere entro la chiusura dello Slot 1 waiver.";
    }
    if (prefix === "compensatory") {
      const closes = ["slot1_close_at", "slot1s_close_at", "slot2_close_at", "slot2s_close_at"]
        .map(key => payload[key]).filter(Boolean).map(value => new Date(value).getTime());
      if (closes.length && new Date(c1).getTime() < Math.max(...closes)) {
        return "Le compensative normali devono chiudere dopo tutti gli slot waiver.";
      }
    }
  }
  return "";
}

function fillStandardFridaySettings() {
  const friday = getNextFriday();

  // Slot 1: da martedì 00:00 a venerdì 15:00
  const slot1Open = new Date(friday);
  slot1Open.setDate(friday.getDate() - 3);
  slot1Open.setHours(0, 0, 0, 0);

  const slot1Close = new Date(friday);
  slot1Close.setHours(15, 0, 0, 0);

  // Slot 2: da venerdì 15:01 a venerdì 16:00
  const slot2Open = new Date(friday);
  slot2Open.setHours(15, 1, 0, 0);

  const slot2Close = new Date(friday);
  slot2Close.setHours(16, 0, 0, 0);

  if (activePhaseSelect) activePhaseSelect.value = "round_robin";

  setInputDateTime(highCompensatoryOpenInput, slot1Open);
  setInputDateTime(highCompensatoryCloseInput, slot1Close);

  setInputDateTime(slot1OpenInput, slot1Open);
  setInputDateTime(slot1CloseInput, slot1Close);

  setInputDateTime(slot2OpenInput, slot2Open);
  setInputDateTime(slot2CloseInput, slot2Close);

  if (slot1SOpenInput) slot1SOpenInput.value = "";
  if (slot1SCloseInput) slot1SCloseInput.value = "";
  if (slot2SOpenInput) slot2SOpenInput.value = "";
  if (slot2SCloseInput) slot2SCloseInput.value = "";

  fillCompensatoryPreset(slot1Open, slot1Close, slot2Close);
  setSettingsMessage(
    "Venerdì standard: prioritarie 14:00 / 14:30; waiver 15:00 / 16:00; compensative normali 16:30 / 17:00. Controlla e salva."
  );
}

function fillPlayoffFridaySettings() {
  const friday = getNextFriday();

  // Slot 1: da martedì 00:00 a venerdì 15:00
  const slot1Open = new Date(friday);
  slot1Open.setDate(friday.getDate() - 3);
  slot1Open.setHours(0, 0, 0, 0);

  const slot1Close = new Date(friday);
  slot1Close.setHours(15, 0, 0, 0);

  // Slot 1S: venerdì 15:01 - 15:30
  const slot1SOpen = new Date(friday);
  slot1SOpen.setHours(15, 1, 0, 0);

  const slot1SClose = new Date(friday);
  slot1SClose.setHours(15, 30, 0, 0);

  // Slot 2: venerdì 15:31 - 16:00
  const slot2Open = new Date(friday);
  slot2Open.setHours(15, 31, 0, 0);

  const slot2Close = new Date(friday);
  slot2Close.setHours(16, 0, 0, 0);

  // Slot 2S: venerdì 16:01 - 16:30
  const slot2SOpen = new Date(friday);
  slot2SOpen.setHours(16, 1, 0, 0);

  const slot2SClose = new Date(friday);
  slot2SClose.setHours(16, 30, 0, 0);

  if (activePhaseSelect) activePhaseSelect.value = "playoff";

  setInputDateTime(highCompensatoryOpenInput, slot1Open);
  setInputDateTime(highCompensatoryCloseInput, slot1Close);

  setInputDateTime(slot1OpenInput, slot1Open);
  setInputDateTime(slot1CloseInput, slot1Close);

  setInputDateTime(slot1SOpenInput, slot1SOpen);
  setInputDateTime(slot1SCloseInput, slot1SClose);

  setInputDateTime(slot2OpenInput, slot2Open);
  setInputDateTime(slot2CloseInput, slot2Close);

  setInputDateTime(slot2SOpenInput, slot2SOpen);
  setInputDateTime(slot2SCloseInput, slot2SClose);

  fillCompensatoryPreset(slot1Open, slot1Close, slot2SClose);
  setSettingsMessage(
    "Venerdì playoff: prioritarie 14:00 / 14:30; waiver fino alle 16:30; compensative normali 17:00 / 17:30. Controlla e salva."
  );
}

async function saveWaiverSettings() {
  if (!currentSettings) return;

  const activeWeek = Number(activeWeekInput?.value || currentSettings.active_week);

  if (!activeWeek || activeWeek < 1) {
    setSettingsMessage("Inserisci una settimana valida.", true);
    return;
  }

  const highCompensatoryOpenAt = fromDateTimeLocalValue(
    highCompensatoryOpenInput?.value
  );
  const highCompensatoryCloseAt = fromDateTimeLocalValue(
    highCompensatoryCloseInput?.value
  );
  const slot1CloseAt = fromDateTimeLocalValue(slot1CloseInput?.value);

  if (Boolean(highCompensatoryOpenAt) !== Boolean(highCompensatoryCloseAt)) {
    setSettingsMessage(
      "Per le compensative prioritarie inserisci sia apertura sia chiusura.",
      true
    );
    return;
  }

  if (
    highCompensatoryOpenAt &&
    new Date(highCompensatoryOpenAt) >= new Date(highCompensatoryCloseAt)
  ) {
    setSettingsMessage(
      "La chiusura delle compensative prioritarie deve essere successiva all'apertura.",
      true
    );
    return;
  }

  if (
    highCompensatoryCloseAt &&
    slot1CloseAt &&
    new Date(highCompensatoryCloseAt) > new Date(slot1CloseAt)
  ) {
    setSettingsMessage(
      "Le compensative prioritarie devono chiudere prima dello Slot 1 o nello stesso momento.",
      true
    );
    return;
  }

  const payload = {
    active_phase: activePhaseSelect?.value || currentSettings.active_phase,
    active_week: activeWeek,

    high_compensatory_open_at: highCompensatoryOpenAt,
    high_compensatory_close_at: highCompensatoryCloseAt,
    high_compensatory_slot2_open_at: fromDateTimeLocalValue(highCompensatorySlot2OpenInput?.value),
    high_compensatory_slot2_close_at: fromDateTimeLocalValue(highCompensatorySlot2CloseInput?.value),
    compensatory_slot2_open_at: fromDateTimeLocalValue(compensatorySlot2OpenInput?.value),
    compensatory_slot2_close_at: fromDateTimeLocalValue(compensatorySlot2CloseInput?.value),

    slot1_open_at: fromDateTimeLocalValue(slot1OpenInput?.value),
    slot1_close_at: fromDateTimeLocalValue(slot1CloseInput?.value),

    slot1s_open_at: fromDateTimeLocalValue(slot1SOpenInput?.value),
    slot1s_close_at: fromDateTimeLocalValue(slot1SCloseInput?.value),

    slot2_open_at: fromDateTimeLocalValue(slot2OpenInput?.value),
    slot2_close_at: fromDateTimeLocalValue(slot2CloseInput?.value),

    slot2s_open_at: fromDateTimeLocalValue(slot2SOpenInput?.value),
    slot2s_close_at: fromDateTimeLocalValue(slot2SCloseInput?.value),

   compensatory_open_at: fromDateTimeLocalValue(compensatoryOpenInput?.value),
compensatory_close_at: fromDateTimeLocalValue(compensatoryCloseInput?.value)
  };

  const timingError = validateCompensatoryTimingPayload(payload);
  if (timingError) { setSettingsMessage(timingError, true); return; }

  setSettingsMessage("Salvataggio impostazioni in corso...");

  const { data, error } = await supabase
    .from("waiver_settings")
    .update(payload)
    .eq("id", currentSettings.id)
    .select()
    .single();

  if (error) {
    console.error("Errore salvataggio impostazioni waiver:", error);
    setSettingsMessage("Errore salvataggio impostazioni: " + error.message, true);
    return;
  }

  currentSettings = data;

  if (currentUserIsAdmin) {
    const { error: irSyncError } = await supabase.rpc('admin_sync_ir_compensatory_calls');
    if (irSyncError) {
      console.error('Errore sincronizzazione compensative IR:', irSyncError);
    }
  }

if (activePhaseEl) activePhaseEl.textContent = currentSettings.active_phase || "Non impostata";
if (activeWeekEl) activeWeekEl.textContent = currentSettings.active_week || "-";

  activeWaiverOrderId = null;
  waiverOrderRows = [];
  myOrderRows = [];
  mySavedCalls = [];

  await loadWaiverOrder();

  if (currentUserIsAdmin) {
    renderWaiverOrderAdmin();
    await loadAllCalls();
  }

await loadInjuryReserveMonitor();
await loadMyOwnedPlayers();
await loadMyReplacementCandidates();
await loadMyWaiverCalls();
await loadFreeAgents();
await loadMyCompensatoryCalls();

if (currentUserIsAdmin) {
  await loadAllCompensatoryCalls();
}

syncSettingsPanel();

setSettingsMessage("Impostazioni waiver salvate correttamente.");
}

async function addManualCompensatoryCall() {
  if (!currentSettings) return;

  const teamId = adminCompTeamSelect?.value || "";
  const priorityTier = normalizeCompensatoryTier(adminCompTierSelect?.value || "normal");
  const priority = Number(adminCompPriorityInput?.value || 0);
  const mode = adminCompModeSelect?.value || "extra";
  const reasonType = adminCompReasonSelect?.value || "trade";
  const reasonNote = adminCompReasonNoteInput?.value?.trim() || null;

  if (!teamId) {
    setAdminMessage("Seleziona una squadra per la compensativa.", true);
    return;
  }

  if (!priority || priority < 1) {
    setAdminMessage("Inserisci una priorità valida per la compensativa.", true);
    return;
  }

  const { error } = await supabase
    .from("waiver_compensatory_calls")
    .insert({
      team_id: teamId,
      week: currentSettings.active_week,
      phase: currentSettings.active_phase,
      priority_tier: priorityTier,
      priority_order: priority,
      requires_player_out: mode === "replace",
      reason_type: reasonType,
      reason_note: reasonNote,
      status: "pending",
      player_in: null,
      player_in_id: null,
      player_out: null,
      player_out_id: null,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error("Errore aggiunta compensativa:", error);
    setAdminMessage("Errore aggiunta compensativa: " + error.message, true);
    return;
  }

  setAdminMessage("Compensativa aggiunta correttamente.");

  activeAdminWorkspaceView = priorityTier === "high" ? "comp-high" : "comp-normal";
  closeAdminCompensatoryDialog();

  if (adminCompPriorityInput) adminCompPriorityInput.value = "";
  if (adminCompReasonNoteInput) adminCompReasonNoteInput.value = "";

  await loadMyReplacementCandidates();
  await loadMyCompensatoryCalls();
  await loadAllCompensatoryCalls();
  await renderPublicWaiverOrder();
}

async function deleteAdminCompensatoryCall(callId) {
  const confirmed = confirm("Vuoi eliminare questa chiamata compensativa?");
  if (!confirmed) return;

  console.log("Elimino compensativa:", callId);

  const { data, error } = await supabase
    .from("waiver_compensatory_calls")
    .delete()
    .eq("id", callId)
    .select("id");

  if (error) {
    console.error("Errore eliminazione compensativa:", error);
    setAdminMessage("Errore eliminazione compensativa: " + error.message, true);
    return;
  }

  if (!data || data.length === 0) {
    console.warn("Nessuna compensativa eliminata. Probabile policy RLS DELETE mancante.", {
      callId
    });

    setAdminMessage(
      "Nessuna compensativa eliminata. Probabile policy DELETE mancante su Supabase.",
      true
    );
    return;
  }

  setAdminMessage("Compensativa eliminata.");

  await loadMyCompensatoryCalls();
  await loadAllCompensatoryCalls();
  await renderPublicWaiverOrder();
}


/* ===============================
   ADMIN - IMPORT LISTONE FANTACALCIO
================================ */

function escapeListoneHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setFantacalcioListoneMessage(message, type = "neutral") {
  if (!fantacalcioListoneMessage) return;

  fantacalcioListoneMessage.textContent = message;
  fantacalcioListoneMessage.classList.remove(
    "is-loading",
    "is-success",
    "is-error"
  );

  if (type === "loading") {
    fantacalcioListoneMessage.classList.add("is-loading");
  } else if (type === "success") {
    fantacalcioListoneMessage.classList.add("is-success");
  } else if (type === "error") {
    fantacalcioListoneMessage.classList.add("is-error");
  }
}

function resetFantacalcioPreview() {
  pendingFantacalcioRows = [];
  pendingFantacalcioFileName = "";

  if (fantacalcioListonePreview) {
    fantacalcioListonePreview.innerHTML = "";
    fantacalcioListonePreview.style.display = "none";
  }

  if (applyFantacalcioListoneBtn) {
    applyFantacalcioListoneBtn.style.display = "none";
    applyFantacalcioListoneBtn.disabled = false;
  }
}

function normalizeFantacalcioHeader(value) {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, " ");
}

function numberFromFantacalcioCell(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  const normalized = String(value ?? "")
    .trim()
    .replace(/\./g, "")
    .replace(",", ".");

  if (!normalized) return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

async function parseFantacalcioListoneFile(file) {
  if (!window.XLSX) {
    throw new Error("Lettore Excel non disponibile. Ricarica la pagina e riprova.");
  }

  const buffer = await file.arrayBuffer();
  const workbook = window.XLSX.read(buffer, { type: "array" });

  if (!workbook.SheetNames?.length) {
    throw new Error("Il file non contiene fogli leggibili.");
  }

  const tuttiSheetName =
    workbook.SheetNames.find(
      name => String(name).trim().toLowerCase() === "tutti"
    ) || workbook.SheetNames[0];

  const sheet = workbook.Sheets[tuttiSheetName];
  const matrix = window.XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: null,
    raw: true
  });

  const requiredHeaders = ["ID", "R", "RM", "NOME", "SQUADRA", "QT.A"];

  const headerRowIndex = matrix.findIndex(row => {
    const normalized = (row || []).map(normalizeFantacalcioHeader);
    return requiredHeaders.every(header => normalized.includes(header));
  });

  if (headerRowIndex === -1) {
    throw new Error(
      'Non trovo le colonne Id, R, RM, Nome, Squadra e Qt.A. Usa il listone Fantacalcio originale.'
    );
  }

  const headerRow = matrix[headerRowIndex].map(normalizeFantacalcioHeader);
  const indexByHeader = Object.fromEntries(
    headerRow.map((header, index) => [header, index])
  );

  const rows = matrix
    .slice(headerRowIndex + 1)
    .map(row => {
      const externalId = numberFromFantacalcioCell(row[indexByHeader["ID"]]);
      const quotation = numberFromFantacalcioCell(row[indexByHeader["QT.A"]]);

      return {
        external_id:
          externalId === null ? null : String(Math.trunc(externalId)),
        role: String(row[indexByHeader["R"]] ?? "").trim(),
        role_mantra: String(row[indexByHeader["RM"]] ?? "").trim(),
        name: String(row[indexByHeader["NOME"]] ?? "").trim(),
        serie_a_team: String(row[indexByHeader["SQUADRA"]] ?? "").trim(),
        quotation
      };
    })
    .filter(row => row.external_id !== null && row.name);

  if (rows.length < 100) {
    throw new Error(
      `Ho letto solo ${rows.length} giocatori. Il file sembra incompleto o non è il listone corretto.`
    );
  }

  const duplicatedIds = [];
  const seenIds = new Set();

  rows.forEach(row => {
    const key = String(row.external_id);

    if (seenIds.has(key)) {
      duplicatedIds.push(key);
    }

    seenIds.add(key);
  });

  if (duplicatedIds.length) {
    throw new Error(
      `Nel foglio ${tuttiSheetName} ci sono Id duplicati (${[
        ...new Set(duplicatedIds)
      ].slice(0, 5).join(", ")}). Import annullato.`
    );
  }

  const invalidQuotation = rows.find(row => row.quotation === null);

  if (invalidQuotation) {
    throw new Error(
      `Quotazione non valida per ${invalidQuotation.name}. Import annullato.`
    );
  }

  return {
    sheetName: tuttiSheetName,
    rows
  };
}

function renderFantacalcioPlayersList(title, players, emptyText) {
  const safePlayers = Array.isArray(players) ? players : [];

  return `
    <details class="admin-listone-details" ${safePlayers.length ? "" : "disabled"}>
      <summary>
        ${escapeListoneHtml(title)}
        <strong>${safePlayers.length}</strong>
      </summary>
      ${
        safePlayers.length
          ? `
            <div class="admin-listone-detail-list">
              ${safePlayers
                .map(
                  player => `
                    <div class="admin-listone-detail-row">
                      <strong>${escapeListoneHtml(player.name || "-")}</strong>
                      <span>${escapeListoneHtml(player.serie_a_team || "-")}</span>
                      ${
                        player.quotation !== undefined
                          ? `<b>Q ${escapeListoneHtml(player.quotation)}</b>`
                          : ""
                      }
                    </div>
                  `
                )
                .join("")}
            </div>
          `
          : `<p class="admin-listone-empty">${escapeListoneHtml(emptyText)}</p>`
      }
    </details>
  `;
}

function renderFantacalcioQuotationChanges(changes) {
  const safeChanges = Array.isArray(changes) ? changes : [];

  return `
    <details class="admin-listone-details" ${safeChanges.length ? "" : "disabled"}>
      <summary>
        Quotazioni cambiate
        <strong>${safeChanges.length}</strong>
      </summary>
      ${
        safeChanges.length
          ? `
            <div class="admin-listone-detail-list">
              ${safeChanges
                .map(
                  player => `
                    <div class="admin-listone-detail-row">
                      <strong>${escapeListoneHtml(player.name || "-")}</strong>
                      <span>${escapeListoneHtml(player.serie_a_team || "-")}</span>
                      <b>${escapeListoneHtml(player.old_quotation)} → ${escapeListoneHtml(player.new_quotation)}</b>
                    </div>
                  `
                )
                .join("")}
            </div>
          `
          : `<p class="admin-listone-empty">Nessuna quotazione modificata.</p>`
      }
    </details>
  `;
}

function renderFantacalcioPreview(preview, fileName, sheetName) {
  if (!fantacalcioListonePreview) return;

  const total = Number(preview?.file_players || 0);
  const newPlayers = Number(preview?.new_players_count || 0);
  const removedPlayers = Number(preview?.removed_players_count || 0);
  const changedPlayers = Number(preview?.changed_players_count || 0);
  const quotationChanges = Number(preview?.quotation_changes_count || 0);
  const reactivatedPlayers = Number(preview?.reactivated_players_count || 0);
  const unchangedPlayers = Number(preview?.unchanged_players_count || 0);

  fantacalcioListonePreview.innerHTML = `
    <div class="admin-listone-file-summary">
      <strong>${escapeListoneHtml(fileName)}</strong>
      <span>Foglio: ${escapeListoneHtml(sheetName)}</span>
    </div>

    <div class="admin-listone-stats">
      <div><span>Nel file</span><strong>${total}</strong></div>
      <div><span>Quotazioni</span><strong>${quotationChanges}</strong></div>
      <div><span>Nuovi</span><strong>${newPlayers}</strong></div>
      <div><span>Da disattivare</span><strong>${removedPlayers}</strong></div>
      <div><span>Altri cambi</span><strong>${changedPlayers}</strong></div>
      <div><span>Riattivati</span><strong>${reactivatedPlayers}</strong></div>
      <div><span>Invariati</span><strong>${unchangedPlayers}</strong></div>
    </div>

<div class="admin-listone-warning">
  Verranno aggiornati i dati Fantacalcio: nome, ruolo, ruolo Mantra,
  squadra, quotazione e stato attivo/inattivo. Le batterie dei portieri
  vengono riallineate automaticamente in base alle porte possedute.
  U21, slot U21, keeper e blocchi waiver/trade non vengono modificati.
</div>

    <div class="admin-listone-details-grid">
      ${renderFantacalcioPlayersList(
        "Nuovi giocatori",
        preview?.new_players,
        "Nessun nuovo giocatore."
      )}

      ${renderFantacalcioPlayersList(
        "Non più nel listone",
        preview?.removed_players,
        "Nessun giocatore da disattivare."
      )}

      ${renderFantacalcioQuotationChanges(preview?.quotation_changes)}
    </div>
  `;

  fantacalcioListonePreview.style.display = "block";

  if (applyFantacalcioListoneBtn) {
    applyFantacalcioListoneBtn.style.display = "";
    applyFantacalcioListoneBtn.disabled = false;
  }
}

async function previewFantacalcioListoneFile(file) {
  if (!currentUserIsAdmin || isAdminViewingAsTeam()) {
    throw new Error("Questa funzione è disponibile solo all'admin reale.");
  }

  resetFantacalcioPreview();
  setFantacalcioListoneMessage("Sto leggendo e confrontando il listone...", "loading");

  const parsed = await parseFantacalcioListoneFile(file);

  const { data, error } = await supabase.rpc(
    "preview_fantacalcio_listone",
    {
      p_rows: parsed.rows
    }
  );

  if (error) {
    throw error;
  }

  pendingFantacalcioRows = parsed.rows;
  pendingFantacalcioFileName = file.name;

  renderFantacalcioPreview(data || {}, file.name, parsed.sheetName);

  setFantacalcioListoneMessage(
    "Anteprima pronta. Controlla i numeri e poi conferma l'aggiornamento.",
    "success"
  );
}

async function applyFantacalcioListone() {
  if (!currentUserIsAdmin || isAdminViewingAsTeam()) {
    setFantacalcioListoneMessage(
      "Questa funzione è disponibile solo all'admin reale.",
      "error"
    );
    return;
  }

  if (!pendingFantacalcioRows.length) {
    setFantacalcioListoneMessage(
      "Seleziona prima un listone e attendi l'anteprima.",
      "error"
    );
    return;
  }

const confirmed = window.confirm(
  `Confermi l'aggiornamento con "${pendingFantacalcioFileName}"?\n\n` +
  "Le batterie dei portieri verranno riallineate automaticamente. U21, slot U21, keeper e blocchi waiver/trade non verranno modificati."
);

  if (!confirmed) return;

  if (applyFantacalcioListoneBtn) {
    applyFantacalcioListoneBtn.disabled = true;
    applyFantacalcioListoneBtn.textContent = "Aggiornamento...";
  }

  if (fantacalcioFileInput) {
    fantacalcioFileInput.disabled = true;
  }

  setFantacalcioListoneMessage(
    "Aggiornamento Supabase in corso. Non chiudere questa pagina...",
    "loading"
  );

  try {
    const { data, error } = await supabase.rpc(
      "apply_fantacalcio_listone",
      {
        p_rows: pendingFantacalcioRows,
        p_file_name: pendingFantacalcioFileName || null
      }
    );

    if (error) {
      throw error;
    }

    const result = data || {};

    setFantacalcioListoneMessage(
      `Aggiornamento completato: ${Number(result.file_players || 0)} giocatori nel listone, ` +
      `${Number(result.new_players_count || 0)} nuovi, ` +
      `${Number(result.removed_players_count || 0)} disattivati, ` +
      `${Number(result.quotation_changes_count || 0)} quotazioni cambiate.`,
      "success"
    );

    if (applyFantacalcioListoneBtn) {
      applyFantacalcioListoneBtn.style.display = "none";
    }

    if (fantacalcioFileInput) {
      fantacalcioFileInput.value = "";
    }

    pendingFantacalcioRows = [];
    pendingFantacalcioFileName = "";

    await loadMyOwnedPlayers();
    await loadMyReplacementCandidates();
    await loadFreeAgents();

  } catch (error) {
    console.error("Errore aggiornamento listone Fantacalcio:", error);

    setFantacalcioListoneMessage(
      error?.message || "Errore durante l'aggiornamento del listone.",
      "error"
    );

    if (applyFantacalcioListoneBtn) {
      applyFantacalcioListoneBtn.disabled = false;
      applyFantacalcioListoneBtn.style.display = "";
    }
  } finally {
    if (applyFantacalcioListoneBtn) {
      applyFantacalcioListoneBtn.textContent = "Conferma aggiornamento";
    }

    if (fantacalcioFileInput) {
      fantacalcioFileInput.disabled = false;
    }
  }
}


/* ===============================
   SCAMBI CHIAMATE SETTIMANALI
================================ */

function setWaiverTradeMessage(text, isError = false) {
  if (!waiverTradeMessageEl) return;

  waiverTradeMessageEl.textContent = text || "";
  waiverTradeMessageEl.style.color = isError ? "#dc2626" : "#334155";
}

function blockWaiverTradeWriteWhileViewingAs() {
  if (!isAdminViewingAsTeam()) return false;

  setWaiverTradeMessage(
    `Modalità test: stai visualizzando come ${currentTeam?.name || "un'altra squadra"}. Gli scambi sono disabilitati.`,
    true
  );
  return true;
}

function getWaiverTradeAssetKey(asset) {
  return String(
    asset?.key ||
      `${asset?.phase || ""}:${asset?.week || ""}:${asset?.original_team_id || ""}`
  );
}

function getSelectedWaiverTradeAssetKeys(container) {
  if (!container) return new Set();

  return new Set(
    Array.from(
      container.querySelectorAll('.waiver-trade-asset input[type="checkbox"]:checked')
    ).map(input => input.value)
  );
}

function getSelectedWaiverTradeItems(container) {
  const selectedKeys = getSelectedWaiverTradeAssetKeys(container);

  return waiverTradeAssets
    .filter(asset => selectedKeys.has(getWaiverTradeAssetKey(asset)))
    .map(asset => ({
      week: Number(asset.week),
      original_team_id: asset.original_team_id
    }));
}

function formatWaiverTradeAssetMeta(asset) {
  if (Number.isFinite(Number(asset?.priority_number))) {
    return `Priorità #${Number(asset.priority_number)} · pacchetto Slot 1 + Slot 2`;
  }

  return "Priorità definita quando verrà generato l’ordine";
}

function renderWaiverTradeAssetList(container, assets, selectedKeys = new Set()) {
  if (!container) return;

  const tradableAssets = (assets || [])
    .filter(asset => asset.tradable)
    .sort((a, b) => {
      const weekDiff = Number(a.week) - Number(b.week);
      if (weekDiff !== 0) return weekDiff;
      return String(a.original_team_name || "").localeCompare(
        String(b.original_team_name || ""), "it"
      );
    });

  if (!tradableAssets.length) {
    container.innerHTML = '<p class="waiver-trade-empty">Nessuna chiamata negoziabile in questo intervallo.</p>';
    return;
  }

  container.innerHTML = tradableAssets.map(asset => {
    const key = getWaiverTradeAssetKey(asset);
    const week = Number(asset.week);
    const checked = selectedKeys.has(key);
    const originalName = escapeWaiverHtml(asset.original_team_name || "Squadra originale");
    const ownerIsOriginal = String(asset.original_team_id) === String(asset.owner_team_id);
    const disabled = isAdminViewingAsTeam() ? "disabled" : "";

    return `
      <label class="waiver-trade-asset ${checked ? "is-selected" : ""}">
        <input type="checkbox" value="${escapeWaiverHtml(key)}" ${checked ? "checked" : ""} ${disabled} />
        <span class="waiver-trade-choice-indicator" aria-hidden="true">✓</span>
        <span class="waiver-trade-asset-copy">
          <strong>Settimana ${Number.isFinite(week) ? week : "-"}</strong>
          <small>${escapeWaiverHtml(formatWaiverTradeAssetMeta(asset))}</small>
          ${!ownerIsOriginal ? `<small class="waiver-trade-original">Originaria: ${originalName}</small>` : ""}
          ${asset.has_saved_call ? '<small class="waiver-trade-saved-warning">Scelta già salvata: sarà cancellata se lo scambio viene accettato.</small>' : ""}
        </span>
      </label>`;
  }).join("");
}

function switchWaiverTradeView(view) {
  if (!["new", "received", "sent"].includes(view)) return;
  document.querySelectorAll("[data-waiver-trade-view-tab]").forEach(button => {
    const active = button.dataset.waiverTradeViewTab === view;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  document.querySelectorAll("[data-waiver-trade-view]").forEach(panel => {
    const active = panel.dataset.waiverTradeView === view;
    panel.hidden = !active;
    panel.classList.toggle("is-active", active);
  });
}

function updateWaiverTradeSummary() {
  const offerKeys = getSelectedWaiverTradeAssetKeys(waiverTradeOfferAssetsEl);
  const requestKeys = getSelectedWaiverTradeAssetKeys(waiverTradeRequestAssetsEl);
  const partnerSelected = Boolean(waiverTradePartnerSelect?.value);
  const selectedAssets = waiverTradeAssets.filter(asset => 
    offerKeys.has(getWaiverTradeAssetKey(asset)) ||
    requestKeys.has(getWaiverTradeAssetKey(asset))
  );
  const formatChosen = keys => {
    const assets = waiverTradeAssets
      .filter(asset => keys.has(getWaiverTradeAssetKey(asset)))
      .sort((a, b) => Number(a.week) - Number(b.week));
    if (!assets.length) return "Nessuna chiamata";
    const weeks = assets.map(asset => "sett. " + asset.week).join(", ");
    return assets.length + (assets.length === 1 ? " chiamata" : " chiamate") + " · " + weeks;
  };

  const offerEl = document.getElementById("waiverTradeSummaryOffer");
  const requestEl = document.getElementById("waiverTradeSummaryRequest");
  const statusEl = document.getElementById("waiverTradeSummaryStatus");
  const warningEl = document.getElementById("waiverTradeSummaryWarning");
  const canSubmit = partnerSelected && offerKeys.size > 0 && requestKeys.size > 0 &&
    !isAdminViewingAsTeam();

  if (offerEl) offerEl.textContent = formatChosen(offerKeys);
  if (requestEl) requestEl.textContent = formatChosen(requestKeys);
  if (statusEl) {
    statusEl.textContent = canSubmit ? "Pronta da inviare" : "Da completare";
    statusEl.classList.toggle("is-ready", canSubmit);
  }
  if (warningEl) {
    const hasSavedSelection = selectedAssets.some(asset => asset.has_saved_call);
    warningEl.hidden = !hasSavedSelection;
    warningEl.textContent = hasSavedSelection
      ? "Attenzione: una scelta già salvata sarà cancellata solo se lo scambio viene accettato."
      : "";
  }
  if (waiverTradeSubmitBtn) waiverTradeSubmitBtn.disabled = !canSubmit;
}

function handleWaiverTradeAssetChange(event) {
  const input = event.target.closest('.waiver-trade-asset input[type="checkbox"]');
  if (!input) return;
  input.closest(".waiver-trade-asset")?.classList.toggle("is-selected", input.checked);
  updateWaiverTradeSummary();
}

function populateWaiverTradePartnerSelect() {
  if (!waiverTradePartnerSelect || !currentTeam) return;

  const previousValue = waiverTradePartnerSelect.value;
  const partnerIds = new Set(
    waiverTradeAssets
      .filter(
        asset =>
          asset.tradable &&
          String(asset.owner_team_id) !== String(currentTeam.id)
      )
      .map(asset => String(asset.owner_team_id))
  );

  const eligibleTeams = teamsCache
    .filter(team => partnerIds.has(String(team.id)))
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "it"));

  waiverTradePartnerSelect.innerHTML = `
    <option value="">Seleziona squadra</option>
    ${eligibleTeams
      .map(
        team => `
          <option value="${team.id}">${escapeWaiverHtml(team.name)}</option>
        `
      )
      .join("")}
  `;

  if (eligibleTeams.some(team => String(team.id) === String(previousValue))) {
    waiverTradePartnerSelect.value = previousValue;
  }

  waiverTradePartnerSelect.disabled = isAdminViewingAsTeam();
}

function renderWaiverTradeBuilder() {
  if (!currentTeam) return;

  const selectedOfferKeys = getSelectedWaiverTradeAssetKeys(
    waiverTradeOfferAssetsEl
  );
  const selectedRequestKeys = getSelectedWaiverTradeAssetKeys(
    waiverTradeRequestAssetsEl
  );
  const partnerTeamId = waiverTradePartnerSelect?.value || "";

  const myAssets = waiverTradeAssets.filter(
    asset => String(asset.owner_team_id) === String(currentTeam.id)
  );

  const partnerAssets = partnerTeamId
    ? waiverTradeAssets.filter(
        asset => String(asset.owner_team_id) === String(partnerTeamId)
      )
    : [];

  renderWaiverTradeAssetList(
    waiverTradeOfferAssetsEl,
    myAssets,
    selectedOfferKeys
  );

  if (!partnerTeamId) {
    if (waiverTradeRequestAssetsEl) {
      waiverTradeRequestAssetsEl.innerHTML =
        "<p>Seleziona prima una squadra.</p>";
    }
  } else {
    renderWaiverTradeAssetList(
      waiverTradeRequestAssetsEl,
      partnerAssets,
      selectedRequestKeys
    );
  }

  if (waiverTradeNoteInput) {
    waiverTradeNoteInput.disabled = isAdminViewingAsTeam();
  }
  updateWaiverTradeSummary();
}

function getWaiverTradeStatusLabel(status) {
  const labels = {
    pending: "In attesa",
    accepted: "Accettata",
    rejected: "Rifiutata",
    cancelled: "Annullata",
    expired: "Scaduta"
  };

  return labels[String(status || "").toLowerCase()] || status || "-";
}

function formatWaiverTradeItems(items = []) {
  return (Array.isArray(items) ? items : [])
    .map(item => {
      const name = escapeWaiverHtml(
        item.original_team_name || "squadra originale"
      );
      return `sett. ${Number(item.week)} · chiamata di ${name}`;
    })
    .join("<br>");
}

function buildWaiverTradeProposalCard(trade, mode = "history") {
  const isReceived =
    String(trade.receiving_team_id) === String(currentTeam?.id);
  const counterpartyName = isReceived
    ? trade.proposing_team_name
    : trade.receiving_team_name;
  const giveItems = isReceived ? trade.request_items : trade.offer_items;
  const receiveItems = isReceived ? trade.offer_items : trade.request_items;
  const status = String(trade.status || "pending").toLowerCase();
  const pendingActions = status === "pending" && !isAdminViewingAsTeam();

  let actions = "";

  if (pendingActions && mode === "received") {
    actions = `
      <div class="waiver-trade-proposal-actions">
        <button type="button" class="primary-btn accept-waiver-trade-btn" data-proposal-id="${trade.id}">
          Accetta
        </button>
        <button type="button" class="secondary-btn reject-waiver-trade-btn" data-proposal-id="${trade.id}">
          Rifiuta
        </button>
      </div>
    `;
  } else if (pendingActions && mode === "sent") {
    actions = `
      <div class="waiver-trade-proposal-actions single">
        <button type="button" class="secondary-btn cancel-waiver-trade-btn" data-proposal-id="${trade.id}">
          Annulla proposta
        </button>
      </div>
    `;
  }

  return `
    <article class="waiver-trade-proposal ${escapeWaiverHtml(status)} ${isReceived ? "received" : "sent"}">
      <div class="waiver-trade-proposal-head">
        <strong>${isReceived ? "Da" : "A"}: ${escapeWaiverHtml(counterpartyName || "Squadra")}</strong>
        <span class="waiver-trade-status ${escapeWaiverHtml(status)}">${escapeWaiverHtml(getWaiverTradeStatusLabel(status))}</span>
      </div>

      <div class="waiver-trade-exchange">
        <div class="waiver-trade-exchange-row">
          <b>Tu cedi:</b><br>${formatWaiverTradeItems(giveItems)}
        </div>
        <div class="waiver-trade-exchange-row">
          <b>Tu ricevi:</b><br>${formatWaiverTradeItems(receiveItems)}
        </div>
      </div>

      ${
        trade.note
          ? `<p class="waiver-trade-proposal-note">“${escapeWaiverHtml(trade.note)}”</p>`
          : ""
      }

      <small class="waiver-trade-proposal-date">${escapeWaiverHtml(formatWaiverDateTime(trade.created_at))}</small>
      ${actions}
    </article>
  `;
}

function bindWaiverTradeProposalActions() {
  document.querySelectorAll(".accept-waiver-trade-btn").forEach(button => {
    button.addEventListener("click", () => {
      respondToWaiverCallTrade(button.dataset.proposalId, true);
    });
  });

  document.querySelectorAll(".reject-waiver-trade-btn").forEach(button => {
    button.addEventListener("click", () => {
      respondToWaiverCallTrade(button.dataset.proposalId, false);
    });
  });

  document.querySelectorAll(".cancel-waiver-trade-btn").forEach(button => {
    button.addEventListener("click", () => {
      cancelWaiverCallTrade(button.dataset.proposalId);
    });
  });
}

function renderWaiverCallTradeProposals() {
  if (!currentTeam) return;

  const received = waiverCallTrades.filter(
    trade =>
      trade.status === "pending" &&
      String(trade.receiving_team_id) === String(currentTeam.id)
  );
  const sent = waiverCallTrades.filter(
    trade =>
      trade.status === "pending" &&
      String(trade.proposing_team_id) === String(currentTeam.id)
  );
  const history = waiverCallTrades.filter(trade => trade.status !== "pending");

  if (waiverTradeReceivedCountEl) {
    waiverTradeReceivedCountEl.textContent = String(received.length);
  }

  if (waiverTradeSentCountEl) {
    waiverTradeSentCountEl.textContent = String(sent.length);
  }

  if (mobileTradesBadge) {
    mobileTradesBadge.style.display = received.length ? "inline-flex" : "none";
    mobileTradesBadge.textContent = received.length > 9 ? "9+" : String(received.length || "!");
  }

  if (waiverTradeReceivedEl) {
    waiverTradeReceivedEl.innerHTML = received.length
      ? received
          .map(trade => buildWaiverTradeProposalCard(trade, "received"))
          .join("")
      : "<p>Nessuna proposta ricevuta.</p>";
  }

  if (waiverTradeSentEl) {
    waiverTradeSentEl.innerHTML = sent.length
      ? sent.map(trade => buildWaiverTradeProposalCard(trade, "sent")).join("")
      : "<p>Nessuna proposta inviata.</p>";
  }

  if (waiverTradeHistoryEl) {
    waiverTradeHistoryEl.innerHTML = history.length
      ? history
          .slice(0, 30)
          .map(trade => buildWaiverTradeProposalCard(trade, "history"))
          .join("")
      : "<p>Nessuna proposta conclusa.</p>";
  }

  bindWaiverTradeProposalActions();
}

async function sendWaiverTradeTargetedNotification(
  proposalId,
  eventType = "proposal"
) {
  if (!proposalId) return;

  try {
    const { error } = await supabase.functions.invoke(
      "send-trade-notification",
      {
        body: {
          proposal_id: proposalId,
          trade_type: "waiver_call",
          event_type: eventType
        }
      }
    );

    if (error) {
      console.warn("Notifica privata trade Waiver non inviata:", error);
    }
  } catch (error) {
    console.warn("Errore notifica privata trade Waiver:", error);
  }
}

async function sendWaiverTradeOfficialBroadcast(proposalId) {
  if (!proposalId) return;

  try {
    const { error } = await supabase.functions.invoke(
      "broadcast-trade-notification",
      {
        body: {
          proposal_id: proposalId,
          trade_type: "waiver_call"
        }
      }
    );

    if (error) {
      console.warn("Broadcast trade Waiver non inviato:", error);
    }
  } catch (error) {
    console.warn("Errore broadcast trade Waiver:", error);
  }
}

async function loadWaiverCallTrades() {
  if (!currentTeam || !currentSettings || !waiverTradeOfferAssetsEl) return;

  const viewTeamId = currentTeam.id;

  const [assetsResult, tradesResult] = await Promise.all([
    supabase.rpc("get_waiver_call_trade_assets", {
      p_view_team_id: viewTeamId,
      p_weeks_ahead: getWaiverTradeFutureWeeks()
    }),
    supabase.rpc("get_my_waiver_call_trades", {
      p_view_team_id: viewTeamId
    })
  ]);

  if (assetsResult.error || tradesResult.error) {
    const error = assetsResult.error || tradesResult.error;
    console.error("Errore caricamento scambi chiamate waiver:", error);

    waiverTradeAssets = [];
    waiverCallTrades = [];
    populateWaiverTradePartnerSelect();
    renderWaiverTradeBuilder();
    renderWaiverCallTradeProposals();
    setWaiverTradeMessage(
      "Scambi non disponibili: esegui prima lo script SQL degli scambi chiamate.",
      true
    );
    return;
  }

  waiverTradeAssets = Array.isArray(assetsResult.data)
    ? assetsResult.data
    : [];
  waiverCallTrades = Array.isArray(tradesResult.data)
    ? tradesResult.data
    : [];

  populateWaiverTradePartnerSelect();
  renderWaiverTradeBuilder();
  renderWaiverCallTradeProposals();
}

async function createWaiverCallTradeProposal() {
  if (blockWaiverTradeWriteWhileViewingAs()) return;

  const partnerTeamId = waiverTradePartnerSelect?.value || "";
  const offered = getSelectedWaiverTradeItems(waiverTradeOfferAssetsEl);
  const requested = getSelectedWaiverTradeItems(waiverTradeRequestAssetsEl);

  if (!partnerTeamId) {
    setWaiverTradeMessage("Seleziona la squadra con cui trattare.", true);
    return;
  }

  if (offered.length === 0 || requested.length === 0) {
    setWaiverTradeMessage(
      "Seleziona almeno una chiamata da cedere e una da ricevere.",
      true
    );
    return;
  }

  const selectedKeys = new Set([
    ...getSelectedWaiverTradeAssetKeys(waiverTradeOfferAssetsEl),
    ...getSelectedWaiverTradeAssetKeys(waiverTradeRequestAssetsEl)
  ]);
  const hasSavedSelection = waiverTradeAssets.some(
    asset => selectedKeys.has(getWaiverTradeAssetKey(asset)) && asset.has_saved_call
  );
  const partner = teamMap[partnerTeamId];
  const warning = hasSavedSelection
    ? " Una o più scelte già salvate verranno cancellate solo se la proposta sarà accettata."
    : "";

  const confirmed = confirm(
    `Inviare questa proposta a ${partner?.name || "questa squadra"}?${warning}`
  );

  if (!confirmed) return;

  if (waiverTradeSubmitBtn) waiverTradeSubmitBtn.disabled = true;
  setWaiverTradeMessage("Invio proposta in corso...");

  const { data, error } = await supabase.rpc(
    "create_waiver_call_trade_proposal",
    {
      p_to_team_id: partnerTeamId,
      p_offered: offered,
      p_requested: requested,
      p_note: waiverTradeNoteInput?.value?.trim() || null
    }
  );

  if (error) {
    console.error("Errore invio proposta scambio:", error);
    setWaiverTradeMessage("Errore invio proposta: " + error.message, true);
    if (waiverTradeSubmitBtn) waiverTradeSubmitBtn.disabled = false;
    return;
  }

  await sendWaiverTradeTargetedNotification(
    data?.proposal_id,
    "proposal"
  );

  if (waiverTradeNoteInput) waiverTradeNoteInput.value = "";
  waiverTradePartnerSelect.value = "";
  document
    .querySelectorAll('.waiver-trade-asset input[type="checkbox"]')
    .forEach(input => {
      input.checked = false;
    });
  setWaiverTradeMessage("Proposta inviata correttamente.");
  await loadWaiverCallTrades();
}

async function refreshWaiverAfterCallTrade() {
  await loadWaiverOrder();
  await renderPublicWaiverOrder();
  await loadMyWaiverCalls();
  await loadWaiverCallTrades();

  if (currentUserIsAdmin && !isAdminViewingAsTeam()) {
    renderWaiverOrderAdmin();
    await loadAllCalls();
  }
}

async function respondToWaiverCallTrade(proposalId, accept) {
  if (blockWaiverTradeWriteWhileViewingAs()) return;

  const prompt = accept
    ? "Accettare lo scambio? Le eventuali scelte waiver già salvate sui pacchetti coinvolti verranno cancellate."
    : "Rifiutare questa proposta?";

  if (!confirm(prompt)) return;

  setWaiverTradeMessage(
    accept ? "Accettazione scambio in corso..." : "Rifiuto proposta in corso..."
  );

  const { data, error } = await supabase.rpc("respond_waiver_call_trade", {
    p_proposal_id: proposalId,
    p_accept: accept
  });

  if (error) {
    console.error("Errore risposta proposta scambio:", error);
    setWaiverTradeMessage("Errore: " + error.message, true);
    await loadWaiverCallTrades();
    return;
  }

  if (accept) {
    await sendWaiverTradeOfficialBroadcast(proposalId);

    const deletedCalls = Number(data?.deleted_saved_calls || 0);
    setWaiverTradeMessage(
      deletedCalls > 0
        ? `Scambio completato. ${deletedCalls} scelta/e salvata/e cancellata/e.`
        : "Scambio completato."
    );
    await refreshWaiverAfterCallTrade();
  } else {
    await sendWaiverTradeTargetedNotification(proposalId, "rejected");
    setWaiverTradeMessage("Proposta rifiutata.");
    await loadWaiverCallTrades();
  }
}

async function cancelWaiverCallTrade(proposalId) {
  if (blockWaiverTradeWriteWhileViewingAs()) return;
  if (!confirm("Annullare questa proposta?")) return;

  const { error } = await supabase.rpc("cancel_waiver_call_trade", {
    p_proposal_id: proposalId
  });

  if (error) {
    console.error("Errore annullamento proposta scambio:", error);
    setWaiverTradeMessage("Errore: " + error.message, true);
    return;
  }

  setWaiverTradeMessage("Proposta annullata.");
  await loadWaiverCallTrades();
}

/* ===============================
   INIT
================================ */

async function initWaiverRoom() {
  const team = await getMyTeam();
  const settings = await getWaiverSettings();

  currentRealTeam = team;
  currentTeam = team;
  currentSettings = settings;

  if (settings) {
    if (activePhaseEl) activePhaseEl.textContent = settings.active_phase || "Non impostata";
    if (activeWeekEl) activeWeekEl.textContent = settings.active_week || "-";
  }

  syncSettingsPanel();

  await loadTeams();

  if (currentUserIsAdmin) {
    const { error: irSyncError } = await supabase.rpc('admin_sync_ir_compensatory_calls');
    if (irSyncError) {
      console.error('Errore sincronizzazione compensative IR:', irSyncError);
    }
  }

  if (currentUserIsAdmin) {
    restoreAdminViewAsTeamFromSession();
  }

  await loadInjuryReserveMonitor();

  renderCurrentTeamIdentity();
  populateAdminCompensatoryTeamSelect();
  populateAdminViewAsSelect();

  await loadWaiverOrder();
  await renderPublicWaiverOrder();

  if (currentUserIsAdmin && !isAdminViewingAsTeam()) {
    if (adminPanel) adminPanel.style.display = "block";

    const adminMobileTab = document.querySelector(".admin-mobile-tab");
    if (adminMobileTab) adminMobileTab.style.display = "";

    renderWaiverOrderAdmin();
    await loadAllCalls();
    await loadAllCompensatoryCalls();
  }

  await loadMyOwnedPlayers();
  await loadMyReplacementCandidates();
  await loadMyWaiverCalls();
  await loadWaiverCallTrades();
  await loadMyCompensatoryCalls();
  await loadFreeAgents();

  updateAdminViewAsUI();
}

function setupMobileWaiverTabs() {
  const tabButtons = document.querySelectorAll("[data-waiver-mobile-tab]");

  if (!tabButtons.length) return;

  tabButtons.forEach(button => {
    button.addEventListener("click", () => {
      activateWaiverMobileTab(button.dataset.waiverMobileTab);
    });
  });

  syncWaiverMobileTabColumns();
  activateWaiverMobileTab("calls");
}

/* ===============================
   EVENT LISTENERS
================================ */

adminViewAsBtn?.addEventListener("click", async () => {
  const teamId = adminViewAsSelect?.value || "";

  if (!teamId) {
    setAdminMessage("Seleziona prima una squadra da visualizzare.", true);
    return;
  }

  await enterAdminViewAsTeam(teamId);
});

adminViewAsResetBtn?.addEventListener("click", async () => {
  await exitAdminViewAsTeam();
});

adminViewAsBannerResetBtn?.addEventListener("click", async () => {
  await exitAdminViewAsTeam();
});

generateWaiverOrderBtn?.addEventListener("click", () => {
  generateWaiverOrder();
});

saveWaiverOrderBtn?.addEventListener("click", () => {
  saveWaiverOrderAdmin();
});

calculateSlot1Btn?.addEventListener("click", () => {
  calculateResultsForSlot("1");
});

calculateSlot1SBtn?.addEventListener("click", () => {
  calculateResultsForSlot("1S");
});

calculateSlot2Btn?.addEventListener("click", () => {
  calculateResultsForSlot("2");
});

calculateSlot2SBtn?.addEventListener("click", () => {
  calculateResultsForSlot("2S");
});

calculateHighCompensatoryBtn?.addEventListener("click", () => {
  calculateCompensatoryResults("high");
});

calculateCompensatoryBtn?.addEventListener("click", () => {
  calculateCompensatoryResults("normal");
});

addCompensatoryBtn?.addEventListener("click", () => {
  addManualCompensatoryCall();
});

waiverTradePartnerSelect?.addEventListener("change", () => {
  renderWaiverTradeBuilder();
});

waiverTradeOfferAssetsEl?.addEventListener("change", handleWaiverTradeAssetChange);
waiverTradeRequestAssetsEl?.addEventListener("change", handleWaiverTradeAssetChange);
document.querySelectorAll("[data-waiver-trade-view-tab]").forEach(button => {
  button.addEventListener("click", () => {
    switchWaiverTradeView(button.dataset.waiverTradeViewTab);
  });
  button.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const tabs = [...document.querySelectorAll("[data-waiver-trade-view-tab]")];
    const index = tabs.indexOf(button);
    const next = tabs[(index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
    event.preventDefault();
    switchWaiverTradeView(next.dataset.waiverTradeViewTab);
    next.focus();
  });
});
switchWaiverTradeView("new");

waiverTradeSubmitBtn?.addEventListener("click", () => {
  createWaiverCallTradeProposal();
});


fantacalcioFileInput?.addEventListener("change", async () => {
  const file = fantacalcioFileInput.files?.[0];

  if (!file) {
    resetFantacalcioPreview();
    setFantacalcioListoneMessage("Nessun file selezionato.");
    return;
  }

  try {
    await previewFantacalcioListoneFile(file);
  } catch (error) {
    console.error("Errore anteprima listone Fantacalcio:", error);
    resetFantacalcioPreview();
    setFantacalcioListoneMessage(
      error?.message || "Impossibile leggere il listone.",
      "error"
    );
  }
});

applyFantacalcioListoneBtn?.addEventListener("click", () => {
  applyFantacalcioListone();
});

[searchInput, roleFilter, serieATeamFilter, u21Filter].forEach(el => {
  el?.addEventListener("input", renderFreeAgents);
  el?.addEventListener("change", renderFreeAgents);
});
setStandardFridayBtn?.addEventListener("click", () => {
  fillStandardFridaySettings();
});

setPlayoffFridayBtn?.addEventListener("click", () => {
  fillPlayoffFridaySettings();
});

saveWaiverSettingsBtn?.addEventListener("click", () => {
  saveWaiverSettings();
});
document.getElementById("calculateHighCompensatorySlot2Btn")?.addEventListener("click", () => {
  calculateCompensatoryResults("high", 2);
});
document.getElementById("calculateCompensatorySlot2Btn")?.addEventListener("click", () => {
  calculateCompensatoryResults("normal", 2);
});
document.getElementById("refreshCompensatorySlotsBtn")?.addEventListener("click", () => refreshCompensatorySlots(true));
setInterval(() => refreshCompensatorySlots(), 30000);
setInterval(syncRegularWaiverCallAvailability, 5000);
setupFreeAgentsSorting();
setupMobileWaiverTabs();
setupAdminWorkspace();

initWaiverRoom();
