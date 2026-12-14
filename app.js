const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = depth => Math.round(depth).toLocaleString('en-US') + ' m';
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const plus = '<span class="plus">' + icon('plus') + '</span>';
const path = stop => 'assets/' + stop.id + '.webp';
const zoneIndex = stop => stop === zones[0] ? 0 : stops.indexOf(stop);
const end = stops.length - 1;
const dive = $('#dive');
const drawer = $('#drawer');
const panel = $('#panel');
let position = 0, current = 0, currentZone = zones[0];

function chapter(stop, index) {
  const scene = document.createElement('section');
  const centered = stop.group === 'Zones' || stop.id === 'deep';
  scene.className = 'scene ' + stop.id + (centered ? ' center' : '');
  scene.dataset.id = stop.id;
  scene.inert = true;
  $('#scenes').append(scene);
  let land;
  if (stop.backdrop || stop.id === 'abyssal') {
    land = document.createElement('div');
    land.className = 'land ' + stop.id;
    land.style.backgroundImage = 'url(' + (stop.id === 'abyssal' ? 'assets/deep.webp' : path(stop)) + ')';
    $('#landscapes').append(land);
  }
  if (index === 0) {
    scene.innerHTML = `
      <div class="headline">
        <div class="eyebrow">An ocean descent</div>
        <h1>Into <em>the</em> Deep</h1>
      </div>
      <div class="whale-art">
        <img src="assets/whale.webp" alt="A humpback whale swimming in the sunlit ocean">
        <button class="callout" aria-haspopup="dialog">
          <span class="leader"><span class="pin"></span></span>Humpback whale ${plus}
        </button>
      </div>`;
  } else {
    scene.innerHTML = `
      ${centered || land ? '' : '<img class="specimen" src="' + path(stop) + '" alt="' + stop.term + '">'}
      <div class="copy">
        <div class="eyebrow">${stop.label}</div>
        <h2>${stop.title}</h2>
        <p>${stop.intro}</p>
        <button class="read" aria-haspopup="dialog">${plus} Field notes</button>
        ${['red','angler'].includes(stop.id) ? '<button class="lamp" aria-pressed="true">Light on</button>' : ''}
        ${stop.id === 'light' ? '<button class="lamp signal">See flash</button>' : ''}
      </div>`;
  }
  scene.querySelector('button').onclick = () => details(stop);
  if (stop.group === 'Marine life') {
    const art = scene.querySelector('img');
    const inspect = document.createElement('button');
    inspect.className = index === 0 ? 'whale-inspect' : 'specimen';
    inspect.setAttribute('aria-label', 'Inspect ' + commonName(stop));
    inspect.setAttribute('aria-haspopup','dialog');
    art.className = '';
    art.replaceWith(inspect);
    inspect.append(art);
    // Match the SVG view boxes to the illustrations so the luminous parts
    // follow the animals as the browser fits them into different viewports.
    if (stop.id === 'light') inspect.insertAdjacentHTML('beforeend', `
      <svg class="livingLight" aria-hidden="true" viewBox="0 0 1535 1024">
        <ellipse cx="450" cy="263" rx="321" ry="205" transform="rotate(14 450 263)" pathLength="100"/>
      </svg>`);
    if (stop.id === 'angler') inspect.insertAdjacentHTML('beforeend', `
      <svg class="livingLight" aria-hidden="true" viewBox="0 0 1250 851">
        <circle cx="68" cy="191" r="13"/>
      </svg>`);
    if (index) inspect.insertAdjacentHTML('beforeend', '<span class="inspect-label">' + icon('lens') + 'Inspect</span>');
    inspect.onclick = () => inspectAnimal(stop);
  }
  return { scene, land };
}

const inspectAnimal = initExplorer();
const views = stops.map(chapter);
for (const lamp of document.querySelectorAll('.lamp[aria-pressed]')) {
  lamp.onclick = () => {
    const off = lamp.closest('.scene').classList.toggle('dark');
    lamp.textContent = off ? 'Light off' : 'Light on';
    lamp.setAttribute('aria-pressed', !off);
  };
}
$('.signal').onclick = () => {
  const ring = $('.livingLight ellipse');
  for (const animation of ring.getAnimations()) animation.cancel();
  const sweep = reduced.matches ? '100 0' : '27 73';
  ring.animate([
    {opacity:0, strokeDasharray:sweep, strokeDashoffset:25},
    {opacity:1, offset:.12},
    {opacity:1, offset:.8},
    {opacity:0, strokeDasharray:sweep, strokeDashoffset:-80},
  ], {duration:1800});
};

