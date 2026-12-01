{\rtf1\ansi\ansicpg932\cocoartf2870
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 import \{ adjustProgress, formatProgress \} from "./state.js";\
\
export const MAX_BATTLE_TURNS = 10;\
\
// \uc0\u36973 \u36935 \u12479 \u12452 \u12503 \u12398 \u25277 \u36984 \u65288 \u20808 \u21046 \u30330 \u35211  / \u22855 \u35186  / \u20598 \u30330 \u36973 \u36935 \u65289 \
export function rollEncounterType(state) \{\
  const r = Math.random();\
  const spotChance = Math.min(0.55, 0.25 + state.dex * 0.02);\
  const ambushChance = 0.25;\
\
  if (r < spotChance) return "spotted";\
  if (r < spotChance + ambushChance) return "ambushed";\
  return "normal";\
\}\
\
// \uc0\u25126 \u38360 \u38283 \u22987 \
export function beginBattle(state, enemyTemplate, helpers, \{ mode = "battle" \} = \{\}) \{\
  state.currentEnemy = \{\
    ...enemyTemplate,\
    hp: enemyTemplate.hp,\
    maxHp: enemyTemplate.hp,\
    def: enemyTemplate.def ?? 2,\
    evade: enemyTemplate.evade ?? 10,\
    retreatPenalty: enemyTemplate.retreatPenalty ?? 1.0,\
    exposed: false\
  \};\
  state.battleTurn = 1;\
  state.mode = mode;\
\}\
\
// \uc0\u12479 \u12540 \u12531 \u32066 \u20102 \u26178 \u12398 \u21213 \u25943 \u12539 10\u12479 \u12540 \u12531 \u30456 \u24341 \u12365 \u21028 \u23450 \
function resolveTurnEnd(state, helpers) \{\
  if (state.hp <= 0) \{\
    state.mode = "gameover";\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    helpers.addLog("\uc0\u21147 \u23613 \u12365 \u12390 \u20498 \u12428 \u12390 \u12375 \u12414 \u12387 \u12383 \'85\'85\u65288 \u12466 \u12540 \u12512 \u12458 \u12540 \u12496 \u12540 \u65289 ", "log-damage");\
    return true;\
  \}\
\
  if (!state.currentEnemy || state.currentEnemy.hp <= 0) \{\
    const name = state.currentEnemy?.name ?? "\uc0\u25973 ";\
    helpers.addLog(`$\{name\}\uc0\u12434 \u25731 \u30772 \u12375 \u12383 \u65281 `, "log-heal");\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    state.mode = "route_select";\
    return true;\
  \}\
\
  // \uc0\u25126 \u38360 \u12364 10\u12479 \u12540 \u12531 \u20197 \u19978 \u12395 \u36948 \u12375 \u12383 \u12392 \u12365 \u12399 \u30456 \u24341 \u12365 \
  if (state.battleTurn >= MAX_BATTLE_TURNS) \{\
    helpers.addLog(\
      `\uc0\u25126 \u38360 \u12399 $\{state.battleTurn\}\u12479 \u12540 \u12531 \u12395 \u21450 \u12435 \u12384 \u12290 \u20114 \u12356 \u12371 \u12428 \u20197 \u19978 \u12398 \u28040 \u32791 \u12434 \u36991 \u12369 \u12289 \u25126 \u22580 \u12363 \u12425 \u36864 \u12356 \u12383 \u65288 \u30456 \u24341 \u12365 \u65289 \u12290 `,\
      "log-warn"\
    );\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    state.mode = "route_select";\
    return true;\
  \}\
\
  state.battleTurn += 1;\
  return false;\
\}\
\
function enemyAttack(state, helpers, \{ incomingMultiplier = 1.0, labelPrefix = "" \} = \{\}) \{\
  const enemy = state.currentEnemy;\
  if (!enemy || state.hp <= 0) return 0;\
\
  const baseDmg = Math.max(1, enemy.atk + Math.floor(Math.random() * 3) - 1);\
  const dmg = Math.max(1, Math.round(baseDmg * incomingMultiplier));\
  helpers.addLog(`$\{labelPrefix\}$\{enemy.name\}\uc0\u12398 \u25915 \u25731 \u65281 `, "log-damage");\
  helpers.damagePlayer(dmg);\
  return dmg;\
\}\
\
// --------------------------------------------------\
// \uc0\u22855 \u35186 \u26178 \u65288 mode === "ambush"\u65289 \u12398 \u34892 \u21205 \u65306 \u21636 \u21983 \u12398 \u38450 \u24481  / \u22238 \u36991 \u12398 \u12415 \
// --------------------------------------------------\
export function actionAmbushGuard(state, helpers) \{\
  helpers.addLog("\uc0\u22855 \u35186 \u12395 \u23550 \u12375 \u12289 \u21636 \u21983 \u12395 \u33109 \u12392 \u27494 \u22120 \u12391 \u21463 \u12369 \u27490 \u12417 \u12383 \u65281 \u65288 \u34987 \u12480 \u12513 \u12540 \u12472 \u36605 \u28187 \u65289 ", "log-system");\
  enemyAttack(state, helpers, \{ incomingMultiplier: 0.55 \});\
\
  if (state.hp > 0) \{\
    state.mode = "battle";\
    state.battleTurn += 1;\
    helpers.addLog("\uc0\u20307 \u21218 \u12434 \u31435 \u12390 \u30452 \u12375 \u12289 \u36890 \u24120 \u25126 \u38360 \u12408 \u31227 \u34892 \u12375 \u12383 \u12290 ", "log-system");\
  \} else \{\
    state.mode = "gameover";\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    helpers.addLog("\uc0\u22855 \u35186 \u12434 \u32784 \u12360 \u12365 \u12428 \u12378 \u20498 \u12428 \u12390 \u12375 \u12414 \u12387 \u12383 \'85\'85", "log-damage");\
  \}\
\}\
\
export function actionAmbushEvade(state, helpers) \{\
  const evadeChance = Math.min(90, 45 + state.dex * 3);\
  if (Math.random() * 100 < evadeChance) \{\
    helpers.addLog(`\uc0\u22855 \u35186 \u12434 \u12363 \u12431 \u12375 \u12390 \u36317 \u38626 \u12434 \u21462 \u12426 \u12289 \u12381 \u12398 \u12414 \u12414 \u25126 \u22580 \u12363 \u12425 \u38626 \u33073 \u12375 \u12383 \u65281 \u65288 \u22238 \u36991 \u29575  $\{evadeChance\}%\u65289 `, "log-heal");\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    state.mode = "route_select";\
    return;\
  \}\
\
  helpers.addLog(`\uc0\u22238 \u36991 \u12375 \u12365 \u12428 \u12394 \u12363 \u12387 \u12383 \u65281 \u65288 \u22238 \u36991 \u29575  $\{evadeChance\}%\u65289 `, "log-warn");\
  enemyAttack(state, helpers, \{ incomingMultiplier: 1.15 \});\
\
  if (state.hp > 0) \{\
    state.mode = "battle";\
    state.battleTurn += 1;\
    helpers.addLog("\uc0\u36367 \u12415 \u12392 \u12393 \u12414 \u12426 \u12289 \u36890 \u24120 \u25126 \u38360 \u12408 \u31227 \u34892 \u12375 \u12383 \u12290 ", "log-system");\
  \} else \{\
    state.mode = "gameover";\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    helpers.addLog("\uc0\u21147 \u23613 \u12365 \u12390 \u20498 \u12428 \u12390 \u12375 \u12414 \u12387 \u12383 \'85\'85", "log-damage");\
  \}\
\}\
\
// --------------------------------------------------\
// \uc0\u36890 \u24120 \u25126 \u38360 \u65288 mode === "battle"\u65289 \u12398 5\u12467 \u12510 \u12531 \u12489 \
// --------------------------------------------------\
\
// 1. \uc0\u25973 \u12434 \u35251 \u23519 \
export function actionObserve(state, helpers) \{\
  const enemy = state.currentEnemy;\
  const spotChance = Math.min(95, 65 + state.dex * 3);\
\
  helpers.addLog("\uc0\u25915 \u25731 \u12399 \u34892 \u12431 \u12378 \u12289 \u25973 \u12398 \u21205 \u12365 \u12392 \u21628 \u21560 \u12434 \u27880 \u24847 \u28145 \u12367 \u35251 \u23519 \u12375 \u12383 \u12290 ", "log-system");\
\
  if (Math.random() * 100 < spotChance) \{\
    enemy.exposed = true;\
    helpers.addLog(\
      `\uc0\u12304 \u38553 \u12434 \u30330 \u35211 \u65281 \u12305 $\{enemy.observeHint\}\u65288 \u12300 \u38553 \u12434 \u29401 \u12387 \u12390 \u25915 \u25731 \u12301 \u12398 \u21177 \u26524 \u12364 \u19978 \u26119 \u65289 `,\
      "log-heal"\
    );\
  \} else \{\
    helpers.addLog("\uc0\u12414 \u12384 \u27770 \u23450 \u30340 \u12394 \u38553 \u12414 \u12391 \u12399 \u25524 \u12417 \u12394 \u12363 \u12387 \u12383 \u12290 ", "log-system");\
  \}\
\
  enemyAttack(state, helpers, \{ incomingMultiplier: 1.0 \});\
  resolveTurnEnd(state, helpers);\
\}\
\
// 2. \uc0\u31309 \u26997 \u30340 \u12395 \u25915 \u25731 \u65288 \u25163 \u25968 \u12539 \u28779 \u21147 \u22679  / \u34987 \u12480 \u12513 \u22679  / \u23432 \u20633 \u12398 \u39640 \u12356 \u25973 \u12395 \u36991 \u12369 \u12425 \u12428 \u12420 \u12377 \u12356 \u65289 \
export function actionAggressiveAttack(state, helpers) \{\
  const enemy = state.currentEnemy;\
  const hasGap = Boolean(enemy.exposed);\
\
  // \uc0\u23432 \u20633 \u21147 \u12364 \u39640 \u12356 \u12411 \u12393 \u36991 \u12369 \u12425 \u12428 \u12420 \u12377 \u12356 \u65288 \u38553 \u12434 \u29401 \u12387 \u12390 \u12356 \u12427 \u22580 \u21512 \u12399 \u22238 \u36991 \u12373 \u12428 \u12395 \u12367 \u12367 \u12394 \u12427 \u65289 \
  const baseEvade = enemy.evade + enemy.def * 4;\
  const evadeChance = Math.min(80, Math.max(5, hasGap ? baseEvade * 0.45 : baseEvade));\
\
  const hits = hasGap ? 3 : 2;\
  const powerMult = hasGap ? 1.45 : 1.05;\
  let totalDmg = 0;\
  let landed = 0;\
\
  helpers.addLog(\
    hasGap\
      ? `\uc0\u35211 \u25244 \u12356 \u12383 \u38553 \u12434 \u29401 \u12387 \u12390 \u29467 \u25915 \u65281 \u65288 $\{hits\}\u22238 \u25915 \u25731 \u12539 \u24375 \u21270 \u20013 \u65289 `\
      : `\uc0\u36367 \u12415 \u36796 \u12435 \u12391 \u31309 \u26997 \u30340 \u12395 \u25915 \u25731 \u65281 \u65288 $\{hits\}\u22238 \u25915 \u25731 \u12539 \u23432 \u20633 \u12364 \u39640 \u12356 \u25973 \u12395 \u12399 \u36991 \u12369 \u12425 \u12428 \u12420 \u12377 \u12356 \u65289 `,\
    "log-system"\
  );\
\
  for (let i = 0; i < hits; i++) \{\
    if (Math.random() * 100 < evadeChance) \{\
      helpers.addLog(`  $\{i + 1\}\uc0\u25731 \u30446 \u65306 $\{enemy.name\}\u12395 \u12363 \u12431 \u12373 \u12428 \u12383 \u65281 \u65288 \u22238 \u36991 \u29575 \u30446 \u23433  $\{Math.round(evadeChance)\}%\u65289 `, "log-warn");\
      continue;\
    \}\
    const dmg = Math.max(1, Math.round((state.atk * 0.65 * powerMult) + (Math.random() * 2 - 1)));\
    enemy.hp -= dmg;\
    totalDmg += dmg;\
    landed += 1;\
    helpers.addLog(`  $\{i + 1\}\uc0\u25731 \u30446 \u65306 $\{dmg\} \u12398 \u12480 \u12513 \u12540 \u12472 \u65281 `, "log-heal");\
    if (enemy.hp <= 0) break;\
  \}\
\
  if (hasGap) \{\
    enemy.exposed = false;\
  \}\
\
  if (landed === 0) \{\
    helpers.addLog("\uc0\u25915 \u25731 \u12434 \u12377 \u12409 \u12390 \u36991 \u12369 \u12425 \u12428 \u12390 \u12375 \u12414 \u12387 \u12383 \u65281 ", "log-warn");\
  \} else \{\
    helpers.addLog(`\uc0\u21512 \u35336  $\{totalDmg\} \u12480 \u12513 \u12540 \u12472 \u12434 \u19982 \u12360 \u12383 \u12290 `, "log-heal");\
  \}\
\
  if (enemy.hp > 0) \{\
    // \uc0\u31309 \u26997 \u25915 \u25731 \u12399 \u23039 \u21218 \u12364 \u23849 \u12428 \u12427 \u12383 \u12417 \u34987 \u12480 \u12513 \u12540 \u12472 \u12364 \u22679 \u21152 \
    enemyAttack(state, helpers, \{ incomingMultiplier: 1.35 \});\
  \}\
\
  resolveTurnEnd(state, helpers);\
\}\
\
// 3. \uc0\u23432 \u20633 \u12434 \u20778 \u20808 \u12375 \u12289 \u38553 \u12434 \u12388 \u12356 \u12390 \u21453 \u25731 \
export function actionDefensiveCounter(state, helpers) \{\
  const enemy = state.currentEnemy;\
  const observedGap = Boolean(enemy.exposed);\
\
  helpers.addLog("\uc0\u23432 \u12426 \u12434 \u22266 \u12417 \u12289 \u25973 \u12398 \u25915 \u25731 \u12434 \u24453 \u12385 \u27083 \u12360 \u12383 \u12290 ", "log-system");\
\
  // \uc0\u23432 \u20633 \u20778 \u20808 \u12398 \u12383 \u12417 \u34987 \u12480 \u12513 \u12540 \u12472 \u12434 \u22823 \u24133 \u12395 \u36605 \u28187 \
  enemyAttack(state, helpers, \{ incomingMultiplier: 0.35 \});\
  if (state.hp <= 0) \{\
    resolveTurnEnd(state, helpers);\
    return;\
  \}\
\
  // \uc0\u21453 \u25731 \u65306 \u35251 \u23519 \u12391 \u38553 \u12434 \u35211 \u25244 \u12356 \u12390 \u12356 \u12427 \u22580 \u21512 \u12399 \u23569 \u12394 \u12356 \u25915 \u25731 \u22238 \u25968 \u65288 1\u25731 \u65289 \u12391 \u12418 \u39640 \u21177 \u29575 \u12394 \u21453 \u25731 \
  const counterHits = observedGap ? 1 : 1;\
  const counterMult = observedGap ? 1.55 : 0.65;\
  const counterDmg = Math.max(1, Math.round(state.atk * counterMult));\
\
  enemy.hp -= counterDmg;\
  if (observedGap) \{\
    enemy.exposed = false;\
    helpers.addLog(\
      `\uc0\u35251 \u23519 \u12391 \u25524 \u12435 \u12384 \u38553 \u12434 \u31361 \u12365 \u12289 $\{counterHits\}\u25731 \u12391 \u37613 \u12356 \u21453 \u25731 \u65281 $\{enemy.name\}\u12395  $\{counterDmg\} \u12398 \u12480 \u12513 \u12540 \u12472 \u65281 `,\
      "log-heal"\
    );\
  \} else \{\
    helpers.addLog(\
      `\uc0\u23432 \u12426 \u12398 \u20307 \u21218 \u12363 \u12425 $\{counterHits\}\u25731 \u12398 \u21453 \u25731 \u12290 $\{enemy.name\}\u12395  $\{counterDmg\} \u12398 \u12480 \u12513 \u12540 \u12472 \u12290 `,\
      "log-system"\
    );\
  \}\
\
  resolveTurnEnd(state, helpers);\
\}\
\
// 4. \uc0\u36867 \u12370 \u12427 \u65288 \u25104 \u21151 \u26178 \u12395 \u21040 \u36948 \u24230  -1.0 \u12414 \u12383 \u12399  -1.5\u65289 \
export function actionFlee(state, helpers) \{\
  const enemy = state.currentEnemy;\
  const penalty = enemy?.retreatPenalty ?? 1.0;\
  const fleeChance = Math.min(90, 50 + state.dex * 3);\
\
  if (Math.random() * 100 < fleeChance) \{\
    const before = state.progress;\
    const after = adjustProgress(state, -penalty);\
    const diff = Math.round((before - after) * 10) / 10;\
\
    helpers.addLog(\
      `\uc0\u36317 \u38626 \u12434 \u21462 \u12387 \u12390 \u36867 \u36208 \u12395 \u25104 \u21151 \u65281 \u21040 \u36948 \u24230 \u12364  $\{diff\} \u28187 \u23569 \u12375 \u12383 \u65288 \u29694 \u22312  $\{formatProgress(state.progress)\}\u65289 \u12290 `,\
      "log-warn"\
    );\
    state.currentEnemy = null;\
    state.battleTurn = 0;\
    state.mode = "route_select";\
    return;\
  \}\
\
  helpers.addLog(`\uc0\u36867 \u12370 \u20999 \u12428 \u12394 \u12363 \u12387 \u12383 \u65281 \u65288 \u36867 \u36208 \u29575  $\{fleeChance\}%\u65289 `, "log-warn");\
  enemyAttack(state, helpers, \{ incomingMultiplier: 1.15 \});\
  resolveTurnEnd(state, helpers);\
\}}