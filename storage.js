{\rtf1\ansi\ansicpg932\cocoartf2870
\cocoatextscaling0\cocoaplatform0{\fonttbl\f0\fswiss\fcharset0 Helvetica;}
{\colortbl;\red255\green255\blue255;}
{\*\expandedcolortbl;;}
\paperw11900\paperh16840\margl1440\margr1440\vieww11520\viewh8400\viewkind0
\pard\tx720\tx1440\tx2160\tx2880\tx3600\tx4320\tx5040\tx5760\tx6480\tx7200\tx7920\tx8640\pardirnatural\partightenfactor0

\f0\fs24 \cf0 const SAVE_KEY = "tactical_text_rpg_save_v1";\
\
export function saveGame(state) \{\
  try \{\
    const payload = \{\
      version: 1,\
      savedAt: new Date().toISOString(),\
      data: \{\
        progress: state.progress,\
        hp: state.hp,\
        maxHp: state.maxHp,\
        atk: state.atk,\
        dex: state.dex,\
        campAvailable: state.campAvailable,\
        flags: \{ ...(state.flags || \{\}) \}\
      \}\
    \};\
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));\
    return \{ ok: true, savedAt: payload.savedAt \};\
  \} catch (err) \{\
    console.error("\uc0\u12475 \u12540 \u12502 \u12395 \u22833 \u25943 \u12375 \u12414 \u12375 \u12383 :", err);\
    return \{ ok: false \};\
  \}\
\}\
\
export function loadGame() \{\
  try \{\
    const raw = localStorage.getItem(SAVE_KEY);\
    if (!raw) return null;\
    const parsed = JSON.parse(raw);\
    return parsed && parsed.data ? parsed : null;\
  \} catch (err) \{\
    console.error("\uc0\u12525 \u12540 \u12489 \u12395 \u22833 \u25943 \u12375 \u12414 \u12375 \u12383 :", err);\
    return null;\
  \}\
\}}