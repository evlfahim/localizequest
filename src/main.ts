import {
  createGame, move, tileAt, TILE_WALL, TILE_SHRINE, TILE_SHOP, TILE_EXIT,
  translationQuality, translationConsistency,
  encountersForFloor, applyTranslation, getEncounter,
  puzzlesForFloor, verifyPuzzle,
  SHOP_ITEMS, shopEligibility, buyItem, floorClearBonus,
  t, isSupportedLanguage, SUPPORTED_LANGUAGES,
  summarizeRun, saveRun, loadHistory, clearHistory,
  type GameState, type LanguageCode, type TranslationStrategy, type Direction,
} from '../packages/core/src/index';

const app = document.getElementById('app');
if (!app) throw new Error('#app missing');

type Modal =
  | { kind: 'encounter'; id: string }
  | { kind: 'puzzle'; id: string }
  | { kind: 'shop' }
  | null;

interface UIState {
  game: GameState;
  modal: Modal;
  log: string[];
  solvedPuzzles: Set<string>;
  seenEncounters: Set<string>;
  shopVisited: Set<number>;
  floorBonusGiven: Set<number>;
  savedRunId: string | null;
}

let ui: UIState = freshUI('en');

function freshUI(lang: LanguageCode): UIState {
  return {
    game: createGame(lang),
    modal: null,
    log: [],
    solvedPuzzles: new Set(),
    seenEncounters: new Set(),
    shopVisited: new Set(),
    floorBonusGiven: new Set(),
    savedRunId: null,
  };
}

function storage(): Storage | null {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

function maybeSaveRun() {
  const g = ui.game;
  if (!g.over || ui.savedRunId) return;
  const st = storage();
  if (!st) return;
  const rec = summarizeRun(g);
  saveRun(st, rec);
  ui.savedRunId = rec.id;
}

function pushLog(msg: string) {
  ui.log = [msg, ...ui.log].slice(0, 30);
}

function lang(): LanguageCode { return ui.game.language; }

function currentEncounter() {
  if (ui.modal?.kind !== 'encounter') return null;
  return getEncounter(ui.modal.id) ?? null;
}
function currentPuzzle() {
  if (ui.modal?.kind !== 'puzzle') return null;
  const p = ui.modal && 'id' in ui.modal ? puzzlesForFloor(ui.game.floor.index).find((p) => p.id === (ui.modal as { id: string }).id) : undefined;
  return p ?? null;
}

function maybeOpenFloorEncounter() {
  const floor = ui.game.floor.index;
  const list = encountersForFloor(floor);
  const next = list.find((e) => !ui.seenEncounters.has(e.id));
  if (next) {
    ui.seenEncounters.add(next.id);
    ui.modal = { kind: 'encounter', id: next.id };
  }
}

function render() {
  maybeSaveRun();
  const g = ui.game;
  const q = translationQuality(g);
  const c = translationConsistency(g);
  const floor = g.floor;

  const cells: string[] = [];
  for (let y = 0; y < floor.height; y++) {
    for (let x = 0; x < floor.width; x++) {
      const tile = tileAt(floor, x, y);
      const isPlayer = g.player.x === x && g.player.y === y;
      let cls = 'cell';
      let ch = '·';
      if (tile === TILE_WALL) { cls += ' wall'; ch = '█'; }
      else if (tile === TILE_SHRINE) { cls += ' shrine'; ch = '✦'; }
      else if (tile === TILE_SHOP) { cls += ' shop'; ch = '$'; }
      else if (tile === TILE_EXIT) { cls += ' exit'; ch = '▼'; }
      else { cls += ' floor'; ch = '·'; }
      if (isPlayer) { cls += ' player'; ch = '@'; }
      cells.push(`<div class="${cls}">${ch}</div>`);
    }
  }

  const relics = g.relics.map((r) => `<div class="relic ${r.tier}" title="${r.description}">${r.name}</div>`).join('') || '<span class="subtitle">None yet.</span>';

  const log = ui.log.map((m) => `<div>${m}</div>`).join('');

  const langOptions = SUPPORTED_LANGUAGES.map((l) => `<option value="${l}" ${l === g.language ? 'selected' : ''}>${l.toUpperCase()}</option>`).join('');

  app!.innerHTML = `
    <header>
      <div>
        <h1>${t(lang(), 'ui.title')}</h1>
        <div class="subtitle">A roguelike of translations</div>
      </div>
      <div>
        <select class="lang-select" id="lang-select" title="Language">${langOptions}</select>
        <button class="lang-select" id="restart">Restart</button>
      </div>
    </header>
    <div class="layout">
      <div>
        <div class="hud">
          <div class="stat"><div class="label">${t(lang(), 'ui.floor', { n: floor.index })}</div><div class="value">${floor.index} / 5</div></div>
          <div class="stat"><div class="label">${t(lang(), 'ui.gold', { n: 0 })}</div><div class="value">${g.player.gold}</div></div>
          <div class="stat"><div class="label">${t(lang(), 'ui.hp', { n: 0, max: 0 })}</div><div class="value">${g.player.hp}/${g.player.maxHp}</div></div>
          <div class="stat"><div class="label">${t(lang(), 'ui.score', { n: 0 })}</div><div class="value">${q.toFixed(2)}</div></div>
        </div>
        <div class="panel grid-wrap">
          <div class="grid" style="grid-template-columns: repeat(${floor.width}, 26px);">${cells.join('')}</div>
        </div>
        ${g.over ? `<div class="over-banner"><h2>${g.outcome === 'victory' ? 'Victory!' : 'Run over'}</h2><div class="subtitle">Turns: ${g.stats.turns} · Translations: ${g.stats.translations} · Quality: ${q.toFixed(2)} · Consistency: ${c.toFixed(2)}</div></div>` : ''}
      </div>
      <div>
        <div class="panel"><h2>${t(lang(), 'ui.relics', { n: g.relics.length })}</h2><div class="relics">${relics}</div></div>
        <div class="panel"><h2>Log</h2><div class="log">${log}</div></div>
        <div class="panel"><h2>History</h2><div class="history">${renderHistory()}</div></div>
        <div class="panel"><h2>Controls</h2><div class="subtitle"><span class="kbd">↑↓←→</span>/<span class="kbd">WASD</span> move · <span class="kbd">1-4</span> choose · <span class="kbd">Esc</span> close</div></div>
      </div>
    </div>
    ${renderModal()}
  `;

  document.getElementById('lang-select')?.addEventListener('change', (e) => {
    const v = (e.target as HTMLSelectElement).value;
    if (isSupportedLanguage(v)) {
      ui.game = { ...ui.game, language: v };
      render();
    }
  });
  document.getElementById('restart')?.addEventListener('click', () => {
    ui = freshUI(ui.game.language);
    maybeOpenFloorEncounter();
    render();
  });

  // modal choice buttons
  document.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((btn) => {
    btn.addEventListener('click', () => handleChoice(btn.dataset.choice!));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-shop]').forEach((btn) => {
    btn.addEventListener('click', () => handleShopBuy(btn.dataset.shop!));
  });
  document.getElementById('clear-history')?.addEventListener('click', () => {
    const st = storage();
    if (st) clearHistory(st);
    render();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => { ui.modal = null; render(); });
  });
}

