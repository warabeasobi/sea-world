// Each pair anchors a field observation to percentages of the uncropped artwork.
const anatomy = {
  whale: [
    [49,63, 'Pectoral fin', 'These long flippers help a humpback turn tightly around a school of fish.'],
    [79,32, 'Throat pleats', 'The folds stretch as the whale takes in a mouthful of water and prey.'],
  ],
  turtle: [
    [54,24,'Carapace','This upper shell is part of the skeleton. The ribs and backbone are fused to it.'],
    [50,63,'Front flipper','Powerful strokes of the front flippers propel the turtle. The smaller rear pair helps it steer.'],
  ],
  manta: [
    [24,77,'Cephalic fin','Curled up, these fins resemble horns. Unfurled, they guide food into the manta’s mouth.'],
    [66,69,'Pectoral fin','A steady wave travels along each broad wing, pushing water back as the ray glides forward.'],
  ],
  shark: [
    [9,54,'Mouth','A rush of water carries plankton into the shark’s enormous mouth. Filter pads retain the food.'],
    [51,41,'Spot pattern','Each whale shark has a distinct pattern of spots. Researchers use photographs to recognize individuals.'],
  ],
  barreleye: [
    [23,34,'Tubular eyes','Inside the transparent shield, these green eyes rotate from looking up to looking forward.'],
    [6,61,'Olfactory organ','The small dark spots near the mouth look like eyes, but they detect smells in the water.'],
  ],
  vampire: [
    [25,62,'Webbed arms','When threatened, a vampire squid can fold its webbed arms back over its body.'],
    [92,33,'Fin','Gentle fin strokes help this animal conserve energy in oxygen-poor water.'],
  ],
  angler: [
    [5.4,22.5,'Lure','Light-producing bacteria live in this bulb. The female uses it to attract prey.'],
    [28,56,'Teeth','Long, inward-pointing teeth make it hard for a captured fish to slip back out.'],
  ],
  gulper: [
    [18,58,'Expandable jaws','The skin under the jaws stretches into a pouch that can engulf a cloud of small prey.'],
    [64,82,'Tail tip','The thin, whip-like tail ends in a light-producing organ. Its exact purpose remains uncertain.'],
  ],
  tripod: [
    [36,59,'Pelvic fin rays','Two elongated rays keep the front of the body raised above the seabed.'],
    [87,53,'Tail ray','A long extension of the tail forms the third leg of the tripod.'],
  ],
  pig: [
    [6,74,'Feeding tentacles','Tentacles around the mouth pick up food-rich particles from the mud.'],
    [51,77,'Tube feet','Fluid pressure in these soft feet helps the sea pig walk over the sediment.'],
  ],
  ice: [
    [18,42, 'Eye', 'Light still reaches the shallows where young Antarctic toothfish hunt.'],
    [47,38, 'Blood and tissues', 'Antifreeze glycoproteins in the body fluids stop small ice crystals from growing.'],
  ],
  red: [
    [53,55, 'Scarlet stomach', 'Red tissue absorbs the blue light that could otherwise give away a meal of glowing prey.'],
    [74,32, 'Comb rows', 'Little paddles made of beating hairs scatter light into bands of color as the jelly swims.'],
  ],
  light: [
    [30,19, 'Bell', 'When disturbed, this jelly can send a wave of blue light around the rim of its bell.'],
    [58,73, 'Trailing tentacle', 'One tentacle can stretch far beyond the rest. It may help the jelly catch prey.'],
  ],
  roughy: [
    [17,39, 'Eye', 'Large eyes gather what little light is available at depth.'],
    [35,43, 'Inner ear', 'Behind the eye, the ear contains tiny mineral structures that preserve a record of growth.'],
  ],
  isopod: [
    [21,48, 'Compound eye', 'Many tiny visual units form each large eye. Antennae help the isopod navigate in the dark.'],
    [60,25, 'Armor', 'Overlapping segments of hard exoskeleton let the body bend while protecting its soft tissues.'],
  ],
  squid: [
    [39,40, 'Eye', 'A very large pupil helps the squid detect faint flashes of light in dark water.'],
    [19,54, 'Arms and tentacles', 'Eight arms and two longer feeding tentacles hold prey with the help of hooks and suckers.'],
  ],
  dumbo: [
    [26,23, 'Fin', 'The octopus flaps its paired fins to move gently through the water.'],
    [42,65, 'Web', 'A flexible skirt of skin links the arms and helps the octopus envelop small prey.'],
  ],
  snailfish: [
    [33,69, 'Pectoral fin', 'Broad, delicate fins help the snailfish maneuver above the sediment.'],
    [66,46, 'Soft body', 'This fish has no gas-filled swim bladder. Its soft tissues tolerate extreme pressure.'],
  ],
  amphipod: [
    [16,55, 'Mouthparts', 'These small scavengers can eat sunken debris and even digest the cellulose in wood.'],
    [60,24, 'Segmented body', 'Overlapping plates let this tiny crustacean curl its body as it moves.'],
  ],
};

// The three adaptation chapters use the trait as their chapter heading.
const commonName = animal => ['red','light','ice'].includes(animal.id) ? animal.term : animal.title;

