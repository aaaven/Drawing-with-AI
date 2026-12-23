const viewer = document.querySelector('dialog');
const photo = viewer.querySelector('img');
const caption = viewer.querySelector('figcaption');
const counter = viewer.querySelector('output');
const links = [...document.querySelectorAll('.enlarge')];
let current = 0;

function show(link) {
  current = links.indexOf(link);
  // Keep the reader’s settings in the enlarged view.
  const drawing = link.querySelector('svg');
  photo.src = drawing
    ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(drawing))
    : link.href;
  photo.alt = drawing?.getAttribute('aria-label') || link.querySelector('img').alt;
  caption.textContent = link.dataset.title;
  counter.value = (current + 1) + ' / ' + links.length;
}
function step(direction) {
  show(links[(current + direction + links.length) % links.length]);
}
if (typeof viewer.showModal === 'function') {
  for (const link of links) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(link);
      viewer.showModal();
    });
  }
}
viewer.querySelector('.next').addEventListener('click', () => step(1));
viewer.querySelector('.prev').addEventListener('click', () => step(-1));
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') step(1);
  if (event.key === 'ArrowLeft') step(-1);
});
viewer.addEventListener('click', event => {
  if (event.target.closest('button:not(.close), .controls, figcaption')) return;
  viewer.close();
});

function adjust(id, draw) {
  const input = document.getElementById(id);
  const row = input.closest('.adjustment');
  const output = row.querySelector('output');
  function update() {
    draw(input.valueAsNumber / 100);
    output.value = input.value + '%';
    input.setAttribute('aria-valuetext', output.value);
  }
  input.addEventListener('input', update);
  row.querySelector('button').addEventListener('click', () => {
    input.value = input.defaultValue;
    update();
  });
  update();
  row.hidden = false;
}

// Vary the displacement of each centre while preserving its angle.
const squares = [...document.querySelectorAll('#nees [data-origin]')].map(node => ({
  node,
  origin: node.dataset.origin.split(' ').map(Number),
  shift: node.dataset.shift.split(' ').map(Number),
  angle: node.dataset.turn,
}));
adjust('grid', amount => {
  for (const { node, origin, shift, angle } of squares) {
    const point = origin.map((value, axis) => (value + shift[axis] * amount).toFixed(2));
    node.setAttribute('transform', 'translate(' + point.join(' ') + ') rotate(' + angle + ')');
  }
});

// At zero, the two sequences of endpoints have equal, opposite spacing.
const lines = [...document.querySelectorAll('#nake line')];
adjust('lines', amount => {
  lines.forEach((node, index) => {
    const t = index / (lines.length - 1);
    const position = t + amount * t * (1 - t);
    node.setAttribute('y2', (375 - 330 * position).toFixed(2));
  });
});
