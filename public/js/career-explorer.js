if (!requireAuth()) throw new Error('Not authenticated');

let scene, camera, renderer, controls;
let nodeMeshes = [], edgeLines = [], labelSprites = [];
let graphData = null;
let showLabels = true;
let raycaster, mouse;
let pathHighlightMeshes = [];

async function init() {
  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x09090b);
  scene.fog = new THREE.FogExp2(0x09090b, 0.015);

  // Camera
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 15, 40);

  // Renderer
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.getElementById('scene-container').appendChild(renderer.domElement);

  // Controls
  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxDistance = 80;
  controls.minDistance = 5;

  // Lights
  const ambient = new THREE.AmbientLight(0x52525b, 0.8);
  scene.add(ambient);
  const point1 = new THREE.PointLight(0xa78bfa, 1.2, 100);
  point1.position.set(20, 20, 20);
  scene.add(point1);
  const point2 = new THREE.PointLight(0x71717a, 0.8, 100);
  point2.position.set(-20, -10, -20);
  scene.add(point2);

  // Raycaster
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  // Load data
  try {
    graphData = await api('/careers/graph');
    buildGraph();
    populateDropdown();
  } catch (err) {
    console.error(err);
  }

  // Events
  window.addEventListener('resize', onResize);
  renderer.domElement.addEventListener('click', onNodeClick);

  animate();
}

function buildGraph() {
  const nodes = graphData.nodes;
  const edges = graphData.edges;

  // Position nodes in a 3D sphere layout
  const phi_golden = (1 + Math.sqrt(5)) / 2;
  nodes.forEach((node, i) => {
    const y = 1 - (2 * i) / (nodes.length - 1);
    const radius_factor = Math.sqrt(1 - y * y);
    const theta = 2 * Math.PI * i / phi_golden;
    const r = 20;

    node.position = {
      x: r * radius_factor * Math.cos(theta),
      y: r * y,
      z: r * radius_factor * Math.sin(theta)
    };

    // Node color based on match%
    let color;
    if (node.matchPercent >= 70) color = 0x34d399;       // green
    else if (node.matchPercent >= 40) color = 0xfbbf24;   // yellow
    else if (node.matchPercent > 0) color = 0xa78bfa;     // purple
    else color = 0x3f3f46;                                  // zinc

    const size = 0.4 + (node.matchPercent / 100) * 0.6;
    const geometry = new THREE.SphereGeometry(size, 16, 16);
    const material = new THREE.MeshPhongMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.9
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(node.position.x, node.position.y, node.position.z);
    mesh.userData = node;
    scene.add(mesh);
    nodeMeshes.push(mesh);

    // Label
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(node.title.substring(0, 24), 128, 36);
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.7 });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.position.set(node.position.x, node.position.y + size + 0.8, node.position.z);
    sprite.scale.set(5, 1.25, 1);
    scene.add(sprite);
    labelSprites.push(sprite);
  });

  // Edges
  const idToPos = {};
  nodes.forEach(n => { idToPos[n.id] = n.position; });

  edges.forEach(edge => {
    const from = idToPos[edge.source];
    const to = idToPos[edge.target];
    if (!from || !to) return;

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array([from.x, from.y, from.z, to.x, to.y, to.z]);
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.LineBasicMaterial({ color: 0x3f3f46, transparent: true, opacity: 0.12 });
    const line = new THREE.LineSegments(geometry, material);
    scene.add(line);
    edgeLines.push(line);
  });

  // Ambient particles
  const pGeom = new THREE.BufferGeometry();
  const pCount = 500;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i*3] = (Math.random() - 0.5) * 80;
    pPos[i*3+1] = (Math.random() - 0.5) * 80;
    pPos[i*3+2] = (Math.random() - 0.5) * 80;
  }
  pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0x52525b, size: 0.05, transparent: true, opacity: 0.3 });
  scene.add(new THREE.Points(pGeom, pMat));
}

function populateDropdown() {
  const select = document.getElementById('target-role');
  graphData.nodes.forEach(n => {
    const opt = document.createElement('option');
    opt.value = n.id;
    opt.textContent = n.title;
    select.appendChild(opt);
  });
}

function onNodeClick(event) {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(nodeMeshes);
  
  if (intersects.length > 0) {
    const node = intersects[0].object.userData;
    showInfoPanel(node);
  }
}