const ocean = createOcean($('#ocean'), reduced);
function resize() {
  const old = position;
  document.body.style.height = (innerHeight + end * Math.max(570, innerHeight * .96)) + 'px';
  window.scrollTo(0, Math.round(old * travel()));
  ocean?.resize();
  render();
}
const travel = () => (document.body.offsetHeight - innerHeight) / end;
const clamp = x => Math.min(1, Math.max(0, x));
function render() {
  position = clamp(scrollY / (end * travel())) * end;
  const i = Math.floor(position);
  const start = stops[i].depth, finish = stops[Math.min(i + 1, end)].depth;
  // Short stationary windows let readers land on an exact recorded depth.
  const t = clamp((position - i - (i ? .16 : 0)) / (i ? .68 : .84));
  const depth = Math.round(start + (finish - start) * t);
  // Don't announce a new zone (or the seafloor) until the gauge reaches it.
  const boundary = stops[i + 1]?.group === 'Zones' || i + 1 === end;
  current = i + (boundary ? Number(depth >= finish) : Math.round(position - i));
  currentZone = zones.findLast(z => z.depth <= depth);
  $('#depth').textContent = depth.toLocaleString('en-US');
  $('#zone').textContent = currentZone.title;
  $('#ticks').style.setProperty('--offset', -(position * 120 % 60) + 'px');
  dive.classList.toggle('under', current > 0);
  $('#next span').textContent = current === end ? 'Back to surface' : current ? 'Dive deeper' : 'Scroll to dive';
  $('#next').classList.toggle('up', current === end);
  const surface = clamp(1 - Math.sqrt(depth / 120));
  $('#water').style.opacity = surface;
  $('#water').style.transform = 'translateY(' + (-53 * (1 - surface)) + '%)';
  $('#twilight').style.opacity = clamp(1 - surface) * (.9 * Math.exp(-Math.max(0, depth - 90) / 260) + .07);
  views.forEach(({scene, land}, j) => {
    const active = current === j;
    if (scene.inert === active) {
      scene.inert = !active;
      scene.classList.toggle('current', active);
      land?.classList.toggle('current', active);
    }
    // Keep the nearest stop fully legible even if scrolling pauses halfway.
    const delta = Math.min(1, Math.max(-1, j - position));
    const offset = Math.sign(delta) * Math.max(0, Math.abs(delta) - .13);
    scene.style.transform = reduced.matches ? '' : 'translateY(' + offset * 20 + '%)';
  });
  ocean?.descend(position, depth);
  soundDepth(depth);
}

