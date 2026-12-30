import React from 'react'

// Each mark uses a 100 × 100 grid. The second stroke echoes the serial number.
const editions = {
  palace: {
    paper: '#192c73', accent: '#f5b931',
    line: 'M42 37 9 51 50 68 91 51 58 37 M9 51v6l41 17 41-17v-6 M50 68v6 M27 65 4 75 50 94 96 75 73 65 M4 75v6l46 18 46-18v-6 M50 94v5',
    detail: 'M50 6 86 21 50 36 14 21Z M14 21v6l36 15 36-15v-6 M50 36v6',
  },
  cloudpost: {
    paper: '#22536b', accent: '#ffe3a0',
    line: 'M50 83Q34 70 10 70V39Q34 39 50 52Q66 39 90 39V70Q66 70 50 83ZM50 52V83 M4 48V77Q31 76 46 89H54Q69 76 96 77V48',
    detail: 'M25 30H72a8 8 0 1 0-3-15A15 15 0 0 0 41 19a9 9 0 0 0-12 5H16 M78 30h8',
  },
  water: {
    paper: '#12645f', accent: '#b9f7d9',
    line: 'M4 53Q15 44 27 53T50 53T73 53T96 53 M4 66Q15 57 27 66T50 66T73 66T96 66 M15 77Q22 77 27 81T50 81T73 81Q80 76 85 77',
    detail: 'M28 43a22 22 0 1 1 44 0 M41 38H59 M36 31H64 M79 17h14M86 10v14',
  },
  unraveling: {
    paper: '#472334', accent: '#ffbd8c',
    line: 'M14 21 9 71 38 54 50 78 62 54 91 71 86 21 M38 54H62 M50 25V34 M50 78 31 91 M50 78 69 91 M35 27 38 54 M65 27 62 54',
    detail: 'M12 21 88 8 M12 8 88 21 M59 43a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z',
  },
  'mono-city': {
    paper: '#242424', accent: '#f7f7f4',
    line: 'M4 88H96 M9 88V44L34 34V88 M34 42 45 47V88 M45 88V19L66 10V88 M66 20 77 25V88 M77 52 92 46V88 M16 53 26 49 M16 63 26 59 M16 73 26 69',
    detail: 'M52 29 59 26 M52 39 59 36 M52 49 59 46 M52 59 59 56 M52 69 59 66 M9 16H29 M19 6V26',
  },
  'tea-room': {
    paper: '#4b516d', accent: '#ffe3ac',
    line: 'M12 42H76V52Q76 76 56 81H32Q12 76 12 52Z M76 47H82C101 47 96 70 73 67 M5 87Q44 96 83 87 M13 51H75',
    detail: 'M30 32C16 22 43 18 30 8 M45 32C31 22 58 18 45 8 M60 32C46 22 73 18 60 8',
  },
  'p1-strata-data-vis': {
    paper: '#443753', accent: '#e4c6ff',
    line: 'M7 32 32 14 57 29 73 19 93 32V82L71 73 51 89 28 73 7 84Z M7 46 30 31 55 45 74 33 93 45 M7 72 29 58 52 74 72 60 93 70',
    detail: 'M7 59 29 44 54 60 73 46 93 57 M7 64 29 49 54 65 73 51 93 62',
  },
  'p3-family-link-steady': {
    paper: '#40533d', accent: '#e1edaa',
    line: 'M12 42V36L50 7 88 36V42 M12 61V88H88V61 M50 73C43 67 25 55 25 41C25 27 43 26 50 39C57 26 75 27 75 41C75 55 57 67 50 73Z',
    detail: 'M3 51H36L42 44 49 60 56 48 61 51H97',
  },
  'p5-check-in-app': {
    paper: '#303d49', accent: '#ffad67',
    line: 'M50 7V23 M50 77V93 M7 50H23 M77 50H93 M20 20 31 31 M69 69 80 80 M20 80 31 69 M69 31 80 20 M11 34 19 37 M81 63 89 66 M34 11 37 19 M63 81 66 89 M66 11 63 19 M37 81 34 89 M11 66 19 63 M81 37 89 34',
    detail: 'M34 49 46 61 67 39 M50 2A48 48 0 0 1 98 50',
  },
  'p2-guanque-tower': {
    paper: '#65362a', accent: '#ffda8c',
    line: 'M50 9V18 M8 37Q35 36 50 18Q65 36 92 37L84 43H16Z M25 43V55 M75 43V55 M4 62Q22 62 36 51H64Q78 62 96 62L87 68H13Z M21 68V87 M79 68V87 M10 88H90 M40 88V74H60V88',
    detail: 'M64 23A13 13 0 1 1 85 30 M32 94H68 M42 43V51 M58 43V51',
  },
  'p4-unity-corridor': {
    paper: '#302b30', accent: '#ff897d',
    line: 'M8 6H92V94H8Z M23 18H77V82H23Z M35 29H65V71H35Z M8 6 44 38 M92 6 56 38 M8 94 44 62 M92 94 56 62',
    detail: 'M44 62V38H56V62Z M44 62 28 94 M56 62 72 94',
  },
}

export default function ProjectSpine({ id, index, series }) {
  const edition = editions[id] ?? { paper: '#232323', accent: '#fff', line: 'M50 10 90 50 50 90 10 50Z' }
  return (
    <div className="work-spine" aria-hidden="true" style={{ background: edition.paper, '--accent': edition.accent }}>
      <span className="work-serial">{String(index + 1).padStart(2, '0')}</span>
      <span className="work-series">{series}</span>
      <svg className="work-mark" viewBox="-2 -2 104 104" fill="none" stroke="currentColor" strokeLinejoin="round" strokeLinecap="round">
        <path d={edition.line} />
        {edition.detail && <path d={edition.detail} stroke="var(--accent)" />}
      </svg>
    </div>
  )
}
