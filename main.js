{\rtf1\ansi\ansicpg932\cocoartf2870
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 import \{ ROUTES \} from "./data/routes.js";\
import \{ ENEMIES \} from "./data/enemies.js";\
import \{ createInitialState, GOAL_PROGRESS, adjustProgress, formatProgress \} from "./state.js";\
import \{ saveGame, loadGame \} from "./storage.js";\
import \{\
  MAX_BATTLE_TURNS,\
  rollEncounterType,\
  beginBattle,\
  actionObserve,\
  actionAggressiveAttack,\
  actionDefensiveCounter,\
  actionFlee,\
  actionAmbushGuard,\
  actionAmbushEvade\
\} from "./battle.js";\
\
let state = createInitialState();\
\
const helpers = \{\
  addLog(text, className = "") \{\
    const logWindow = document.getElementById("log-window");\
    const entry = document.createElement("div");\
    entry.className = `log-entry $\{className\}`.trim();\
    entry.textContent = text;\
    logWindow.appendChild(entry);\
    logWindow.scrollTop = logWindow.scrollHeight;\
  \},\
  healPlayer(amount) \{\
    const before = state.hp;\
    state.hp = Math.min(state.maxHp, state.hp + amount);\
    const recovered = state.hp - before;\
    this.addLog(`HP\uc0\u12364  $\{recovered\} \u22238 \u24489 \u12375 \u12383 \u65288 \u29694 \u22312  $\{state.hp\}/$\{state.maxHp\}\u65289 \u12290 `, "log-heal");\
  \},\
  damagePlayer(amount) \{\
    state.hp = Math.max(0, state.hp - amount);\
    this.addLog(`$\{amount\} \uc0\u12398 \u12480 \u12513 \u12540 \u12472 \u12434 \u21463 \u12369 \u12383 \u65288 \u27531 \u12426 HP: $\{state.hp\}/$\{state.maxHp\}\u65289 \u12290 `, "log-damage");\
  \}\
\};\
\
function startNewGame() \{\
  state = createInitialState();\
  document.getElementById("log-window").innerHTML = "";\
  helpers.addLog(`\uc0\u21040 \u36948 \u24230  $\{formatProgress(GOAL_PROGRESS)\} \u12398 \u26368 \u22885 \u12434 \u30446 \u25351 \u12381 \u12358 \u12290 `, "log-system");\
  helpers.addLog("\uc0\u36914 \u12416 \u12523 \u12540 \u12488 \u12434 \u36984 \u12406 \u12363 \u12289 \u30906 \u20445 \u12375 \u12383 \u20241 \u24687 \u12509 \u12452 \u12531 \u12488 \u12391 \u20307 \u21147 \u12434 \u25972 \u12360 \u12424 \u12358 \u12290 ", "log-system");\
  render();\
\}\
\
function pickRandomEnemy() \{\
  return ENEMIES[Math.floor(Math.random() * ENEMIES.length)];\
\}\
\
function selectRoute(route) \{\
  if (state.mode !== "route_select") return;\
\
  // \uc0\u26032 \u12375 \u12356 \u12523 \u12540 \u12488 \u12408 \u36914 \u12416 \u12392 \u12365 \u12399 \u12289 \u30452 \u21069 \u12398 \u20241 \u24687 \u12509 \u12452 \u12531 \u12488 \u12399 \u12522 \u12475 \u12483 \u12488 \
  state.campAvailable = false;\
\
  adjustProgress(state, route.progressDelta);\
  helpers.addLog(`--- $\{route.label\}\uc0\u65288 \u21040 \u36948 \u24230  $\{formatProgress(state.progress)\} / $\{formatProgress(GOAL_PROGRESS)\}\u65289  ---`, "log-system");\
  helpers.addLog(route.logText);\
\
  if (route.leavesCamp) \{\
    state.campAvailable = true;\
    helpers.addLog("\uc0\u30446 \u21360 \u12434 \u27531 \u12375 \u12383 \u22580 \u25152 \u12434 \u12300 \u20241 \u24687 \u12509 \u12452 \u12531 \u12488 \u12301 \u12392 \u12375 \u12390 \u21033 \u29992 \u12391 \u12365 \u12414 \u12377 \u12290 ", "log-heal");\
  \}\
\
  if (state.progress >= GOAL_PROGRESS) \{\
    state.mode = "clear";\
    helpers.addLog("\uc0\u12388 \u12356 \u12395 \u26368 \u22885 \u12398 \u30446 \u30340 \u22320 \u12395 \u21040 \u36948 \u12375 \u12383 \u65281 \u25506 \u32034 \u25104 \u21151 \u65281 ", "log-heal");\
    render();\
    return;\
  \}\
\
  // \uc0\u25973 \u36973 \u36935 \u21028 \u23450 \
  if (Math.random() < route.encounterChance) \{\
    const enemyTpl = pickRandomEnemy();\
    const encounterType = rollEncounterType(state);\
\
    if (encounterType === "spotted") \{\
      beginBattle(state, enemyTpl, helpers, \{ mode: "spotted_choice" \});\
      helpers.addLog(`\uc0\u12304 \u20808 \u21046 \u30330 \u35211 \u12305 $\{enemyTpl.name\}\u12398 \u27671 \u37197 \u12434 \u20808 \u12395 \u23519 \u30693 \u12375 \u12383 \u65281 \u12393 \u12358 \u23550 \u20966 \u12377 \u12427 \u65311 `, "log-heal");\
    \} else if (encounterType === "ambushed") \{\
      beginBattle(state, enemyTpl, helpers, \{ mode: "ambush" \});\
      helpers.addLog(`\uc0\u12304 \u22855 \u35186 \u12305 $\{enemyTpl.ambushText\}`, "log-damage");\
    \} else \{\
      beginBattle(state, enemyTpl, helpers, \{ mode: "battle" \});\
      helpers.addLog(`\uc0\u12304 \u36973 \u36935 \u12305 $\{enemyTpl.name\}\u12392 \u37474 \u21512 \u12431 \u12379 \u12383 \u65281 `, "log-warn");\
    \}\
  \} else \{\
    helpers.addLog("\uc0\u25973 \u12395 \u12399 \u36973 \u36935 \u12379 \u12378 \u12289 \u38745 \u12363 \u12395 \u20808 \u12408 \u36914 \u12417 \u12383 \u12290 ", "log-system");\
  \}\
\
  render();\
\}\
\
function useCampRest() \{\
  if (!state.campAvailable || state.mode !== "route_select") return;\
  helpers.addLog("\uc0\u30446 \u21360 \u12434 \u27531 \u12375 \u12383 \u23433 \u20840 \u12394 \u20241 \u24687 \u12509 \u12452 \u12531 \u12488 \u12391 \u33136 \u12434 \u19979 \u12429 \u12375 \u12289 \u20241 \u24687 \u12434 \u12392 \u12387 \u12383 \u12290 ", "log-system");\
  helpers.healPlayer(10);\
  state.campAvailable = false;\
  render();\
\}\
\
// \uc0\u20808 \u21046 \u30330 \u35211 \u26178 \u12398 \u36984 \u25246 \u32930 \
function chooseSpottedAmbush() \{\
  const enemy = state.currentEnemy;\
  const chance = Math.min(95, 70 + state.dex * 2);\
  if (Math.random() * 100 < chance) \{\
    const dmg = state.atk + 3;\
    enemy.hp = Math.max(1, enemy.hp - dmg);\
    helpers.addLog(`\uc0\u27671 \u12389 \u12363 \u12428 \u12378 \u12395 \u24453 \u12385 \u20239 \u12379 \u25915 \u25731 \u65281 $\{enemy.name\}\u12395  $\{dmg\} \u12398 \u20808 \u21046 \u12480 \u12513 \u12540 \u12472 \u65281 `, "log-heal");\
  \} else \{\
    helpers.addLog("\uc0\u36275 \u38899 \u12364 \u28431 \u12428 \u12390 \u27671 \u12389 \u12363 \u12428 \u12390 \u12375 \u12414 \u12387 \u12383 \u65281 ", "log-warn");\
  \}\
  state.mode = "battle";\
  render();\
\}\
\
function chooseSpottedTrap() \{\
  const enemy = state.currentEnemy;\
  enemy.hp = Math.max(1, enemy.hp - 4);\
  enemy.atk = Math.max(1, enemy.atk - 1);\
  helpers.addLog(`\uc0\u32032 \u26089 \u12367 \u31777 \u26131 \u12398 \u32608 \u12434 \u20181 \u25499 \u12369 \u12383 \u65281 $\{enemy.name\}\u12395  4 \u12480 \u12513 \u12540 \u12472 \u12434 \u19982 \u12360 \u12289 \u25915 \u25731 \u21147 \u12434  1 \u19979 \u12370 \u12383 \u12290 `, "log-heal");\
  state.mode = "battle";\
  render();\
\}\
\
function chooseSpottedBypass() \{\
  const enemy = state.currentEnemy;\
  const bypassChance = Math.min(95, 65 + state.dex * 3);\
  if (Math.random() * 100 < bypassChance) \{\
    helpers.addLog(`\uc0\u27671 \u37197 \u12434 \u27578 \u12375 \u12289 $\{enemy.name\}\u12434 \u12420 \u12426 \u36942 \u12372 \u12377 \u12371 \u12392 \u12395 \u25104 \u21151 \u12375 \u12383 \u65281 `, "log-heal");\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    state.mode = "route_select";\
  \} else \{\
    helpers.addLog(`\uc0\u12420 \u12426 \u36942 \u12372 \u12381 \u12358 \u12392 \u12375 \u12383 \u12364 \u12289 $\{enemy.name\}\u12395 \u27671 \u12389 \u12363 \u12428 \u12390 \u12375 \u12414 \u12387 \u12383 \u65281 `, "log-warn");\
    state.mode = "battle";\
  \}\
  render();\
\}\
\
function renderStatus() \{\
  document.getElementById("stat-progress").textContent = formatProgress(state.progress);\
  document.getElementById("stat-goal").textContent = formatProgress(GOAL_PROGRESS);\
  document.getElementById("stat-turn").textContent =\
    state.currentEnemy ? `$\{state.battleTurn\} / $\{MAX_BATTLE_TURNS\}` : "-";\
  document.getElementById("stat-camp").textContent = state.campAvailable ? "\uc0\u21033 \u29992 \u21487 \u33021 " : "\u12394 \u12375 ";\
\
  const hpEl = document.getElementById("stat-hp");\
  hpEl.textContent = state.hp;\
  const ratio = state.hp / state.maxHp;\
  hpEl.className = ratio <= 0.3 ? "hp-low" : ratio <= 0.6 ? "hp-mid" : "hp-high";\
\
  document.getElementById("stat-max-hp").textContent = state.maxHp;\
  document.getElementById("stat-atk").textContent = state.atk;\
  document.getElementById("stat-dex").textContent = state.dex;\
\
  const banner = document.getElementById("enemy-banner");\
  if (state.currentEnemy) \{\
    const e = state.currentEnemy;\
    banner.classList.remove("hidden");\
    banner.innerHTML = `\
      <div><strong>$\{e.name\}</strong>\uc0\u65288 HP: <strong>$\{e.hp\}</strong> / $\{e.maxHp\} \u65295  \u23432 \u20633 : $\{e.def\}\u65289 </div>\
      <div>$\{e.exposed ? `<span class="exposed-badge">\uc0\u38553 \u12434 \u30330 \u35211 \u28168 \u12415 </span>` : `<span>\u35251 \u23519 \u12391 \u38553 \u12434 \u29401 \u12360 \u12427 </span>`\}</div>\
    `;\
  \} else \{\
    banner.classList.add("hidden");\
    banner.innerHTML = "";\
  \}\
\}\
\
function addCommandButton(panel, label, subLabel, onClick, \{ disabled = false, span2 = false \} = \{\}) \{\
  const btn = document.createElement("button");\
  btn.type = "button";\
  btn.disabled = disabled;\
  if (span2) btn.classList.add("btn-span-2");\
\
  const titleSpan = document.createElement("span");\
  titleSpan.textContent = label;\
  btn.appendChild(titleSpan);\
\
  if (subLabel) \{\
    const subSpan = document.createElement("span");\
    subSpan.className = "btn-sub";\
    subSpan.textContent = subLabel;\
    btn.appendChild(subSpan);\
  \}\
\
  btn.addEventListener("click", onClick);\
  panel.appendChild(btn);\
\}\
\
function renderCommands() \{\
  const panel = document.getElementById("command-panel");\
  panel.innerHTML = "";\
\
  if (state.mode === "route_select") \{\
    ROUTES.forEach((route) => \{\
      addCommandButton(panel, route.label, route.subLabel, () => selectRoute(route));\
    \});\
    addCommandButton(\
      panel,\
      "\uc0\u20241 \u24687 \u12509 \u12452 \u12531 \u12488 \u12391 \u20241 \u12416 ",\
      state.campAvailable ? "HP\uc0\u12434  10 \u22238 \u24489 \u65288 1\u22238 \u20351 \u29992 \u21487 \u33021 \u65289 " : "\u12300 \u30446 \u21360 \u12434 \u27531 \u12375 \u12394 \u12364 \u12425 \u36914 \u12416 \u12301 \u12391 \u35373 \u21942 \u21487 \u33021 ",\
      useCampRest,\
      \{ disabled: !state.campAvailable \}\
    );\
  \} else if (state.mode === "spotted_choice") \{\
    addCommandButton(panel, "\uc0\u24453 \u12385 \u20239 \u12379 \u25915 \u25731 ", "\u20808 \u21046 \u12391 \u22823 \u12480 \u12513 \u12540 \u12472 \u12434 \u29401 \u12358 ", chooseSpottedAmbush);\
    addCommandButton(panel, "\uc0\u32608 \u12434 \u20181 \u25499 \u12369 \u12427 ", "\u25973 HP -4\u12539 \u25915 \u25731 \u21147  -1", chooseSpottedTrap);\
    addCommandButton(panel, "\uc0\u12420 \u12426 \u36942 \u12372 \u12377 ", "\u25126 \u38360 \u12434 \u22238 \u36991 \u12375 \u12390 \u12523 \u12540 \u12488 \u36984 \u25246 \u12408 ", chooseSpottedBypass, \{ span2: true \});\
  \} else if (state.mode === "ambush") \{\
    addCommandButton(panel, "\uc0\u21636 \u21983 \u12398 \u38450 \u24481 ", "\u34987 \u12480 \u12513 \u12540 \u12472 \u12434 \u22823 \u24133 \u36605 \u28187 \u12375 \u12390 \u32784 \u12360 \u12427 ", () => actionAmbushGuard(state, helpers));\
    addCommandButton(panel, "\uc0\u22238 \u36991 \u12375 \u12390 \u38626 \u33073 ", "\u25104 \u21151 \u26178 \u12395 \u12381 \u12398 \u12414 \u12414 \u25126 \u22580 \u12363 \u12425 \u36867 \u12370 \u12427 ", () => actionAmbushEvade(state, helpers));\
  \} else if (state.mode === "battle") \{\
    const gapActive = Boolean(state.currentEnemy?.exposed);\
    const penalty = state.currentEnemy?.retreatPenalty ?? 1.0;\
\
    addCommandButton(\
      panel,\
      "1. \uc0\u25973 \u12434 \u35251 \u23519 ",\
      "\uc0\u25915 \u25731 \u12375 \u12394 \u12356 \u12539 \u38553 \u12434 \u35211 \u25244 \u12367 \u12392 \u24375 \u21270 \u25915 \u25731 \u12364 \u35299 \u31105 ",\
      () => \{ actionObserve(state, helpers); render(); \}\
    );\
    addCommandButton(\
      panel,\
      gapActive ? "2. \uc0\u38553 \u12434 \u29401 \u12387 \u12390 \u25915 \u25731 \u65288 \u24375 \u21270 \u20013 \u65281 \u65289 " : "2. \u31309 \u26997 \u30340 \u12395 \u25915 \u25731 ",\
      gapActive\
        ? "\uc0\u35211 \u25244 \u12356 \u12383 \u38553 \u12434 \u31361 \u12367 \u39640 \u23041 \u21147 3\u36899 \u25731 \u12539 \u22238 \u36991 \u12373 \u12428 \u12395 \u12367 \u12356 "\
        : "2\uc0\u36899 \u25731 \u65286 \u28779 \u21147 \u22679 \u65295 \u34987 \u12480 \u12513 \u22679 \u12539 \u23432 \u20633 \u12364 \u39640 \u12356 \u25973 \u12395 \u36991 \u12369 \u12425 \u12428 \u12420 \u12377 \u12356 ",\
      () => \{ actionAggressiveAttack(state, helpers); render(); \}\
    );\
    addCommandButton(\
      panel,\
      "3. \uc0\u23432 \u20633 \u12434 \u20778 \u20808 \u12375 \u12289 \u38553 \u12434 \u12388 \u12356 \u12390 \u21453 \u25731 ",\
      gapActive\
        ? "\uc0\u34987 \u12480 \u12513 \u22823 \u24133 \u28187 \u65291 \u35251 \u23519 \u28168 \u12415 \u12398 \u38553 \u12434 \u31361 \u12367 \u37613 \u12356 \u19968 \u25731 "\
        : "\uc0\u34987 \u12480 \u12513 \u22823 \u24133 \u28187 \u65291 \u25511 \u12360 \u12417 \u12394 \u21453 \u25731 ",\
      () => \{ actionDefensiveCounter(state, helpers); render(); \}\
    );\
    addCommandButton(\
      panel,\
      "4. \uc0\u36867 \u12370 \u12427 ",\
      `\uc0\u25104 \u21151 \u26178 \u12395 \u21040 \u36948 \u24230  -$\{formatProgress(penalty)\}`,\
      () => \{ actionFlee(state, helpers); render(); \}\
    );\
  \} else if (state.mode === "gameover" || state.mode === "clear") \{\
    addCommandButton(panel, "\uc0\u12418 \u12358 \u19968 \u24230 \u36938 \u12406 ", "\u21021 \u26399 \u29366 \u24907 \u12363 \u12425 \u26032 \u12375 \u12367 \u38283 \u22987 \u12377 \u12427 ", startNewGame, \{ span2: true \});\
  \}\
\}\
\
function render() \{\
  renderStatus();\
  renderCommands();\
\}\
\
// \uc0\u12475 \u12540 \u12502 \u12539 \u12525 \u12540 \u12489 \u12539 \u12522 \u12475 \u12483 \u12488 \u12508 \u12479 \u12531 \
document.getElementById("btn-save").addEventListener("click", () => \{\
  const res = saveGame(state);\
  if (res.ok) \{\
    helpers.addLog(`\uc0\u29366 \u24907 \u12434 \u12475 \u12540 \u12502 \u12375 \u12414 \u12375 \u12383 \u65288 \u21040 \u36948 \u24230  $\{formatProgress(state.progress)\} / HP $\{state.hp\}\u65289 \u12290 `, "log-system");\
  \} else \{\
    helpers.addLog("\uc0\u12475 \u12540 \u12502 \u12395 \u22833 \u25943 \u12375 \u12414 \u12375 \u12383 \u12290 ", "log-warn");\
  \}\
\});\
\
document.getElementById("btn-load").addEventListener("click", () => \{\
  const saved = loadGame();\
  if (!saved) \{\
    helpers.addLog("\uc0\u12475 \u12540 \u12502 \u12487 \u12540 \u12479 \u12364 \u35211 \u12388 \u12363 \u12426 \u12414 \u12379 \u12435 \u12290 ", "log-system");\
    return;\
  \}\
  const base = createInitialState();\
  const d = saved.data;\
  state = \{\
    ...base,\
    progress: typeof d.progress === "number" ? d.progress : base.progress,\
    hp: typeof d.hp === "number" ? d.hp : base.hp,\
    maxHp: typeof d.maxHp === "number" ? d.maxHp : base.maxHp,\
    atk: typeof d.atk === "number" ? d.atk : base.atk,\
    dex: typeof d.dex === "number" ? d.dex : base.dex,\
    campAvailable: Boolean(d.campAvailable),\
    mode: "route_select",\
    battleTurn: 0,\
    currentEnemy: null,\
    flags: \{ ...(d.flags || \{\}) \}\
  \};\
  document.getElementById("log-window").innerHTML = "";\
  helpers.addLog("\uc0\u12475 \u12540 \u12502 \u12487 \u12540 \u12479 \u12434 \u35501 \u12415 \u36796 \u12415 \u12289 \u12523 \u12540 \u12488 \u36984 \u25246 \u30011 \u38754 \u12363 \u12425 \u20877 \u38283 \u12375 \u12414 \u12375 \u12383 \u12290 ", "log-system");\
  render();\
\});\
\
document.getElementById("btn-reset").addEventListener("click", startNewGame);\
\
startNewGame();}