function showInfoPanel(node) {
  const panel = document.getElementById('info-panel');
  const content = document.getElementById('info-content');
  const matchColor = node.matchPercent >= 70 ? 'var(--accent-green)' : node.matchPercent >= 40 ? 'var(--accent-yellow)' : 'var(--primary)';

  content.innerHTML = `
    <h3 style="margin-bottom: 12px;">${node.title}</h3>
    <p style="font-size: 0.85rem; margin-bottom: 16px;">${node.description || ''}</p>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
      <div class="glass-card" style="padding: 12px; text-align: center;">
        <div style="font-size: 0.7rem; color: var(--muted); text-transform: uppercase;">Salary</div>
        <div style="font-weight: 700; color: var(--accent-green);">$${(node.avgSalary/1000).toFixed(0)}K</div>
      </div>
      <div class="glass-card" style="padding: 12px; text-align: center;">
        <div style="font-size: 0.7rem; color: var(--muted); text-transform: uppercase;">Growth</div>
        <div style="font-weight: 700; color: var(--accent-yellow);">${node.growthPercent}%</div>
      </div>
    </div>
    <div style="margin-bottom: 12px;">
      <span style="font-size: 0.8rem; font-weight: 600;">Match: </span>
      <span style="color: ${matchColor}; font-weight: 700;">${node.matchPercent}%</span>
    </div>
    <div style="margin-bottom: 12px;">
      <div style="font-size: 0.8rem; font-weight: 600; margin-bottom: 6px;">Required Skills:</div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px;">
        ${node.requiredSkills.map(s => {
          const matched = node.matchedSkills.map(m => m.toLowerCase()).includes(s.toLowerCase());
          return `<span class="tag ${matched ? 'tag-green' : 'tag-red'}">${matched ? '✓' : '✗'} ${s}</span>`;
        }).join('')}
      </div>
    </div>
    ${node.missingSkills.length > 0 ? `
    <div style="margin-bottom: 12px;">
      <div style="font-size: 0.8rem; font-weight: 600; margin-bottom: 6px;">Skills to Learn:</div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px;">
        ${node.missingSkills.map(s => `<span class="tag tag-yellow">${s}</span>`).join('')}
      </div>
    </div>` : ''}
  `;
  panel.style.display = 'block';
}

async function findPath() {
  const targetId = document.getElementById('target-role').value;
  if (!targetId) { showToast('Select a target role first', 'warning'); return; }

  // Clear old highlights
  pathHighlightMeshes.forEach(m => scene.remove(m));
  pathHighlightMeshes = [];

  try {
    const data = await api(`/careers/path/${targetId}`);
    if (data.path.length > 0) {
      showToast(`Path found: ${data.path.length} steps! ✅`, 'success');

      // Highlight path nodes
      const pathIds = data.path.map(p => p.id.toString());
      nodeMeshes.forEach(mesh => {
        const nodeId = mesh.userData.id?.toString();
        if (pathIds.includes(nodeId)) {
          mesh.material.emissiveIntensity = 0.8;
          mesh.material.color.setHex(0x34d399);
          mesh.material.emissive.setHex(0x34d399);
          mesh.scale.set(1.5, 1.5, 1.5);
        } else {
          mesh.material.opacity = 0.2;
        }
      });

      // Draw path lines
      for (let i = 0; i < data.path.length - 1; i++) {
        const from = nodeMeshes.find(m => m.userData.id?.toString() === data.path[i].id.toString());
        const to = nodeMeshes.find(m => m.userData.id?.toString() === data.path[i+1].id.toString());
        if (from && to) {
          const geom = new THREE.BufferGeometry();
          const pos = new Float32Array([
            from.position.x, from.position.y, from.position.z,
            to.position.x, to.position.y, to.position.z
          ]);
          geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
          const mat = new THREE.LineBasicMaterial({ color: 0x34d399, linewidth: 2, transparent: true, opacity: 0.8 });
          const line = new THREE.LineSegments(geom, mat);
          scene.add(line);
          pathHighlightMeshes.push(line);
        }
      }
    }
  } catch (err) {}
}

function resetCamera() {
  camera.position.set(0, 15, 40);
  controls.target.set(0, 0, 0);
  controls.update();

  // Reset node appearance
  nodeMeshes.forEach(mesh => {
    const node = mesh.userData;
    let color;
    if (node.matchPercent >= 70) color = 0x34d399;
    else if (node.matchPercent >= 40) color = 0xfbbf24;
    else if (node.matchPercent > 0) color = 0xa78bfa;
    else color = 0x3f3f46;
    mesh.material.color.setHex(color);
    mesh.material.emissive.setHex(color);
    mesh.material.emissiveIntensity = 0.3;
    mesh.material.opacity = 0.9;
    mesh.scale.set(1, 1, 1);
  });

  pathHighlightMeshes.forEach(m => scene.remove(m));
  pathHighlightMeshes = [];
}

function toggleLabels() {
  showLabels = !showLabels;
  labelSprites.forEach(s => { s.visible = showLabels; });
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();

  // Gentle node float
  const t = Date.now() * 0.001;
  nodeMeshes.forEach((mesh, i) => {
    mesh.position.y += Math.sin(t + i * 0.5) * 0.002;
  });

  renderer.render(scene, camera);
}

init();