function renderHistory(): string {
  const st = storage();
  if (!st) return '<span class="subtitle">Storage unavailable.</span>';
  const h = loadHistory(st);
  if (h.length === 0) return '<span class="subtitle">No runs yet.</span>';
  const rows = h.slice(0, 8).map((r) => `<div class="history-row"><span>${r.outcome === 'victory' ? '★' : '·'} ${r.date.slice(0, 10)} · ${r.language.toUpperCase()}</span><span>score ${r.score} · q${r.quality.toFixed(2)} · c${r.consistency.toFixed(2)}</span></div>`).join('');
  return `${rows}<button class="lang-select" id="clear-history" style="margin-top:8px">Clear history</button>`;
}

function renderModal(): string {
  if (!ui.modal) return '';
  if (ui.modal.kind === 'encounter') {
    const enc = currentEncounter();
    if (!enc) return '';
    const sourceKey = `encounter.${enc.source}`;
    const choices = enc.choices.map((ch, i) => {
      const goldTxt = ch.gold < 0 ? `+${-ch.gold}g` : ch.gold > 0 ? `-${ch.gold}g` : '0g';
      return `<button class="choice" data-choice="${ch.strategy}"><span><span class="key">${i + 1}</span>${t(lang(), `strategy.${ch.strategy}`)}</span><span class="meta">${goldTxt} · q${ch.quality.toFixed(2)}</span></button>`;
    }).join('');
    return `<div class="modal-backdrop"><div class="modal"><h2>${t(lang(), sourceKey)}</h2><div class="text">“${enc.text}”</div><div class="hint">${t(lang(), 'puzzle.register')}</div><div class="choices">${choices}</div></div></div>`;
  }
  if (ui.modal.kind === 'puzzle') {
    const pz = currentPuzzle();
    if (!pz) return '';
    const strategies: TranslationStrategy[] = ['literal', 'idiomatic', 'poetic', 'machine'];
    const choices = strategies.map((s, i) => `<button class="choice" data-choice="${s}"><span><span class="key">${i + 1}</span>${t(lang(), `strategy.${s}`)}</span></button>`).join('');
    return `<div class="modal-backdrop"><div class="modal"><h2>${t(lang(), 'puzzle.register')}</h2><div class="text">“${pz.inscription}”</div><div class="hint">${pz.hint}</div><div class="choices">${choices}</div></div></div>`;
  }
  if (ui.modal.kind === 'shop') {
    const items = SHOP_ITEMS.map((item) => {
      const elig = shopEligibility(ui.game, item.id);
      const cls = elig.eligible ? 'choice' : 'choice disabled';
      const reason = !elig.affordable ? 'not enough gold' : !elig.qualityOk ? 'quality too low' : !elig.consistencyOk ? 'consistency too low' : '';
      return `<button class="${cls}" data-shop="${item.id}" ${elig.eligible ? '' : 'disabled'}><span>${item.name}</span><span class="meta">${item.cost}g ${reason ? '· ' + reason : ''}</span></button>`;
    }).join('');
    return `<div class="modal-backdrop"><div class="modal"><h2>${t(lang(), 'shop.greeting')}</h2><div class="choices">${items}</div><div style="margin-top:12px;text-align:right"><button class="lang-select" data-close>${t(lang(), 'shop.buy')} / Close</button></div></div></div>`;
  }
  return '';
}

