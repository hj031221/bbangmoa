// 이모지는 선지의 의미를 식별하는 키로만 쓴다. 40×40 좌표계에서 아래 면부터 그린다.
const gold = 'var(--gold)'
const coral = 'var(--accent)'
const brown = 'var(--brown)'
const cream = '#FFE2AD'
const white = '#fff'

const fill = (color, d) => ({ d, fill: color })
const line = (color, strokeWidth, d) => ({ d, stroke: color, strokeWidth })
const dot = (color, x, y, r) => fill(color,
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`)
const loaf = fill(gold, 'M4 17a5.7 5.7 0 0 1 10.6-3 6 6 0 0 1 10.8 0A5.7 5.7 0 0 1 36 17v10q0 5-5 5H9q-5 0-5-5Z')
const smile = [
  dot(gold, 20, 20, 16),
  line(brown, 3, 'M14 16v1m12-1v1'),
  line(brown, 2.5, 'M13 24q7 9 14 0'),
]

export const SURVEY_ILLUSTRATION_PATHS = {
  // 빵집모아 첫 질문
  '🍴': [
    line(coral, 3, 'M6 6v8q0 5 5 5t5-5V6M11 6v12'),
    line(coral, 4.5, 'M11 18v16'),
    fill(brown, 'M28 23h-5Q22 10 29 5q4-2 4 2v26a2.5 2.5 0 0 1-5 0Z'),
  ],
  '☕': [
    line(brown, 2.8, 'M13 11q-3-3 0-6m8 6q-3-3 0-6'),
    line(gold, 4, 'M27 17h4a5 5 0 0 1 0 10h-5'),
    fill(gold, 'M5 15h24v6a12 11 0 0 1-24 0Z'),
    line(brown, 3, 'M5 35h24'),
  ],
  '🍰': [
    fill(gold, 'M4 20h32v12q0 2-2 2H6q-2 0-2-2Z'),
    fill(white, 'M4 25h32v3H4Z'),
    fill(cream, 'M4 18l22-8q8 2 10 8v3H4Z'),
    dot(coral, 24, 10, 5),
  ],
  '🎁': [
    line(coral, 3.5, 'M20 14C2 15 9-6 20 14C38 15 31-6 20 14Z'),
    fill(gold, 'M6 16h28v15q0 4-4 4H10q-4 0-4-4Z'),
    line(coral, 5, 'M20 16v19'),
    fill(coral, 'M3 16q0-3 3-3h28q3 0 3 3v5H3Z'),
  ],
  '🔎': [
    line(brown, 5.5, 'M26 26l8 8'),
    line(brown, 4, 'M29 17a12 12 0 1 1-24 0 12 12 0 1 1 24 0Z'),
    line(gold, 3, 'M11 17q1-5 6-6'),
  ],

  // 식사와 빵의 식감
  '🪶': [
    fill(gold, 'M8 31Q4 17 17 8q9-6 18-4 1 7-3 14l-9 3 7 1Q22 33 8 31Z'),
    line(white, 2.5, 'M9 30l15-15'),
    line(brown, 3, 'M5 35l8-9'),
  ],
  '🍽️': [
    dot(gold, 20, 20, 11),
    dot(cream, 20, 20, 7.5),
    line(brown, 2.6, 'M2 8v9h5V8M4.5 17v15M36 8v24'),
    fill(brown, 'M36 8q-5 3-4 14h4Z'),
  ],
  '🥗': [
    dot(gold, 12, 16, 7), dot(cream, 21, 12, 7), dot(coral, 29, 16, 6),
    fill(brown, 'M3 20h34a17 15 0 0 1-34 0Z'),
    line(gold, 3, 'M4 20h32'),
  ],
  '🥨': [
    line(gold, 5, 'M28 30C16 18 15 9 9 10 0 11 3 31 20 31S40 11 31 10C25 9 24 18 12 30'),
    line(white, 2, 'M8 17h.1M31 22h.1M21 30h.1'),
  ],
  '🥪': [
    fill(gold, 'M4 27h32v4q0 3-3 3H7q-3 0-3-3Z'),
    fill(coral, 'M4 23h32v5H4Z'),
    fill(cream, 'M4 23L29 6q6-4 7 2v15Z'),
    line(gold, 3, 'M5 22L30 6q4-2 5 1'),
  ],
  '🍞': [loaf, line(cream, 4, 'M12 22h.1M20 22h.1M28 22h.1')],
  '🥯': [
    line(gold, 10, 'M31 20a11 10 0 1 1-22 0 11 10 0 1 1 22 0Z'),
    line(brown, 2, 'M11 13l2-1m8-3 2 1m6 4 1 2M9 24l2 1m15 3 2-1'),
  ],
  '🥖': [
    fill(gold, 'M5 34C-2 27 24-2 34 5S14 43 5 34Z'),
    line(cream, 3.5, 'M21 9l5 5M14 16l5 5m-12 3 5 5'),
  ],
  '🌾': [
    line(brown, 3, 'M20 21v15'),
    fill(gold, 'M20 14q-8-5 0-12 8 7 0 12Zm-1 7Q8 21 8 10q11 0 11 11Zm2 0q11 0 11-11-11 0-11 11Zm-2 10Q7 31 7 20q12 0 12 11Zm2 0q12 0 12-11-12 0-12 11Z'),
  ],
  '🥞': [
    line(gold, 7, 'M8 29h24M7 20h26M9 11h22'),
    fill(brown, 'M11 8h14v12a2 2 0 0 1-4 0v-6H11Z'),
    line(cream, 5, 'M16 7h7'),
  ],

  // 맛과 디저트
  '🧂': [
    fill(cream, 'M12 12h16l4 20q0 3-3 3H11q-3 0-3-3Z'),
    fill(brown, 'M11 12V9q0-5 5-5h8q5 0 5 5v3Z'),
    line(white, 2.3, 'M17 8h.1m6 0h.1'),
    line(gold, 4, 'M16 24h8'),
  ],
  '🥜': [
    fill(gold, 'M6 33Q0 26 9 19q5-2 6-8 3-11 14-6 9 7-1 15-6 2-7 8-3 12-15 5Z'),
    line(cream, 3, 'M11 24l5 5m4-18 5 5'),
    fill(brown, 'M26 34Q23 24 35 23q3 12-9 11Z'),
  ],
  '🧈': [
    fill(cream, 'M5 17l9-8h21l-8 8Z'),
    fill(gold, 'M5 17h22l8-8v14l-8 7H5Z'),
    fill('#E99638', 'M27 17l8-8v14l-8 7Z'),
    line(brown, 2.8, 'M4 33h25'),
  ],
  '🍯': [
    fill(gold, 'M11 10h18v5q5 4 5 10v5q0 5-5 5H11q-5 0-5-5v-5q0-6 5-10Z'),
    line(brown, 6, 'M12 8h16'),
    fill(white, 'M20 17q10 13 0 13t0-13Z'),
  ],
  '🏅': [
    fill(coral, 'M5 4h10l7 13-8 4Zm30 0H25l-7 13 8 4Z'),
    dot(gold, 20, 25, 12),
    fill(white, 'M20 17l2.5 5 5.5 1-4 4 1 5-5-2.5-5 2.5 1-5-4-4 5.5-1Z'),
  ],
  '📷': [
    fill(brown, 'M11 13l4-7h10l4 7Z'),
    fill(coral, 'M3 16q0-5 5-5h24q5 0 5 5v12q0 5-5 5H8q-5 0-5-5Z'),
    dot(white, 20, 22, 8), dot(brown, 20, 22, 5), dot(white, 31, 15.5, 1.4),
  ],
  '🥐': [
    fill(gold, 'M4 32Q-3 7 20 7T36 32L25 25Q20 28 15 25Z'),
    line(white, 2.3, 'M9 10l6 15m16-15-6 15'),
    line(cream, 3, 'M17 12h6'),
  ],
  '🧁': [
    fill(coral, 'M7 19h26l-4 16H11Z'),
    line(cream, 2.5, 'M16 23l1 8m7-8-1 8'),
    fill(gold, 'M6 21Q2 13 11 12q0-7 9-7t9 7q9 1 5 9Z'),
    dot(coral, 21, 6, 3.7),
  ],
  '🥮': [
    fill(gold, 'M8 10q12-8 24 0l4 19q-16 10-32 0Z'),
    line(cream, 3, 'M8 15q12-7 24 0M7 21q13-7 26 0M6 27q14-7 28 0'),
  ],
  '🍫': [
    fill(brown, 'M9 4h22v29H9Z'),
    line(cream, 2, 'M20 4v21M9 12h22M9 20h22'),
    fill(coral, 'M7 28l26-6v13H7Z'),
  ],
  '🍓': [
    fill(coral, 'M5 17C5 6 35 6 35 17S24 37 20 37 5 28 5 17Z'),
    fill(brown, 'M20 13Q10 13 10 6l7 1 3-5 3 5 7-1q0 7-10 7Z'),
    line(cream, 2.5, 'M13 19l.5 1m6-1 .5 1m6-1-.5 1M17 26l.5 1m6-1-.5 1'),
  ],
  '👑': [
    fill(gold, 'M4 10l9 8 7-13 7 13 9-8-4 18H8Z'),
    line(gold, 4, 'M10 33h20'), dot(coral, 20, 21, 3),
  ],
  '🧩': [
    fill(coral, 'M6 10h10a5 5 0 1 1 8 0h10v9a5 5 0 1 0 0 8v9H24a5 5 0 1 0-8 0H6v-9a5 5 0 1 0 0-8Z'),
  ],
  '🎈': [
    line(brown, 2.5, 'M20 26q6 5 0 11'),
    fill(coral, 'M18 27C4 21 6 3 20 3s16 18 2 24l2 4h-8Z'),
    line(white, 2.5, 'M14 14q0-4 4-5'),
  ],
  '🌬️': [
    line(gold, 3.6, 'M4 13h17a5 5 0 1 0-5-6M8 27h10a5 5 0 1 1-5 6'),
    line(coral, 3.6, 'M4 20h27a5 5 0 1 0-5-6'),
  ],
  '💝': [
    fill(coral, 'M20 35C-14 11 12-2 20 11 28-2 54 11 20 35Z'),
    line(cream, 3.5, 'M14 7v23M5 17h30'),
  ],
  '🎂': [
    fill(gold, 'M5 17h30v17H5Z'),
    line(brown, 3, 'M20 12v6'),
    fill(coral, 'M20 2q-7 10 0 10t0-10ZM5 22v-5q0-2 3-2h24q3 0 3 2v5q-5 7-10 0-5 7-10 0-5 7-10 0Z'),
    line(brown, 3, 'M4 35h32'),
  ],
  '🛋️': [
    line(brown, 4, 'M9 30v4m22-4v4'),
    fill(gold, 'M7 24V12q0-5 5-5h16q5 0 5 5v12Z'),
    fill(coral, 'M3 20a4 4 0 0 1 8 0v3h18v-3a4 4 0 0 1 8 0v7q0 4-4 4H7q-4 0-4-4Z'),
  ],
  '😊': smile,
  '🧭': [
    dot(brown, 20, 20, 16), dot(cream, 20, 20, 12.5),
    fill(coral, 'M28 12l-5 11-6-6Z'), fill(brown, 'M12 28l5-11 6 6Z'),
  ],

  // 함께하는 사람과 선물
  '🙋': [
    dot(gold, 20, 12, 7.5),
    fill(coral, 'M7 32a13 11 0 0 1 26 0q0 3-3 3H10q-3 0-3-3Z'),
  ],
  '💑': [
    fill(coral, 'M20 17C4 6 16 0 20 6c4-6 16 0 0 11Z'),
    dot(gold, 10, 18, 5.5), dot(gold, 30, 18, 5.5),
    fill(gold, 'M2 34a8 9 0 0 1 16 0Zm20 0a8 9 0 0 1 16 0Z'),
  ],
  '🧑‍🤝‍🧑': [
    dot(gold, 12, 14, 6.5), dot(coral, 28, 14, 6.5),
    fill(gold, 'M2 33a10 10 0 0 1 20 0Z'),
    fill(coral, 'M18 33a10 10 0 0 1 20 0Z'),
  ],
  '👨‍👩‍👧': [
    dot(gold, 10, 11, 6), dot(gold, 30, 11, 6),
    fill(gold, 'M1 31v-4a9 9 0 0 1 18 0v4Zm20 0v-4a9 9 0 0 1 18 0v4Z'),
    dot(white, 20, 21, 7), dot(coral, 20, 21, 5),
    fill(white, 'M10 36a10 10 0 0 1 20 0Z'), fill(coral, 'M12 36a8 8 0 0 1 16 0Z'),
  ],
  '👵': [
    dot(brown, 20, 7, 5), dot(cream, 20, 20, 15),
    fill(brown, 'M5 19a15 15 0 0 1 30 0q-10 0-15-7-5 7-15 7Z'),
    line(brown, 2, 'M10 20h8v3a4 4 0 0 1-8 0Zm12 0h8v3a4 4 0 0 1-8 0Zm-4 2h4'),
    line(coral, 2, 'M17 30q3 2 6 0'),
  ],
  '💼': [
    line(brown, 3.5, 'M14 12V6h12v6'),
    fill(gold, 'M4 13h32v17q0 4-4 4H8q-4 0-4-4Z'),
    fill(brown, 'M4 14q0-4 4-4h24q4 0 4 4v6l-16 4-16-4Z'),
    line(white, 4, 'M20 21v4'),
  ],
  '🧸': [
    dot(gold, 9, 11, 6), dot(gold, 31, 11, 6), dot(gold, 20, 21, 14),
    dot(cream, 20, 26, 6),
    line(brown, 3.3, 'M14 19h.1M26 19h.1M19 24h2'),
  ],
  '👍': [
    fill(gold, 'M13 17l9-13q7 0 2 12h8q5 0 4 5l-3 11q-1 2-4 2H13Z'),
    line(coral, 7, 'M6 20v11'),
  ],
  '🧣': [
    fill(gold, 'M10 13h9v23h-9Zm13 0h8v17h-8Z'),
    fill(coral, 'M6 5q14 7 28 0v10q-14 7-28 0Z'),
    line(coral, 3, 'M11 30h7m6-5h6'),
  ],
  '🍡': [
    line(brown, 3, 'M4 36L31 9'), dot(gold, 11, 29, 6.5),
    dot(cream, 20, 20, 6.5), dot(coral, 29, 11, 6.5),
  ],
  '🧺': [
    line(brown, 3.5, 'M10 18l7-12m13 12L23 6'),
    fill(gold, 'M4 17h32l-4 15q-1 3-4 3H12q-3 0-4-3Z'),
    line(coral, 5, 'M5 17h30'),
    line(cream, 3, 'M13 24l1 6m6-6v6m7-6-1 6'),
  ],
  '😋': [...smile, fill(coral, 'M21 28l7-3v5a3.5 3.5 0 0 1-7 0Z')],
  '🪙': [
    dot(gold, 20, 20, 16), dot(cream, 20, 20, 12),
    line(brown, 2.4, 'M12 16l4 9 4-9 4 9 4-9M11 20h18'),
  ],
  '🌍': [
    dot(gold, 20, 20, 16),
    line(white, 2.5, 'M5 20h30M20 5q-14 15 0 30 14-15 0-30Z'),
  ],
  '🧪': [
    fill(cream, 'M14 5h12v11l10 15q2 5-4 5H8q-6 0-4-5l10-15Z'),
    fill(coral, 'M10 23h20l6 8q2 5-4 5H8q-6 0-4-5Z'),
    dot(white, 16, 29, 2.5), dot(white, 23, 26, 1.6),
    line(brown, 4, 'M12 5h16'),
  ],
  '👨‍🍳': [
    fill(gold, 'M10 21C0 20 2 6 12 8q8-10 16 0 13-2 8 10-2 3-6 3v7H10Z'),
    line(cream, 3, 'M17 18v8m6-8v8'), line(brown, 5, 'M12 32h16'),
  ],
  '📅': [
    fill(cream, 'M5 12h30v20q0 4-4 4H9q-4 0-4-4Z'),
    fill(coral, 'M5 16v-5q0-4 4-4h22q4 0 4 4v5Z'),
    line(brown, 3.5, 'M13 4v6m14-6v6M13 23h.1m7 0h.1m7 0h.1M13 29h.1m7 0h.1'),
  ],
  '🔄': [
    line(coral, 4, 'M6 16a15 15 0 0 1 25-4'),
    fill(coral, 'M35 5v13H22Z'),
    line(gold, 4, 'M34 24A15 15 0 0 1 9 28'),
    fill(gold, 'M5 35V22h13Z'),
  ],
  '💬': [
    fill(gold, 'M4 14q0-8 8-8h16q8 0 8 8v8q0 8-8 8h-9L9 36l1-6q-6-1-6-8Z'),
    line(white, 4, 'M12 18h.1M20 18h.1M28 18h.1'),
  ],
  '🎲': [
    fill(coral, 'M5 12q0-7 7-7h16q7 0 7 7v16q0 7-7 7H12q-7 0-7-7Z'),
    line(white, 5, 'M13 13h.1M27 13h.1M20 20h.1M13 27h.1M27 27h.1'),
  ],

  // 관광모아
  '📍': [
    fill(coral, 'M20 3A13 13 0 0 0 9 23l9 13q2 3 4 0l9-13A13 13 0 0 0 20 3Z'),
    dot(white, 20, 16, 5),
  ],
  '🌳': [
    dot(gold, 20, 13, 10), dot(gold, 12, 20, 9), dot(gold, 28, 20, 9),
    line(brown, 3.5, 'M20 17v19m0-12-6-5m6 9 6-6'),
  ],
  '🎭': [
    fill(gold, 'M3 6q10 4 20 0v10q0 9-10 13Q3 25 3 16Z'),
    line(brown, 2.5, 'M9 14h1m6 0h1M10 20q3 3 6 0'),
    fill(coral, 'M17 13q10 4 20 0v10q0 9-10 13-10-4-10-13Z'),
    line(white, 2.5, 'M23 21h1m6 0h1M24 29q3-4 6 0'),
  ],
  '🔬': [
    line(brown, 4, 'M22 14c16 0 16 20 1 20H12v-7'),
    line(brown, 3, 'M13 5l9 16M8 26h15'),
    fill(gold, 'M9 8l10-5 7 13-10 5Z'),
    line(coral, 5, 'M7 35h26'),
  ],
  '🏛️': [
    line(gold, 5, 'M9 16v14M20 16v14M31 16v14'),
    fill(coral, 'M3 13L18 4q2-1 4 0l15 9v2H3Z'),
    line(brown, 4.5, 'M5 34h30'),
  ],
  '🎨': [
    fill(gold, 'M20 4C0 4-3 34 18 36c9 0 0-9 8-10 17 0 11-22-6-22Z'),
    dot(white, 11, 22, 3), dot(coral, 14, 13, 3), dot(brown, 24, 12, 3),
    line(brown, 4, 'M26 33l10-16'),
  ],
  '🗼': [
    line(brown, 3.5, 'M20 4v8M8 35h24'),
    fill(gold, 'M16 16h8l4 18H12Z'),
    fill(coral, 'M5 12h30l-5 8H10Z'),
    line(brown, 3, 'M14 10h12'),
  ],
  '📜': [
    fill(gold, 'M6 5h24q5 0 5 5v5H6Z'),
    fill(cream, 'M5 10q0-5 6-5h19q-5 0-5 5v20q0 5 5 5H10q-5 0-5-5Z'),
    fill(gold, 'M5 26h29v4q0 5-5 5H10q-5 0-5-5Z'),
    line(brown, 2.5, 'M11 13h9M11 19h6'),
  ],
  '🖼️': [
    fill(gold, 'M3 10q0-4 4-4h26q4 0 4 4v20q0 4-4 4H7q-4 0-4-4Z'),
    fill(white, 'M7 10h26v20H7Z'),
    dot(coral, 26, 16, 4),
    fill(brown, 'M7 27l8-10 8 10 5-5 5 6v2H7Z'),
  ],
  '📖': [
    fill(gold, 'M3 8q9-3 17 2 8-5 17-2v24q-9-3-17 2-8-5-17-2Z'),
    fill(cream, 'M20 10q8-5 17-2v24q-9-3-17 2Z'),
    line(brown, 2.5, 'M20 11v22'),
    line(white, 2.3, 'M8 15l7 1M8 21l7 1'),
  ],
  '💎': [
    fill(coral, 'M3 15l9-10h16l9 10-17 20Z'),
    fill(gold, 'M3 15l9-10h16l9 10Z'),
    fill(cream, 'M12 15l8-10 8 10Z'),
    fill('#FFA08C', 'M12 15h16l-8 20Z'),
  ],
  '🌿': [
    line(brown, 3, 'M20 14v22'),
    fill(gold, 'M20 19Q5 19 5 5q15 0 15 14Zm0 12Q4 31 4 17q16 0 16 14Z'),
    fill(coral, 'M20 15Q34 15 34 3 20 3 20 15Zm0 12q16 0 16-13-16 0-16 13Z'),
  ],
  '🗺️': [
    fill(gold, 'M3 10l11-4v25L3 35Zm23 0 11-4v25l-11 4Z'),
    fill(cream, 'M14 6l12 4v25l-12-4Z'),
    line(coral, 3, 'M8 23l7-6 8 6 9-8'),
    dot(coral, 32, 15, 3.5),
  ],
  '📚': [
    line(gold, 8, 'M9 9h22'), line(coral, 8, 'M12 20h21'), line(brown, 8, 'M7 31h23'),
    line(white, 2.5, 'M12 7v4m16 7v4m-17 7v4'),
  ],
  '🌷': [
    line(brown, 3, 'M20 19v17'),
    fill(gold, 'M20 31Q6 32 5 20q12 0 15 11Zm0 5q14 0 15-12-12 1-15 12Z'),
    fill(coral, 'M9 5l7 5 4-7 4 7 7-5v8a11 10 0 0 1-22 0Z'),
  ],
  '🌲': [
    line(brown, 5, 'M20 28v8'),
    fill(gold, 'M20 2L9 16h5L4 31h32L26 16h5Z'),
    fill('#E99638', 'M20 2v29h16L26 16h5Z'),
  ],
  '🏞️': [
    dot(coral, 28, 10, 5),
    fill(gold, 'M3 32l12-23 12 23Z'),
    fill(brown, 'M16 32l11-15 11 15Z'),
    fill(cream, 'M11 17l4-8 4 8Z'),
  ],
  '🎡': [
    line(brown, 3, 'M12 36l8-19 8 19M8 36h24'),
    line(gold, 3, 'M33 17a13 13 0 1 1-26 0 13 13 0 1 1 26 0ZM7 17h26M20 4v13'),
    line(coral, 6.5, 'M7 17h.1M20 5h.1M33 17h.1M20 17h.1'),
  ],
  '⚽': [
    dot(cream, 20, 20, 16),
    fill(brown, 'M20 12l8 6-3 9H15l-3-9ZM15 5q5-2 10 0l-5 4ZM5 14l4 4-5 4Zm30 0 1 8-5-4ZM8 30l6-1-1 5Zm24 0-5 4-1-5Z'),
  ],
}
