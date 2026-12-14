// The backdrop and field illustrations remain usable when WebGL is unavailable.
function createOcean(canvas, reduced) {
  if (!window.THREE) return;
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 90);
  const scene = new THREE.Scene();
  const time = {value:0}, travel = {value:0}, ratio = {value:1};
  const cursor = new THREE.Vector2();
  const meters = {value:0}, pointer = {value:new THREE.Vector2(5,5)};
  const aspect = {value:1};
  const touch = {value:new THREE.Vector2()}, touchedAt = {value:-10};
  // Sample a fan of light directions from the surface. Their relative
  // intensity varies as a pair of wave trains move across the sun.
  const rays = new THREE.BufferGeometry();
  rays.setAttribute('position', new THREE.Float32BufferAttribute([
    -1,-1,0, 1,-1,0, 1,1,0, -1,-1,0, 1,1,0, -1,1,0,
  ], 3));
  const shafts = new THREE.Mesh(rays, new THREE.ShaderMaterial({
    uniforms: { time, meters, aspect },
    transparent:true, blending:THREE.AdditiveBlending, depthWrite:false,
    vertexShader:`
      varying vec2 uvScreen;
      void main(){
        uvScreen = position.xy * .5 + .5;
        gl_Position = vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 uvScreen;
      uniform float time, meters, aspect;
      void main(){
        vec2 ray = vec2((uvScreen.x - .416) * aspect, 1.12 - uvScreen.y);
        float a = ray.x / ray.y;
        float wave = sin(a*28. + time*.46) * .3 + sin(a*14. - time*.28) * .4;
        float ripple = .5 + .5 * cos(69.*a + time*.55 + wave*2.);
        float energy = (.42 + wave*.4 + .37 * ripple*ripple) * exp(-abs(a) * 1.3);
        energy *= smoothstep(0., .73, uvScreen.y) * exp(-meters / 30.);
        gl_FragColor = vec4(.26, .77, 1., .17 * energy);
      }`
  }));
  shafts.frustumCulled = false;
  scene.add(shafts);

  // Point sprites wrap in world space as the camera travels down the water column.
  const snow = new THREE.BufferGeometry();
  const motes = [];
  for (let i = 0; i < 5400; i++) {
    motes.push((Math.random() - .5) * 60, Math.random() * 34, -2 - Math.random() * 36);
  }
  snow.setAttribute('position', new THREE.Float32BufferAttribute(motes, 3));
  const snowMaterial = new THREE.ShaderMaterial({
    uniforms: {time, travel, ratio, meters}, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false,
    vertexShader:`
      uniform float time, travel, ratio, meters;
      varying float brightness;
      varying float glow;
      void main() {
        vec3 p = position;
        float r = fract(sin(p.z * 21.19) * 2545.37);
        p.x += sin(time * .19 + p.y) * .32;
        p.y = mod(p.y + travel * 4.0 - time * (.06 + r * .085), 34.) - 17.;
        vec4 eye = modelViewMatrix * vec4(p, 1.);
        glow = smoothstep(360.,800.,meters) * (1.-smoothstep(1000.,1400.,meters)) * step(.89, r);
        brightness = (.22 + .32 * r + .12 * sin(time + p.z)) * (1.-smoothstep(8.,36.,-eye.z));
        gl_Position = projectionMatrix * eye;
        gl_PointSize = ratio * (clamp((25. + r * 32.)/-eye.z, 1., 10.) + glow * 11.);
      }`,
    fragmentShader:`
      varying float brightness, glow;
      void main(){
        float dist = length(gl_PointCoord - .5) * 2.;
        float alpha = 1. - smoothstep(0., 1., dist);
        gl_FragColor = vec4(mix(vec3(.54,.83,.98),vec3(.02,.75,1.),glow),
                            brightness * alpha * alpha + glow * alpha * .22);
      }`
  });
  const particles = new THREE.Points(snow, snowMaterial);
  particles.frustumCulled = false;
  scene.add(particles);

  // A tap disturbs a patch of plankton. Project the ring in screen space
  // so its center stays on the finger at every aspect ratio.
  const sparks = new THREE.BufferGeometry();
  const seeds = [];
  for (let i = 0; i < 120; i++) seeds.push(Math.random()*6.283, Math.random(), Math.random());
  sparks.setAttribute('position',new THREE.Float32BufferAttribute(seeds,3));
  const flash = new THREE.Points(sparks, new THREE.ShaderMaterial({
    uniforms:{time,touch,touchedAt,aspect,ratio},
    blending:THREE.AdditiveBlending, transparent:true, depthWrite:false,
    vertexShader:`
      uniform vec2 touch;
      uniform float touchedAt, time, aspect, ratio;
      varying float brightness;
      void main(){
        float age = max(time - touchedAt,0.);
        float phase = position.x + age * .42;
        float radius = (.06 + position.y*.25) * (1. - exp(-age*4.));
        vec2 delta = vec2(cos(phase)/aspect, sin(phase))*radius;
        delta.y += age * age * .043;
        gl_Position = vec4(touch + delta,0.,1.);
        gl_PointSize = ratio * (4. + position.z*14.);
        brightness = (1. - smoothstep(.12,1.9,age)) * (.68 + .32*sin(7.*age+position.z*17.));
      }`,
    fragmentShader:`
      varying float brightness;
      void main(){
        float falloff = 1.-smoothstep(0.,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(.16,.89,1.,brightness * falloff * falloff);
      }`
  }));
  flash.frustumCulled = false;
  scene.add(flash);

  // A tapered spindle with a forked tail and dorsal/ventral fins. Instance
  // attributes control the arc, speed and synchronized turns of each shoal.
  const shoal = new THREE.InstancedBufferGeometry();
  const vertices = [];
  const profile = [[-.55,.006],[-.4,.04],[-.17,.107],[.1,.14],[.32,.102],[.53,.01]];
  function ring(i, j) {
    const [x, radius] = profile[i];
    const a = j * Math.PI / 4;
    return [x, radius * Math.cos(a), radius * .6 * Math.sin(a)];
  }
  for (let i=0;i<profile.length-1;i++) {
    for (let j=0;j<8;j++) {
      vertices.push(...ring(i,j),...ring(i+1,j),...ring(i,j+1),
                    ...ring(i+1,j),...ring(i+1,j+1),...ring(i,j+1));
    }
  }
  for (const side of [1,-1]) {
    vertices.push(-.43,0,0,-.75,.22*side,0,-.63,0,0,
                  .14,side*.09,0,-.2,.21*side,0,-.13,.07*side,0);
  }
  shoal.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  const fish = [];
  for (let i=0; i<210; i++) {
    const spread = () => Math.random()+Math.random()+Math.random()-1.5;
    fish.push(spread(),spread(),spread(),i%2 ? 1 : -1);
  }
  shoal.setAttribute('school',new THREE.InstancedBufferAttribute(new Float32Array(fish),4));
  const fishMaterial = new THREE.ShaderMaterial({
    uniforms:{time,meters,pointer,aspect},transparent:true,side:THREE.DoubleSide,depthWrite:false,
    vertexShader:`
      attribute vec4 school;
      uniform float time, meters, aspect;
      uniform vec2 pointer;
      varying float fog;
      varying float sheen;
      void main(){
        float travel = sqrt(meters / 35.);
        float side = school.w;
        float phase = school.z*7. + school.x*4.;
        float distanceZ = 16. + school.z * 5.;
        float bank = sin(.24*time + school.x + side * 1.5);
        vec3 p = position;
        p.z += sin(5. * time + phase + p.x*4.) * (.55-p.x) * .125;
        p.y += p.x * (.22 * bank + .15 * school.y);
        p.x *= -side;
        p *= (.24 + school.x * .06) * min(1., 1.65 / projectionMatrix[0][0]);
        vec3 center = vec3(
          (side * (.92 + bank * .13 - .32 * travel) + school.x * .31) * distanceZ / projectionMatrix[0][0],
          (side * -.28 - .12 + school.y * .19 + school.x * .12 + .07 * bank) * distanceZ / projectionMatrix[1][1],
          -distanceZ);
        center.y += 2.1 * sin(travel * 2.4) + .3 * sin(.9*time + phase);
        // Each fish veers away from the pointer, keeping the shoal intact.
        vec2 screen = center.xy * vec2(projectionMatrix[0][0], projectionMatrix[1][1]) / distanceZ;
        vec2 away = (screen - pointer) * vec2(aspect, 1.);
        float flee = 1. - smoothstep(0., .5, length(away));
        center.xy += away / max(length(away), .03) * flee * 2.4;
        p.y += flee * p.x * sin(phase);
        fog = clamp((21.-distanceZ)/19.,.09,.5) * (1.-smoothstep(2.3,3.4,travel));
        sheen = smoothstep(.025,.13,position.y) * (.7 + .3 * cos(time*1.3 + phase));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(center+p,1.);
      }`,
    fragmentShader:`
      varying float fog,sheen;
      void main(){
        gl_FragColor = vec4(mix(vec3(.003,.06,.13), vec3(.56,.9,1.),sheen),fog);
      }`
  });
  const school = new THREE.Mesh(shoal,fishMaterial);
  school.frustumCulled = false;
  scene.add(school);
  let last = 0, frameId;
  function frame(now) {
    if (now-last >= 1000/36 || reduced.matches) {
      time.value = reduced.matches ? 0 : now / 1000;
      camera.position.x += (cursor.x * .55 - camera.position.x) * .045;
      camera.position.y += (cursor.y * .3 - camera.position.y) * .045;
      school.visible = meters.value < 405;
      shafts.visible = meters.value < 160;
      flash.visible = !reduced.matches && time.value - touchedAt.value < 2;
      renderer.render(scene,camera);
      last = now;
    }
    if (!reduced.matches) frameId = requestAnimationFrame(frame);
  }
  function start() {
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(frame);
  }
  const surface = document.getElementById('dive');
  function point(e) {
    if (reduced.matches) return;
    pointer.value.set(2*e.clientX/innerWidth-1, 1-2*e.clientY/innerHeight);
    cursor.copy(pointer.value).multiplyScalar(.5);
  }
  surface.addEventListener('pointermove', point);
  surface.addEventListener('pointerdown', point);
  surface.addEventListener('pointerleave', () => {
    pointer.value.set(5,5);
    cursor.set(0,0);
  });
  surface.addEventListener('click', e => {
    if (reduced.matches || e.target.closest('button')) return;
    touch.value.set(2*e.clientX/innerWidth-1, 1-2*e.clientY/innerHeight);
    touchedAt.value = performance.now()/1000;
  });
  reduced.addEventListener('change', start);
  start();
  return {
    resize() {
      ratio.value = Math.min(1.6, devicePixelRatio);
      renderer.setPixelRatio(ratio.value);
      renderer.setSize(innerWidth, innerHeight, false);
      camera.aspect = innerWidth/innerHeight;
      camera.updateProjectionMatrix();
      aspect.value = camera.aspect;
    },
    descend(value,depth) {
      meters.value = depth;
      travel.value = value;
      if (reduced.matches) start();
    }
  };
}
