(() => {
  const game = document.getElementById('storage-game');
  if (!game) return;
  const board = document.getElementById('game-board');
  const progress = document.getElementById('game-progress');
  const steps = document.getElementById('game-steps');
  const best = document.getElementById('game-best');
  const message = document.getElementById('game-message');
  const selector = document.getElementById('game-level');
  const undoButton = document.getElementById('game-undo');
  const levels = [
    { name: '入门', walls: [], goals: ['2,1', '3,1', '4,1'], boxes: ['2,3', '3,3', '4,3'], player: [3,5], excellent: 14, good: 20 },
    { name: '进阶', walls: ['2,2', '4,2'], goals: ['1,1', '3,1', '5,1'], boxes: ['1,4', '3,3', '5,4'], player: [3,5], excellent: 19, good: 27 },
    { name: '挑战', walls: ['3,2'], goals: ['1,1', '3,1', '5,1'], boxes: ['1,3', '3,3', '5,3'], player: [3,5], excellent: 21, good: 29 }
  ];
  const directions = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] };
  const keys = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', w:'up', s:'down', a:'left', d:'right' };
  const storageKey = 'deepming-robot-storage-best-v2-final';
  let records = {};
  try { const saved = JSON.parse(localStorage.getItem(storageKey) || '{}'); if (saved && typeof saved === 'object') records = saved; } catch { /* 存储不可用时仍可正常游戏。 */ }
  let current = 0, state;
  const key = (x,y) => `${x},${y}`;
  const blocked = (x,y) => x <= 0 || x >= 6 || y <= 0 || y >= 6 || levels[current].walls.includes(key(x,y));
  const savedBest = () => Number.isInteger(records[current]) && records[current] > 0 ? records[current] : null;

  function reset() {
    const level = levels[current];
    state = { player: [...level.player], boxes: new Set(level.boxes), steps: 0, won: false, history: [] };
    render();
  }
  function move(direction) {
    if (state.won || !directions[direction]) return;
    const [dx,dy] = directions[direction], [x,y] = state.player;
    const nx = x+dx, ny = y+dy, next = key(nx,ny);
    if (blocked(nx,ny)) return;
    if (state.boxes.has(next)) {
      const bx=nx+dx, by=ny+dy;
      if (blocked(bx,by) || state.boxes.has(key(bx,by))) return;
    }
    // 仅记录有效操作，撤销同时恢复机器人、物品和步数。
    state.history.push({ player: [...state.player], boxes: new Set(state.boxes), steps: state.steps });
    if (state.boxes.has(next)) { state.boxes.delete(next); state.boxes.add(key(nx+dx,ny+dy)); }
    state.player = [nx,ny]; state.steps += 1;
    state.won = levels[current].goals.every(goal => state.boxes.has(goal));
    if (state.won && (savedBest() === null || state.steps < savedBest())) {
      records[current] = state.steps;
      try { localStorage.setItem(storageKey, JSON.stringify(records)); } catch { /* 本次会话内保留记录。 */ }
    }
    render();
  }
  function undo() {
    const previous = state.history.pop();
    if (!previous) return;
    state.player = previous.player; state.boxes = previous.boxes; state.steps = previous.steps; state.won = false;
    render();
  }
  function render() {
    const level = levels[current], goals = new Set(level.goals), fragment = document.createDocumentFragment();
    for (let y=0; y<7; y+=1) for (let x=0; x<7; x+=1) {
      const tile = document.createElement('div'), position = key(x,y);
      tile.className = 'game-tile';
      if (blocked(x,y)) tile.classList.add('wall');
      if (goals.has(position)) tile.classList.add('goal');
      if (state.boxes.has(position)) { tile.classList.add('box'); if (goals.has(position)) tile.classList.add('stored'); tile.textContent='■'; }
      if (state.player[0]===x && state.player[1]===y) { tile.classList.add('robot'); tile.textContent='🤖'; }
      fragment.append(tile);
    }
    board.replaceChildren(fragment);
    const completed = level.goals.filter(goal => state.boxes.has(goal)).length;
    progress.textContent = `${completed} / ${level.goals.length}`;
    steps.textContent = state.steps;
    best.textContent = savedBest() === null ? '—' : savedBest();
    undoButton.disabled = state.history.length === 0;
    const rating = state.steps <= level.excellent ? '优秀' : state.steps <= level.good ? '良好' : '完成';
    message.textContent = state.won ? `任务完成！评价：${rating}（${state.steps} 步）。` : '将物品推入菱形收纳区。';
  }
  game.addEventListener('keydown', event => {
    if (event.target.closest('select, button, input, textarea')) return;
    const direction = keys[event.key] || keys[event.key.toLowerCase()];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault(); move(direction);
  });
  game.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => move(button.dataset.direction)));
  document.getElementById('game-reset').addEventListener('click', reset);
  undoButton.addEventListener('click', undo);
  selector.addEventListener('change', () => { current = Number(selector.value); reset(); });
  reset();
})();