function initExplorer() {
  const explorer = $('#explorer');
  const animals = stops.filter(stop => stop.group === 'Marine life');
  const model = $('#model'), portrait = $('#portrait'), magnifier = $('#magnifier');
  const markers = $('#markers'), feature = $('#feature'), strip = $('#filmstrip');
  let selected, held = null;

  $('#count').textContent = animals.length + ' creatures';
  $('#portraits').innerHTML = ['turtle','dumbo','angler'].map(id => '<img alt="" src="' + path({id}) + '">').join('');
  strip.innerHTML = animals.map((animal,i) =>
    `<button aria-label="${commonName(animal)}" data-animal="${i}" title="${commonName(animal)}"><img src="${path(animal)}" alt=""></button>`
  ).join('');

  function hint() {
    feature.innerHTML = `<p class="hint">${icon('lens')} Select a marker or hold the image to magnify.</p>`;
  }
  function select(index) {
    selected = (index + animals.length) % animals.length;
    const animal = animals[selected];
    const number = n => String(n).padStart(2, '0');
    $('#number').textContent = number(selected + 1) + ' / ' + animals.length;
    $('#speciesName').textContent = commonName(animal);
    $('#latin').textContent = (animal.title === commonName(animal) ? animal.term : animal.title) + '  ·  ' + fmt(animal.depth);
    $('#findAnimal').innerHTML = icon('down') + (animal.depth ? 'Dive to ' + fmt(animal.depth) : 'Surface');
    $('#findAnimal').classList.toggle('surface', !animal.depth);
    stopLens();
    model.style.visibility = 'hidden';
    portrait.alt = commonName(animal);
    portrait.src = path(animal);
    hint();
    markers.innerHTML = anatomy[animal.id].map(([x,y,label],i) =>
      `<button class="marker" aria-label="${label}" aria-pressed="false" data-part="${i}" style="left:${x}%;top:${y}%"><span>${i + 1}</span></button>`
    ).join('');
    strip.querySelector('[aria-current]')?.removeAttribute('aria-current');
    const active = strip.children[selected];
    active.setAttribute('aria-current','true');
    strip.scrollTo({left:active.offsetLeft - (strip.clientWidth-active.offsetWidth)/2, behavior:reduced.matches ? 'instant' : 'smooth'});
  }
  portrait.onload = () => {
    model.style.setProperty('--ratio', portrait.naturalWidth / portrait.naturalHeight);
    model.style.visibility = 'visible';
  };
  markers.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    const pressed = button.getAttribute('aria-pressed') === 'true';
    for (const marker of markers.children) marker.setAttribute('aria-pressed', 'false');
    if (pressed) return hint();
    button.setAttribute('aria-pressed', 'true');
    const [, , label, text] = anatomy[animals[selected].id][button.dataset.part];
    feature.innerHTML = `<strong>${label}</strong><p>${text}</p>`;
  };
  function lens(event) {
    if (event.pointerId !== held) return;
    const box = model.getBoundingClientRect();
    const x = clamp((event.clientX - box.left) / box.width) * box.width;
    const y = clamp((event.clientY - box.top) / box.height) * box.height;
    const zoom = 2.6;
    const mid = magnifier.clientWidth / 2;
    magnifier.style.left = x + 'px';
    magnifier.style.top = y + 'px';
    magnifier.style.backgroundSize = (box.width * zoom) + 'px auto';
    magnifier.style.backgroundPosition = (mid - x * zoom) + 'px ' + (mid - y * zoom) + 'px';
  }
  function stopLens() {
    held = null;
    model.classList.remove('magnifying');
  }
  portrait.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    held = e.pointerId;
    portrait.setPointerCapture(held);
    model.classList.add('magnifying');
    magnifier.style.backgroundImage = 'url("' + portrait.src + '")';
    lens(e);
  };
  portrait.onpointermove = lens;
  portrait.onlostpointercapture = stopLens;
  portrait.oncontextmenu = e => e.preventDefault();
  explorer.onclose = stopLens;

  function open(stop) {
    if (drawer.open) drawer.close();
    cancelJump();
    explorer.showModal();
    select(animals.indexOf(stop));
  }
  strip.onclick = event => {
    const choice = event.target.closest('[data-animal]');
    if (choice) select(+choice.dataset.animal);
  };
  $('#previousAnimal').onclick = () => select(selected - 1);
  $('#nextAnimal').onclick = () => select(selected + 1);
  $('#exitExplorer').onclick = () => explorer.close();
  $('#readAnimal').onclick = () => {
    explorer.close();
    details(animals[selected]);
  };
  $('#findAnimal').onclick = () => {
    explorer.close();
    jump(zoneIndex(animals[selected]));
  };
  explorer.onkeydown = event => {
    if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    select(selected + (event.key === 'ArrowRight' ? 1 : -1));
    if (strip.contains(document.activeElement)) strip.children[selected].focus({preventScroll:true});
  };
  $('#species').onclick = () => open(animals.find(a => a.depth >= stops[current].depth) || animals.at(-1));
  return open;
}
