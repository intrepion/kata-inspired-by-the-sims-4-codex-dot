import test from 'node:test';
import assert from 'node:assert/strict';
import { mount } from './dom.mjs';

test('resident and furniture labels expose scoped actions, and camera controls restore the home view', async () => {
  const d = mount({ speed: [0, 1, 2, 3] });
  await import('../../../src/main.ts');
  d.lists['[data-speed]'][0].onclick();
  const world = d.id('world');
  const canvas = world.children[0];
  let time = performance.now();
  const draw = () => {
    d.frames.shift()(time += 100);
    return canvas.camera;
  };
  const home = draw();
  d.id('left').onclick();
  assert.notDeepEqual(draw().position, home.position);
  d.id('right').onclick();
  assert.deepEqual(draw().position, home.position);
  d.id('zoomIn').onclick();
  assert.ok(draw().width < home.width);
  d.id('zoomOut').onclick();
  assert.equal(draw().width, home.width);
  assert.equal(world.emit('wheel', { deltaY: -100 }).defaultPrevented, true);
  assert.ok(draw().width < home.width);
  for (const key of ['ArrowLeft', 'ArrowUp']) {
    assert.equal(d.events.emit('keydown', { key }).defaultPrevented, true);
  }
  assert.deepEqual(draw().target, [-0.5, 0, -0.5]);
  for (const key of ['ArrowRight', 'ArrowDown']) {
    d.events.emit('keydown', { key });
  }
  assert.deepEqual(draw().target, [0, 0, 0]);
  d.events.emit('keydown', { key: 'Q' });
  assert.notDeepEqual(draw().position, home.position);
  d.events.emit('keydown', { key: 'E' });
  assert.deepEqual(draw().position, home.position);
  d.id('homeCamera').onclick();
  assert.deepEqual(draw(), home);

  const { createGame } = await import('../../../src/sim.ts');
  const [first, second] = createGame().people.map(p => p.name);
  const menu = d.id('context');
  const label = name => {
    const button = d.id('labels').children.find(b => b.textContent === name);
    assert.ok(button, 'Missing household label: ' + name);
    let stopped = false;
    button.onclick({ clientX: 120, clientY: 140, stopPropagation() { stopped = true; } });
    assert.equal(stopped, true);
  };
  const readSave = () => {
    d.id('save').onclick();
    return JSON.parse(d.saved.get('hearth-hollow-v1'));
  };
  label(first);
  assert.match(d.id('toast').textContent, /is selected/);
  label(second);
  assert.equal(menu.children[1].textContent, 'Select ' + second);
  menu.children[1].onclick();
  assert.equal(readSave().selected, 1);
  label(first);
  assert.equal(menu.children[2].textContent, 'Friendly conversation');
  menu.children[2].onclick();
  assert.equal(menu.hidden, true);
  assert.match(d.id('queue').innerHTML, /Friendly conversation/);

  d.id('buy').onclick();
  label('Mint refrigerator');
  assert.equal(menu.hidden, true);
  d.events.emit('keydown', { key: '0' });
  assert.equal(d.id('mode').textContent, 'LIVE MODE');
  assert.equal(readSave().speed, 0);
  label('Mint refrigerator');
  assert.match(menu.children[1].textContent, /Make a meal.*8 credits/);
  menu.children[1].onclick();
  assert.match(d.id('toast').textContent, /added to .* queue/);
  assert.deepEqual(readSave().people[1].queue.map(a => [a.kind, a.target]), [
    ['social', 0],
    ['object', 'fridge'],
  ]);
});