function handleChoice(strategy: string) {
  if (!ui.modal) return;
  if (ui.modal.kind === 'encounter') {
    const res = applyTranslation(ui.game, ui.modal.id, strategy as TranslationStrategy);
    ui.game = res.state;
    pushLog(`Translated (${strategy}): ${res.choice.gold < 0 ? '+' + -res.choice.gold + 'g' : res.choice.gold > 0 ? '-' + res.choice.gold + 'g' : '0g'}`);
    ui.modal = null;
  } else if (ui.modal.kind === 'puzzle') {
    const res = verifyPuzzle(ui.game, ui.modal.id, strategy as TranslationStrategy);
    ui.game = res.state;
    ui.solvedPuzzles.add(res.puzzle.id);
    pushLog(res.success ? `Puzzle solved: ${res.puzzle.id}` : `Puzzle failed: ${res.puzzle.id}`);
    ui.modal = null;
  }
  render();
}

function handleShopBuy(itemId: string) {
  const res = buyItem(ui.game, itemId);
  ui.game = res.state;
  pushLog(res.purchased ? `Bought ${res.item.name}` : `Cannot buy ${res.item.name}: ${res.reason}`);
  render();
}

function handleMove(dir: Direction) {
  if (ui.modal || ui.game.over) return;
  const before = ui.game;
  let next = move(before, dir);
  const tile = tileAt(next.floor, next.player.x, next.player.y);
  const floorChanged = next.floor.index !== before.floor.index;

  if (floorChanged) {
    const bonus = floorClearBonus(next);
    next = bonus.state;
    pushLog(`Floor ${before.floor.index} cleared! +${bonus.gold}g${bonus.relic ? ' + relic' : ''}`);
    ui.game = next;
    maybeOpenFloorEncounter();
    render();
    return;
  }

  ui.game = next;

  if (tile === TILE_SHRINE && !ui.solvedPuzzles.has('shrine')) {
    // open first unsolved puzzle for this floor
    const list = puzzlesForFloor(next.floor.index);
    const pz = list.find((p) => !ui.solvedPuzzles.has(p.id));
    if (pz) {
      ui.modal = { kind: 'puzzle', id: pz.id };
      render();
      return;
    }
  }
  if (tile === TILE_SHOP && !ui.shopVisited.has(next.floor.index)) {
    ui.shopVisited.add(next.floor.index);
    ui.modal = { kind: 'shop' };
    render();
    return;
  }
  render();
}

document.addEventListener('keydown', (e) => {
  const k = e.key;
  if (ui.modal) {
    if (k === 'Escape' && ui.modal.kind === 'shop') { ui.modal = null; render(); return; }
    if (ui.modal.kind === 'shop') return;
    const idx = ['1', '2', '3', '4'].indexOf(k);
    if (idx >= 0) {
      const strategies: TranslationStrategy[] = ['literal', 'idiomatic', 'poetic', 'machine'];
      const enc = currentEncounter();
      const list = enc ? enc.choices.map((c) => c.strategy) : strategies;
      if (idx < list.length) handleChoice(list[idx]);
    }
    return;
  }
  const map: Record<string, Direction> = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
  };
  if (map[k]) {
    e.preventDefault();
    handleMove(map[k]);
  }
});

maybeOpenFloorEncounter();
render();
