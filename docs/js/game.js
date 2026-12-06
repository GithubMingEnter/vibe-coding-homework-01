(() => {
  const game = document.getElementById('storage-game');
  if (!game) return;

  const board = document.getElementById('game-board');
  const progress = document.getElementById('game-progress');
  const steps = document.getElementById('game-steps');
  const message = document.getElementById('game-message');
  const goals = new Set(['2,1', '3,1', '4,1']);
  const directions = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const keys = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
  let state;
  const key = (x, y) => `${x},${y}`;
  const blocked = (x, y) => x <= 0 || x >= 6 || y <= 0 || y >= 6;

  function reset() {
    state = { player: [3, 5], boxes: new Set(['2,3', '3,3', '4,3']), steps: 0, won: false };
    render();
  }

  function move(direction) {
    if (state.won || !directions[direction]) return;
    const [dx, dy] = directions[direction];
    const [x, y] = state.player;
    const nx = x + dx, ny = y + dy;
    const next = key(nx, ny);
    if (blocked(nx, ny)) return;
    if (state.boxes.has(next)) {
      const bx = nx + dx, by = ny + dy;
      const beyond = key(bx, by);
      if (blocked(bx, by) || state.boxes.has(beyond)) return;
      state.boxes.delete(next);
      state.boxes.add(beyond);
    }
    state.player = [nx, ny];
    state.steps += 1;
    state.won = [...goals].every(goal => state.boxes.has(goal));
    render();
  }

  function render() {
    const fragment = document.createDocumentFragment();
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const tile = document.createElement('div');
        const position = key(x, y);
        tile.className = 'game-tile';
        if (blocked(x, y)) tile.classList.add('wall');
        if (goals.has(position)) tile.classList.add('goal');
        if (state.boxes.has(position)) {
          tile.classList.add('box');
          if (goals.has(position)) tile.classList.add('stored');
          tile.textContent = '■';
        }
        if (state.player[0] === x && state.player[1] === y) {
          tile.classList.add('robot');
          tile.textContent = '🤖';
        }
        fragment.append(tile);
      }
    }
    board.replaceChildren(fragment);
    const completed = [...goals].filter(goal => state.boxes.has(goal)).length;
    progress.textContent = `${completed} / ${goals.size}`;
    steps.textContent = state.steps;
    message.textContent = state.won ? '任务完成！三个物品已全部收纳。' : '将物品推入菱形收纳区。';
  }

  game.addEventListener('keydown', event => {
    const direction = keys[event.key] || keys[event.key.toLowerCase()];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    move(direction);
  });
  game.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => move(button.dataset.direction)));
  document.getElementById('game-reset').addEventListener('click', reset);
  reset();
})();
