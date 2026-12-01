{\rtf1\ansi\ansicpg932\cocoartf2870
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 export const GOAL_PROGRESS = 10.0;\
\
export function createInitialState() \{\
  return \{\
    progress: 0.0,\
    hp: 30,\
    maxHp: 30,\
    atk: 6,\
    dex: 5,\
    campAvailable: false,\
    // "route_select" | "spotted_choice" | "ambush" | "battle" | "gameover" | "clear"\
    mode: "route_select",\
    battleTurn: 0,\
    currentEnemy: null,\
    flags: \{\}\
  \};\
\}\
\
// 0.5\uc0\u21051 \u12415 \u12394 \u12393 \u12398 \u28014 \u21205 \u23567 \u25968 \u28857 \u35492 \u24046 \u12434 \u25233 \u12360 \u12390 \u21040 \u36948 \u24230 \u12434 \u21152 \u28187 \u31639 \u12377 \u12427 \u65288 0.0 \u12316  GOAL_PROGRESS\u65289 \
export function adjustProgress(state, delta) \{\
  const raw = state.progress + delta;\
  const rounded = Math.round(raw * 10) / 10;\
  state.progress = Math.max(0.0, Math.min(GOAL_PROGRESS, rounded));\
  return state.progress;\
\}\
\
export function formatProgress(value) \{\
  return Number(value).toFixed(1);\
\}}