let going = 0;
function cancelJump() { cancelAnimationFrame(going); going = 0; }
function jump(index) {
  if (drawer.open) drawer.close();
  cancelJump();
  const from = scrollY;
  const distance = Math.round(Math.min(end, Math.max(0, index)) * travel()) - from;
  const start = performance.now();
  // Long-distance jumps skip intervening chapters to avoid rapid flashes.
  if (reduced.matches || Math.abs(distance) > travel() * 2.5) {
    window.scrollTo(0, from + distance);
    return;
  }
  function step(now) {
    const part = clamp((now - start) / 880);
    window.scrollTo(0, from + distance * part * part * (3 - 2 * part));
    if (part < 1) going = requestAnimationFrame(step);
    else going = 0;
  }
  going = requestAnimationFrame(step);
}
for (const event of ['wheel', 'touchstart', 'pointerdown']) {
  addEventListener(event, cancelJump, { passive: true });
}
addEventListener('scroll', render, {passive:true});
addEventListener('resize', resize);
addEventListener('keydown', e => {
  if (drawer.open || $('#explorer').open || e.ctrlKey || e.altKey || e.metaKey) return;
  const direction = { ArrowDown: 1, ArrowUp: -1, PageDown: 1, PageUp: -1 }[e.key];
  if (direction) {
    e.preventDefault();
    if (!e.repeat) jump(current + direction);
  } else cancelJump();
});
$('#brand').onclick = () => jump(0);
$('#next').onclick = () => jump(current === end ? 0 : current + 1);
$('#zone').onclick = () => details(currentZone);
$('#guide').onclick = () => guide('Marine life');
$('#menu').onclick = menu;
$('#dismiss').onclick = () => drawer.close();
drawer.onclick = event => {
  if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close();
};
function show(html, group) {
  cancelJump();
  $('#back').hidden = !group;
  $('#back').onclick = () => guide(group);
  panel.innerHTML = html;
  if (!drawer.open) drawer.showModal();
  drawer.scrollTop = 0;
  $('#dismiss').focus({preventScroll:true});
}
function menu() {
  show(`
    <div class="eyebrow">Ocean Atlas</div>
    <h2 id="drawerTitle">Dive menu</h2>
    <p class="note">Jump to a stop or use the ↑ and ↓ keys. Tap a creature to inspect it, or tap open water to stir the glowing plankton.</p>
    ${stops.map((s,i) => `
      <button data-jump="${i}" class="navrow ${s.group === 'Zones' || !i || i === end ? 'major' : ''} ${i === current ? 'current' : ''}" ${i === current ? 'aria-current="location"' : ''}>
        ${i ? s.title : 'Sunlight Zone'}<small>${fmt(s.depth)}</small>
      </button>`).join('')}`);
}
function guide(group) {
  show(`
    <div class="eyebrow">Ocean Atlas</div>
    <h2 id="drawerTitle">Field guide</h2>
    <p class="note">This dive combines sites around the world. Species appear at example depths, and scroll distances vary so you can pause at each stop. The AI-generated illustrations show subjects under light and are not to scale.</p>
    <div class="tabs">${['Marine life', 'Milestones', 'Zones'].map(g => `<button data-group="${g}" aria-pressed="${g === group}">${g}</button>`).join('')}</div>
    ${entries.filter(s => s.group === group).map(s => `
      <button class="item" data-detail="${s.id}">
        ${group === 'Zones' ? '' : '<img src="' + path(s) + '" alt="">'}
        <span>${s.title}<small>${s.range || s.term}</small></span>${icon('arrow')}
      </button>`).join('')}
    <p class="note">Select an entry to read its notes and sources.</p>`);
}
function details(stop) {
  const sources = references[stop.cite || stop.id];
  const depth = stop.range || fmt(stop.depth);
  show(`
    ${stop.group === 'Zones' ? '' : `<img class="hero ${stop.backdrop ? 'landscape' : ''}" src="${path(stop)}" alt="${stop.title}">`}
    <div class="eyebrow">${stop.group} &nbsp; / &nbsp; ${depth}</div>
    <h2 id="drawerTitle">${stop.title}</h2>
    <div class="term">${stop.term}</div>
    <p class="description">${stop.intro}</p>
    <p class="description">${stop.more}</p>
    <button class="jump" data-jump="${zoneIndex(stop)}">${icon('down')} ${stop.depth ? 'Go to ' + fmt(stop.depth) : 'Return to surface'}</button>
    ${stop.group === 'Marine life' ? '<button class="inspectNote" data-explore="' + stop.id + '">' + icon('lens') + 'Inspect</button>' : ''}
    <h3>Sources</h3>
    ${sources.map(([name,url]) => `<a class="source" href="${url}" target="_blank" rel="noopener noreferrer">${name}${icon('arrow')}</a>`).join('')}
    <p class="note">This journey combines different oceans. Animal depths are illustrative. Images are AI-generated reconstructions.</p>`, stop.group);
}
panel.onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.explore) inspectAnimal(stops.find(s => s.id === data.explore));
  if (data.group) guide(data.group);
  if (data.detail) details(entries.find(s => s.id === data.detail));
  if (data.jump != null) jump(+data.jump);
};

const expand = $('#expandBtn');
expand.hidden = !document.fullscreenEnabled;
expand.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { expand.hidden = true; }
};
document.addEventListener('fullscreenchange', () => {
  const full = !!document.fullscreenElement;
  expand.setAttribute('aria-label', full ? 'Exit fullscreen' : 'Enter fullscreen');
  expand.innerHTML = icon(full ? 'shrink' : 'expand');
});

// A filtered, slowly breathing noise bed, synthesized locally after opt-in.
let audio, filter;
function soundDepth(depth) {
  if (filter) filter.frequency.setTargetAtTime(145 + 580 * Math.exp(-depth / 500), audio.currentTime, .4);
}
function startSound() {
  audio = new AudioContext();
  const buffer = audio.createBuffer(2, audio.sampleRate * 10, audio.sampleRate);
  for (let c = 0; c < 2; c++) {
    const samples = buffer.getChannelData(c);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const sea = audio.createBufferSource();
  sea.buffer = buffer;
  sea.loop = true;
  filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = .6;
  const volume = audio.createGain();
  volume.gain.value = .25;
  const tide = audio.createOscillator();
  tide.frequency.value = .11;
  const swell = audio.createGain();
  swell.gain.value = .11;
  tide.connect(swell).connect(volume.gain);
  sea.connect(filter).connect(volume).connect(audio.destination);
  soundDepth(stops[current].depth);
  sea.start();
  tide.start();
}
$('#sound').hidden = !window.AudioContext;
$('#sound').onclick = async () => {
  const enable = $('#sound').getAttribute('aria-pressed') === 'false';
  if (!audio) startSound();
  if (enable) await audio.resume();
  else await audio.suspend();
  $('#sound').setAttribute('aria-pressed', enable);
  $('#soundLabel').textContent = enable ? 'Sound on' : 'Sound off';
};
resize();
