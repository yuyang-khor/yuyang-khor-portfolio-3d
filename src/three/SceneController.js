import * as THREE from 'three';
import {
  SECTION_STAGING,
  EXPERIENCE_ORBITS,
  evaluateExperienceOrbitPoint,
  buildAllFormations,
} from './formations.js';
import {
  THEME_PALETTES,
  createNodeShaderMaterial,
  createPacketShaderMaterial,
  createFresnelCoreMaterial,
  createHaloPlaneMaterial,
  createSynapseLineMaterial,
} from './shaders.js';

const MAX_NODES = 200;
const MOBILE_NODES = 100;
const MAX_SYNAPSE_SEGMENTS = 560;
const MAX_LINKS_PER_NODE = 4;
const PACKET_COUNT = 44;
const ORBIT_PACKET_SPLIT = 24;
const AMBIENT_STAR_COUNT = 140;

function createNoopController() {
  return {
    setSection() {},
    setScrollProgress() {},
    setTheme() {},
    destroy() {},
  };
}

/**
 * Builds crisp segmented/dashed circular and tick-marked CAD orbital ring geometries.
 */
function createTechnicalRingGeometry({
  radius = 1.6,
  segments = 96,
  dashRatio = 1.0,
  dashGroups = 12,
  tickCount = 0,
  tickLength = 0.06,
}) {
  const positions = [];

  if (dashRatio >= 0.999) {
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      positions.push(
        Math.cos(a0) * radius, 0, Math.sin(a0) * radius,
        Math.cos(a1) * radius, 0, Math.sin(a1) * radius
      );
    }
  } else {
    const groupSpan = (Math.PI * 2) / dashGroups;
    const activeSpan = groupSpan * dashRatio;
    const stepsPerDash = Math.max(2, Math.floor((segments / dashGroups) * dashRatio));

    for (let g = 0; g < dashGroups; g++) {
      const startAngle = g * groupSpan;
      for (let s = 0; s < stepsPerDash; s++) {
        const a0 = startAngle + (s / stepsPerDash) * activeSpan;
        const a1 = startAngle + ((s + 1) / stepsPerDash) * activeSpan;
        positions.push(
          Math.cos(a0) * radius, 0, Math.sin(a0) * radius,
          Math.cos(a1) * radius, 0, Math.sin(a1) * radius
        );
      }
    }
  }

  if (tickCount > 0) {
    const innerR = radius - tickLength * 0.5;
    const outerR = radius + tickLength * 0.5;
    for (let t = 0; t < tickCount; t++) {
      const angle = (t / tickCount) * Math.PI * 2;
      const major = t % 3 === 0 ? 1.45 : 1.0;
      const r0 = radius - (tickLength * 0.5) * major;
      const r1 = outerR + (major - 1.0) * tickLength * 0.4;
      positions.push(
        Math.cos(angle) * (major > 1 ? r0 : innerR), 0, Math.sin(angle) * (major > 1 ? r0 : innerR),
        Math.cos(angle) * r1, 0, Math.sin(angle) * r1
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

/**
 * Creates the interactive Three.js 3D neural constellation & polyhedral centerpiece
 * engine for Khor Yu Yang's Applied AI, Data Analytics & SUTD CSD portfolio.
 *
 * @param {HTMLCanvasElement | null} canvas
 */
export function createPortfolioScene(canvas) {
  if (typeof window === 'undefined' || !canvas) {
    return createNoopController();
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return createNoopController();
  }

  // Resource registries for deterministic disposal in destroy()
  const geometries = [];
  const materials = [];
  const trackGeo = (geo) => {
    geometries.push(geo);
    return geo;
  };
  const trackMat = (mat) => {
    materials.push(mat);
    return mat;
  };

  // Initial viewport & accessibility queries
  const getViewport = () => ({
    width: Math.max(1, document.documentElement.clientWidth || window.innerWidth || 1280),
    height: Math.max(1, window.innerHeight || 800),
  });

  let viewport = getViewport();
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(viewport.width, viewport.height);

  const initialThemeAttr =
    document.documentElement?.dataset?.theme === 'light' ? 'light' : 'dark';
  let currentThemeName = initialThemeAttr;
  let targetPalette = THEME_PALETTES[currentThemeName];

  const motionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let reducedMotion = Boolean(motionQuery?.matches);

  // Scene & Camera setup
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    viewport.width / viewport.height,
    0.1,
    60
  );

  // Active state & smoothed interpolants
  let currentSection = 'home';
  let scrollTarget = 0;
  let scrollSmoothed = 0;

  let isDesktopLayout = viewport.width >= 960;
  let activeNodeCount = viewport.width < 768 ? MOBILE_NODES : MAX_NODES;

  const initialStaging = SECTION_STAGING.home;
  const initialCam = isDesktopLayout
    ? initialStaging.cameraDesktop
    : initialStaging.cameraMobile;
  camera.position.set(initialCam.x, initialCam.y, initialCam.z);

  const cameraPosCurrent = new THREE.Vector3(initialCam.x, initialCam.y, initialCam.z);
  const cameraLookCurrent = new THREE.Vector3(initialCam.lookX, initialCam.lookY, 0);

  // Pointer tracking for parallax & 3D constellation ripple
  const pointerNDC = new THREE.Vector2(0, 0);
  const pointerSmoothed = new THREE.Vector2(0, 0);
  let pointerActive = false;
  let pointerStrength = 0;
  const pointerWorld = new THREE.Vector3();
  const pointerLocal = new THREE.Vector3();
  const rayDir = new THREE.Vector3();

  // ===========================================================================
  // LAYER 1: Ambient Deep-Space Parallax Field
  // ===========================================================================
  const ambientGeo = trackGeo(new THREE.BufferGeometry());
  const ambientPositions = new Float32Array(AMBIENT_STAR_COUNT * 3);
  const ambientScales = new Float32Array(AMBIENT_STAR_COUNT);
  const ambientMixes = new Float32Array(AMBIENT_STAR_COUNT);

  for (let i = 0; i < AMBIENT_STAR_COUNT; i++) {
    const i3 = i * 3;
    const r1 = Math.sin(i * 91.7 + 13.1) * 43758.5453;
    const r2 = Math.sin(i * 47.3 + 71.9) * 24634.6345;
    const r3 = Math.sin(i * 113.5 + 37.2) * 19543.1234;
    const u1 = r1 - Math.floor(r1);
    const u2 = r2 - Math.floor(r2);
    const u3 = r3 - Math.floor(r3);

    ambientPositions[i3] = (u1 - 0.5) * 18.0;
    ambientPositions[i3 + 1] = (u2 - 0.5) * 12.0;
    ambientPositions[i3 + 2] = -2.2 - u3 * 7.5;
    ambientScales[i] = 0.45 + u3 * 0.75;
    ambientMixes[i] = u1;
  }

  ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPositions, 3));
  ambientGeo.setAttribute('aScale', new THREE.BufferAttribute(ambientScales, 1));
  ambientGeo.setAttribute('aMix', new THREE.BufferAttribute(ambientMixes, 1));

  const ambientMat = trackMat(
    createPacketShaderMaterial(targetPalette, pixelRatio, 9.5)
  );
  ambientMat.uniforms.uColorA.value.copy(targetPalette.primary);
  ambientMat.uniforms.uColorB.value.copy(targetPalette.secondary);
  ambientMat.uniforms.uOpacity.value = targetPalette.ambientOpacity;

  const ambientStars = new THREE.Points(ambientGeo, ambientMat);
  scene.add(ambientStars);

  // ===========================================================================
  // LAYER 2: Primary Sculptural Cluster (Core + Rings + Neural Constellation)
  // ===========================================================================
  const clusterGroup = new THREE.Group();
  const initialClusterPos = isDesktopLayout
    ? initialStaging.desktopCluster
    : initialStaging.mobileCluster;
  clusterGroup.position.set(
    initialClusterPos.x,
    initialClusterPos.y,
    initialClusterPos.z
  );
  scene.add(clusterGroup);

  // ---------------------------------------------------------------------------
  // 2A. Polyhedral Core Sculpture + Gyroscopic CAD Rings
  // ---------------------------------------------------------------------------
  const coreAnchorGroup = new THREE.Group();
  const initialCoreLocal = isDesktopLayout
    ? initialStaging.desktopCoreLocal
    : initialStaging.mobileCoreLocal;
  coreAnchorGroup.position.set(
    initialCoreLocal.x,
    initialCoreLocal.y,
    initialCoreLocal.z
  );
  coreAnchorGroup.scale.setScalar(initialCoreLocal.scale);
  clusterGroup.add(coreAnchorGroup);

  // Soft radial aura plane (billboarded toward camera)
  const haloGeo = trackGeo(new THREE.PlaneGeometry(4.1, 4.1));
  const haloMat = trackMat(createHaloPlaneMaterial(targetPalette));
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.renderOrder = 0;
  coreAnchorGroup.add(haloMesh);

  // Inner glowing Octahedron crystal core + sharp diamond edge wireframe
  const innerCoreGroup = new THREE.Group();
  coreAnchorGroup.add(innerCoreGroup);

  const innerOctaGeo = trackGeo(new THREE.OctahedronGeometry(0.54, 0));
  const innerOctaMat = trackMat(
    createFresnelCoreMaterial(targetPalette, {
      fresnelPower: 1.65,
      baseFill: 0.34,
      opacity: targetPalette.innerCrystalOpacity,
      doubleSided: true,
    })
  );
  const innerOctaMesh = new THREE.Mesh(innerOctaGeo, innerOctaMat);
  innerOctaMesh.renderOrder = 1;
  innerCoreGroup.add(innerOctaMesh);

  const innerOctaBaseGeo = trackGeo(new THREE.OctahedronGeometry(0.556, 0));
  const innerOctaEdgesGeo = trackGeo(new THREE.EdgesGeometry(innerOctaBaseGeo));
  const innerWireMat = trackMat(
    new THREE.LineBasicMaterial({
      color: targetPalette.wireInner.clone(),
      transparent: true,
      opacity: targetPalette.wireInnerOpacity,
      depthWrite: false,
      blending: targetPalette.blending,
    })
  );
  const innerOctaWire = new THREE.LineSegments(innerOctaEdgesGeo, innerWireMat);
  innerOctaWire.renderOrder = 2;
  innerCoreGroup.add(innerOctaWire);

  // Mid Fresnel analytical shield (detail-1 Icosahedron)
  const midShieldGroup = new THREE.Group();
  coreAnchorGroup.add(midShieldGroup);

  const midIcoGeo = trackGeo(new THREE.IcosahedronGeometry(0.92, 1));
  const midShieldMat = trackMat(
    createFresnelCoreMaterial(targetPalette, {
      fresnelPower: 2.55,
      baseFill: 0.08,
      opacity: targetPalette.shellOpacity,
      doubleSided: true,
    })
  );
  const midShieldMesh = new THREE.Mesh(midIcoGeo, midShieldMat);
  midShieldMesh.renderOrder = 3;
  midShieldGroup.add(midShieldMesh);

  // Nested outer wireframe Icosahedron cages
  const outerCageGroup = new THREE.Group();
  coreAnchorGroup.add(outerCageGroup);

  const primaryIcoBaseGeo = trackGeo(new THREE.IcosahedronGeometry(1.14, 1));
  const primaryIcoEdgesGeo = trackGeo(new THREE.EdgesGeometry(primaryIcoBaseGeo));
  const outerWireMat = trackMat(
    new THREE.LineBasicMaterial({
      color: targetPalette.wireOuter.clone(),
      transparent: true,
      opacity: targetPalette.wireOuterOpacity,
      depthWrite: false,
      blending: targetPalette.blending,
    })
  );
  const primaryIcoWire = new THREE.LineSegments(primaryIcoEdgesGeo, outerWireMat);
  primaryIcoWire.renderOrder = 4;
  outerCageGroup.add(primaryIcoWire);

  // Counter-rotating subtle secondary geodesic frame
  const secondaryIcoBaseGeo = trackGeo(new THREE.IcosahedronGeometry(1.31, 0));
  const secondaryIcoEdgesGeo = trackGeo(new THREE.EdgesGeometry(secondaryIcoBaseGeo));
  const subWireMat = trackMat(
    new THREE.LineBasicMaterial({
      color: targetPalette.secondary.clone(),
      transparent: true,
      opacity: targetPalette.wireSubOpacity,
      depthWrite: false,
      blending: targetPalette.blending,
    })
  );
  const secondaryIcoWire = new THREE.LineSegments(secondaryIcoEdgesGeo, subWireMat);
  secondaryIcoWire.renderOrder = 4;
  coreAnchorGroup.add(secondaryIcoWire);

  // Precision Gyroscopic Orbital Rings
  const ringsGroup = new THREE.Group();
  coreAnchorGroup.add(ringsGroup);

  const ringMatPrimary = trackMat(
    new THREE.LineBasicMaterial({
      color: targetPalette.ringPrimary.clone(),
      transparent: true,
      opacity: targetPalette.ringOpacity,
      depthWrite: false,
      blending: targetPalette.blending,
    })
  );

  const ringMatSecondary = trackMat(
    new THREE.LineBasicMaterial({
      color: targetPalette.ringSecondary.clone(),
      transparent: true,
      opacity: targetPalette.ringOpacity * 0.82,
      depthWrite: false,
      blending: targetPalette.blending,
    })
  );

  const ring1Geo = trackGeo(
    createTechnicalRingGeometry({
      radius: 1.54,
      segments: 96,
      dashRatio: 1.0,
      tickCount: 12,
      tickLength: 0.055,
    })
  );
  const ring1 = new THREE.LineSegments(ring1Geo, ringMatPrimary);
  ring1.rotation.set(0.95, 0.24, -0.32);
  ringsGroup.add(ring1);

  const ring2Geo = trackGeo(
    createTechnicalRingGeometry({
      radius: 1.84,
      segments: 108,
      dashRatio: 0.62,
      dashGroups: 12,
      tickCount: 4,
      tickLength: 0.09,
    })
  );
  const ring2 = new THREE.LineSegments(ring2Geo, ringMatSecondary);
  ring2.rotation.set(-0.68, 0.42, 0.52);
  ringsGroup.add(ring2);

  const ring3Geo = trackGeo(
    createTechnicalRingGeometry({
      radius: 2.14,
      segments: 120,
      dashRatio: 0.34,
      dashGroups: 6,
      tickCount: 24,
      tickLength: 0.042,
    })
  );
  const ring3 = new THREE.LineSegments(ring3Geo, ringMatPrimary);
  ring3.rotation.set(1.28, -0.35, 0.18);
  ringsGroup.add(ring3);

  // ---------------------------------------------------------------------------
  // 2B. Dynamic AI Neural Constellation (Nodes + Synapse Lines + Data Packets)
  // ---------------------------------------------------------------------------
  const constellationGroup = new THREE.Group();
  constellationGroup.rotation.set(
    initialStaging.baseTilt.x,
    initialStaging.baseTilt.y,
    initialStaging.baseTilt.z
  );
  clusterGroup.add(constellationGroup);

  const formations = buildAllFormations(MAX_NODES);
  const nodeBasePositions = new Float32Array(formations.home);
  const nodeLivePositions = new Float32Array(formations.home);
  const nodeRepelOffsets = new Float32Array(MAX_NODES * 3);

  const nodeScales = new Float32Array(MAX_NODES);
  const nodeColorRoles = new Float32Array(MAX_NODES);
  const nodePhases = new Float32Array(MAX_NODES);

  for (let i = 0; i < MAX_NODES; i++) {
    const h1 = Math.sin(i * 19.31 + 5.7) * 43758.5453;
    const u1 = h1 - Math.floor(h1);
    const h2 = Math.sin(i * 73.13 + 17.9) * 15731.743;
    const u2 = h2 - Math.floor(h2);

    // ~15% warm gold highlight nodes, ~40% cyan, ~45% mint-teal
    if (i % 7 === 0) {
      nodeColorRoles[i] = 0.95;
      nodeScales[i] = 1.18 + u1 * 0.32;
    } else if (i % 2 === 0) {
      nodeColorRoles[i] = 0.48 + u2 * 0.18;
      nodeScales[i] = 0.82 + u1 * 0.36;
    } else {
      nodeColorRoles[i] = u2 * 0.18;
      nodeScales[i] = 0.78 + u1 * 0.38;
    }
    nodePhases[i] = u2 * Math.PI * 2;
  }

  const nodesGeo = trackGeo(new THREE.BufferGeometry());
  const nodesPosAttr = new THREE.BufferAttribute(nodeLivePositions, 3);
  nodesPosAttr.setUsage(THREE.DynamicDrawUsage);
  nodesGeo.setAttribute('position', nodesPosAttr);
  nodesGeo.setAttribute('aScale', new THREE.BufferAttribute(nodeScales, 1));
  nodesGeo.setAttribute('aColorRole', new THREE.BufferAttribute(nodeColorRoles, 1));
  nodesGeo.setAttribute('aPhase', new THREE.BufferAttribute(nodePhases, 1));
  nodesGeo.setDrawRange(0, activeNodeCount);

  const nodesMat = trackMat(createNodeShaderMaterial(targetPalette, pixelRatio));
  const constellationPoints = new THREE.Points(nodesGeo, nodesMat);
  constellationPoints.frustumCulled = false;
  constellationPoints.renderOrder = 6;
  constellationGroup.add(constellationPoints);

  // Live Proximate Connecting LineSegments
  const synapsePositions = new Float32Array(MAX_SYNAPSE_SEGMENTS * 6);
  const synapseAlphas = new Float32Array(MAX_SYNAPSE_SEGMENTS * 2);
  const synapseMixes = new Float32Array(MAX_SYNAPSE_SEGMENTS * 2);
  const linkCounts = new Uint8Array(MAX_NODES);

  const synapseGeo = trackGeo(new THREE.BufferGeometry());
  const synapsePosAttr = new THREE.BufferAttribute(synapsePositions, 3);
  const synapseAlphaAttr = new THREE.BufferAttribute(synapseAlphas, 1);
  const synapseMixAttr = new THREE.BufferAttribute(synapseMixes, 1);
  synapsePosAttr.setUsage(THREE.DynamicDrawUsage);
  synapseAlphaAttr.setUsage(THREE.DynamicDrawUsage);
  synapseMixAttr.setUsage(THREE.DynamicDrawUsage);

  synapseGeo.setAttribute('position', synapsePosAttr);
  synapseGeo.setAttribute('aAlpha', synapseAlphaAttr);
  synapseGeo.setAttribute('aMix', synapseMixAttr);
  synapseGeo.setDrawRange(0, 0);

  const synapseMat = trackMat(createSynapseLineMaterial(targetPalette));
  const synapseLines = new THREE.LineSegments(synapseGeo, synapseMat);
  synapseLines.frustumCulled = false;
  synapseLines.renderOrder = 5;
  constellationGroup.add(synapseLines);

  // Pulsing Orbital & Synaptic API Data-Packet Particles
  const packetPositions = new Float32Array(PACKET_COUNT * 3);
  const packetScales = new Float32Array(PACKET_COUNT);
  const packetMixes = new Float32Array(PACKET_COUNT);

  const packetStates = [];
  for (let p = 0; p < PACKET_COUNT; p++) {
    packetScales[p] = p < ORBIT_PACKET_SPLIT ? 0.92 + (p % 3) * 0.22 : 0.78 + (p % 3) * 0.18;
    packetMixes[p] = p % 3 === 0 ? 0.12 : 0.78;
    packetStates.push({
      ringIdx: p % EXPERIENCE_ORBITS.length,
      angle: (p / ORBIT_PACKET_SPLIT) * Math.PI * 2,
      speedSign: p % 2 === 0 ? 1 : -1,
      nodeA: (p * 5) % MOBILE_NODES,
      nodeB: (p * 5 + 3) % MOBILE_NODES,
      progress: (p * 0.19) % 1.0,
      hopSpeed: 0.75 + (p % 5) * 0.18,
    });
  }

  const packetGeo = trackGeo(new THREE.BufferGeometry());
  const packetPosAttr = new THREE.BufferAttribute(packetPositions, 3);
  packetPosAttr.setUsage(THREE.DynamicDrawUsage);
  packetGeo.setAttribute('position', packetPosAttr);
  packetGeo.setAttribute('aScale', new THREE.BufferAttribute(packetScales, 1));
  packetGeo.setAttribute('aMix', new THREE.BufferAttribute(packetMixes, 1));

  const packetMat = trackMat(
    createPacketShaderMaterial(targetPalette, pixelRatio, 20.0)
  );
  const packetPoints = new THREE.Points(packetGeo, packetMat);
  packetPoints.frustumCulled = false;
  packetPoints.renderOrder = 7;
  constellationGroup.add(packetPoints);

  // Smoothed scalar parameters for section & theme transitions
  let currentConnectDist = initialStaging.connectDist;
  let currentWaveWeight = initialStaging.waveWeight;
  let currentOrbitWeight = initialStaging.orbitWeight;
  let currentPacketIntensity = initialStaging.packetIntensity;
  let currentRingScale = initialStaging.ringOpacityScale;
  let rotSpinAccumY = 0;
  let rotSpinAccumX = 0;
  let animClock = 0;

  // Reusable math temporaries (zero per-frame allocations)
  const tmpOrbitPos = new THREE.Vector3();
  const invConstellationMatrix = new THREE.Matrix4();

  // Blendable materials list for instant additive <-> normal mode switching
  const blendMaterials = [
    ambientMat,
    haloMat,
    innerOctaMat,
    innerWireMat,
    midShieldMat,
    outerWireMat,
    subWireMat,
    ringMatPrimary,
    ringMatSecondary,
    nodesMat,
    synapseMat,
    packetMat,
  ];

  function applyBlendingMode(blending) {
    for (let i = 0; i < blendMaterials.length; i++) {
      if (blendMaterials[i].blending !== blending) {
        blendMaterials[i].blending = blending;
        blendMaterials[i].needsUpdate = true;
      }
    }
  }

  // ===========================================================================
  // Frame-Rate-Independent Simulation & Render Step
  // ===========================================================================
  function updateScene(dt) {
    const staging = SECTION_STAGING[currentSection] || SECTION_STAGING.home;
    const dampFast = 1 - Math.exp(-5.2 * dt);
    const dampMed = 1 - Math.exp(-3.2 * dt);
    const dampSlow = 1 - Math.exp(-2.1 * dt);

    if (!reducedMotion) {
      animClock += dt;
    }

    scrollSmoothed += (scrollTarget - scrollSmoothed) * dampMed;

    // Smooth pointer damping & presence decay
    pointerSmoothed.x += (pointerNDC.x - pointerSmoothed.x) * dampFast;
    pointerSmoothed.y += (pointerNDC.y - pointerSmoothed.y) * dampFast;
    pointerStrength += ((pointerActive ? 1.0 : 0.0) - pointerStrength) * dampMed;

    const parallaxFactor = reducedMotion ? 0.08 : 1.0;
    const mobileContrastScale = isDesktopLayout ? 1.0 : 0.56;

    // 1. Smooth Theme Color & Opacity Transitions
    nodesMat.uniforms.uColorPrimary.value.lerp(targetPalette.primary, dampFast);
    nodesMat.uniforms.uColorSecondary.value.lerp(targetPalette.secondary, dampFast);
    nodesMat.uniforms.uColorHighlight.value.lerp(targetPalette.highlight, dampFast);
    nodesMat.uniforms.uIsLight.value +=
      (targetPalette.isLight - nodesMat.uniforms.uIsLight.value) * dampFast;
    nodesMat.uniforms.uOpacity.value +=
      (targetPalette.nodeOpacity * mobileContrastScale -
        nodesMat.uniforms.uOpacity.value) *
      dampFast;
    nodesMat.uniforms.uTime.value = animClock;

    synapseMat.uniforms.uColorBase.value.lerp(targetPalette.lineBase, dampFast);
    synapseMat.uniforms.uColorAccent.value.lerp(targetPalette.lineAccent, dampFast);

    packetMat.uniforms.uColorA.value.lerp(targetPalette.highlight, dampFast);
    packetMat.uniforms.uColorB.value.lerp(targetPalette.secondary, dampFast);
    packetMat.uniforms.uIsLight.value = nodesMat.uniforms.uIsLight.value;

    ambientMat.uniforms.uColorA.value.lerp(targetPalette.primary, dampFast);
    ambientMat.uniforms.uColorB.value.lerp(targetPalette.secondary, dampFast);
    ambientMat.uniforms.uIsLight.value = nodesMat.uniforms.uIsLight.value;
    ambientMat.uniforms.uOpacity.value +=
      (targetPalette.ambientOpacity * mobileContrastScale -
        ambientMat.uniforms.uOpacity.value) *
      dampFast;

    innerOctaMat.uniforms.uColorInner.value.lerp(targetPalette.primary, dampFast);
    innerOctaMat.uniforms.uColorRim.value.lerp(targetPalette.secondary, dampFast);
    innerOctaMat.uniforms.uOpacity.value +=
      (targetPalette.innerCrystalOpacity * mobileContrastScale -
        innerOctaMat.uniforms.uOpacity.value) *
      dampFast;
    innerOctaMat.uniforms.uTime.value = animClock;

    midShieldMat.uniforms.uColorInner.value.lerp(targetPalette.primary, dampFast);
    midShieldMat.uniforms.uColorRim.value.lerp(targetPalette.secondary, dampFast);
    midShieldMat.uniforms.uOpacity.value +=
      (targetPalette.shellOpacity * mobileContrastScale -
        midShieldMat.uniforms.uOpacity.value) *
      dampFast;
    midShieldMat.uniforms.uTime.value = animClock;

    haloMat.uniforms.uColor.value.lerp(targetPalette.haloColor, dampFast);
    haloMat.uniforms.uOpacity.value +=
      (targetPalette.haloOpacity * mobileContrastScale -
        haloMat.uniforms.uOpacity.value) *
      dampFast;

    innerWireMat.color.lerp(targetPalette.wireInner, dampFast);
    innerWireMat.opacity +=
      (targetPalette.wireInnerOpacity * mobileContrastScale - innerWireMat.opacity) *
      dampFast;

    outerWireMat.color.lerp(targetPalette.wireOuter, dampFast);
    outerWireMat.opacity +=
      (targetPalette.wireOuterOpacity * mobileContrastScale - outerWireMat.opacity) *
      dampFast;

    subWireMat.color.lerp(targetPalette.secondary, dampFast);
    subWireMat.opacity +=
      (targetPalette.wireSubOpacity * mobileContrastScale - subWireMat.opacity) *
      dampFast;

    currentRingScale += (staging.ringOpacityScale - currentRingScale) * dampMed;
    ringMatPrimary.color.lerp(targetPalette.ringPrimary, dampFast);
    ringMatPrimary.opacity +=
      (targetPalette.ringOpacity * currentRingScale * mobileContrastScale -
        ringMatPrimary.opacity) *
      dampFast;

    ringMatSecondary.color.lerp(targetPalette.ringSecondary, dampFast);
    ringMatSecondary.opacity +=
      (targetPalette.ringOpacity * 0.82 * currentRingScale * mobileContrastScale -
        ringMatSecondary.opacity) *
      dampFast;

    // 2. Smooth Camera & Cluster Spatial Glide
    const aspect = viewport.width / viewport.height;
    const desktopAspectScale = THREE.MathUtils.clamp(aspect / 1.6, 0.78, 1.12);

    const targetCluster = isDesktopLayout
      ? staging.desktopCluster
      : staging.mobileCluster;
    const targetClusterX = isDesktopLayout
      ? targetCluster.x * desktopAspectScale
      : targetCluster.x;
    const scrollLift = (scrollSmoothed - 0.5) * 0.22;

    clusterGroup.position.x += (targetClusterX - clusterGroup.position.x) * dampSlow;
    clusterGroup.position.y +=
      (targetCluster.y + scrollLift * 0.5 - clusterGroup.position.y) * dampSlow;
    clusterGroup.position.z += (targetCluster.z - clusterGroup.position.z) * dampSlow;

    const targetCore = isDesktopLayout
      ? staging.desktopCoreLocal
      : staging.mobileCoreLocal;
    coreAnchorGroup.position.x +=
      (targetCore.x - coreAnchorGroup.position.x) * dampMed;
    coreAnchorGroup.position.y +=
      (targetCore.y + Math.sin(animClock * 1.15) * 0.045 - coreAnchorGroup.position.y) *
      dampMed;
    coreAnchorGroup.position.z +=
      (targetCore.z - coreAnchorGroup.position.z) * dampMed;

    const nextCoreScale =
      coreAnchorGroup.scale.x + (targetCore.scale - coreAnchorGroup.scale.x) * dampMed;
    coreAnchorGroup.scale.setScalar(nextCoreScale);

    const camTarget = isDesktopLayout ? staging.cameraDesktop : staging.cameraMobile;
    const camParallaxX = pointerSmoothed.x * 0.26 * parallaxFactor;
    const camParallaxY = pointerSmoothed.y * 0.18 * parallaxFactor;

    cameraPosCurrent.x +=
      (camTarget.x + camParallaxX - cameraPosCurrent.x) * dampSlow;
    cameraPosCurrent.y +=
      (camTarget.y + camParallaxY - cameraPosCurrent.y) * dampSlow;
    cameraPosCurrent.z += (camTarget.z - cameraPosCurrent.z) * dampSlow;

    cameraLookCurrent.x += (camTarget.lookX - cameraLookCurrent.x) * dampSlow;
    cameraLookCurrent.y += (camTarget.lookY - cameraLookCurrent.y) * dampSlow;

    camera.position.copy(cameraPosCurrent);
    camera.lookAt(cameraLookCurrent);

    // Billboard soft core halo toward camera
    haloMesh.quaternion.copy(camera.quaternion);

    // Ambient starfield subtle scroll & pointer parallax
    ambientStars.position.x = -pointerSmoothed.x * 0.35 * parallaxFactor;
    ambientStars.position.y =
      scrollSmoothed * 1.35 - pointerSmoothed.y * 0.25 * parallaxFactor;
    if (!reducedMotion) {
      ambientStars.rotation.z = Math.sin(animClock * 0.07) * 0.04;
    }

    // 3. Core Polyhedra & Gyroscopic Rings Precision Rotation
    const scrollAngle = scrollSmoothed * Math.PI * 0.85;
    if (!reducedMotion) {
      innerCoreGroup.rotation.y = animClock * 0.48 + scrollAngle * 0.6;
      innerCoreGroup.rotation.x = Math.sin(animClock * 0.35) * 0.24;

      midShieldGroup.rotation.y = -animClock * 0.22 - scrollAngle * 0.3;
      midShieldGroup.rotation.z = animClock * 0.14;

      outerCageGroup.rotation.y = animClock * 0.17 + scrollAngle * 0.45;
      outerCageGroup.rotation.x = Math.cos(animClock * 0.21) * 0.18;

      secondaryIcoWire.rotation.y = -animClock * 0.11;
      secondaryIcoWire.rotation.z = -animClock * 0.09;

      ring1.rotation.z += dt * 0.26;
      ring2.rotation.z -= dt * 0.19;
      ring2.rotation.x = -0.68 + Math.sin(animClock * 0.3) * 0.08;
      ring3.rotation.z += dt * 0.12;
      ring3.rotation.y = -0.35 + Math.cos(animClock * 0.24) * 0.1;

      rotSpinAccumY += dt * staging.clusterRotSpeed.y;
      rotSpinAccumX += dt * staging.clusterRotSpeed.x;
    }

    // Smoothly align constellation orientation to section's architectural tilt + subtle spin
    const spinInfluence = currentSection === 'projects' ? 0.12 : 1.0;
    const targetRotX =
      staging.baseTilt.x +
      Math.sin(rotSpinAccumX) * 0.08 +
      -pointerSmoothed.y * 0.09 * parallaxFactor;
    const targetRotY =
      staging.baseTilt.y +
      rotSpinAccumY * spinInfluence +
      pointerSmoothed.x * 0.12 * parallaxFactor;
    const targetRotZ = staging.baseTilt.z;

    constellationGroup.rotation.x +=
      (targetRotX - constellationGroup.rotation.x) * dampMed;
    constellationGroup.rotation.y +=
      (targetRotY - constellationGroup.rotation.y) * dampMed;
    constellationGroup.rotation.z +=
      (targetRotZ - constellationGroup.rotation.z) * dampMed;

    clusterGroup.updateMatrixWorld(true);

    // 4. Project Pointer Ray onto Constellation Plane for Interactive 3D Ripple
    const canRepel = pointerStrength > 0.01 && isDesktopLayout && !reducedMotion;
    if (canRepel) {
      pointerWorld.set(pointerSmoothed.x, pointerSmoothed.y, 0.5).unproject(camera);
      rayDir.copy(pointerWorld).sub(camera.position).normalize();
      const denom = rayDir.z;
      if (Math.abs(denom) > 1e-4) {
        const distToClusterPlane =
          (clusterGroup.position.z - camera.position.z) / denom;
        pointerWorld
          .copy(camera.position)
          .addScaledVector(rayDir, distToClusterPlane);
        invConstellationMatrix.copy(constellationGroup.matrixWorld).invert();
        pointerLocal.copy(pointerWorld).applyMatrix4(invConstellationMatrix);
      }
    }

    // 5. Morph Constellation Nodes + Apply Section Wave / Orbit / Cursor Ripple
    currentConnectDist += (staging.connectDist - currentConnectDist) * dampMed;
    currentWaveWeight += (staging.waveWeight - currentWaveWeight) * dampMed;
    currentOrbitWeight += (staging.orbitWeight - currentOrbitWeight) * dampMed;
    currentPacketIntensity +=
      (staging.packetIntensity - currentPacketIntensity) * dampMed;

    const targetFormation = formations[currentSection] || formations.home;
    const morphAlpha = 1 - Math.exp(-3.5 * dt);
    const repelRecover = 1 - Math.exp(-6.5 * dt);
    const repelRadius = 1.45;
    const repelRadiusSq = repelRadius * repelRadius;

    for (let i = 0; i < activeNodeCount; i++) {
      const i3 = i * 3;

      nodeBasePositions[i3] +=
        (targetFormation[i3] - nodeBasePositions[i3]) * morphAlpha;
      nodeBasePositions[i3 + 1] +=
        (targetFormation[i3 + 1] - nodeBasePositions[i3 + 1]) * morphAlpha;
      nodeBasePositions[i3 + 2] +=
        (targetFormation[i3 + 2] - nodeBasePositions[i3 + 2]) * morphAlpha;

      let px = nodeBasePositions[i3];
      let py = nodeBasePositions[i3 + 1];
      let pz = nodeBasePositions[i3 + 2];

      if (!reducedMotion) {
        const phase = nodePhases[i];
        // Subtle synaptic micro-breathing
        const microAmp = 0.032 * (1.0 - currentWaveWeight * 0.5);
        px += Math.sin(animClock * 1.1 + phase) * microAmp;
        py += Math.cos(animClock * 0.95 + phase * 1.3) * microAmp;
        pz += Math.sin(animClock * 0.85 - phase * 0.7) * microAmp;

        // Real-time Sportalytics 3D predictive forecasting wave ('projects')
        if (currentWaveWeight > 0.005) {
          const forecastWave =
            Math.sin(px * 1.35 - animClock * 1.85) *
              Math.cos(pz * 1.25 + animClock * 1.15) *
              0.28 +
            Math.sin((px + pz) * 0.9 - animClock * 1.2) * 0.1;
          py += forecastWave * currentWaveWeight;
        }
      }

      // Interactive cursor synaptic ripple
      let targetRepelX = 0;
      let targetRepelY = 0;
      let targetRepelZ = 0;

      if (canRepel) {
        const dx = px - pointerLocal.x;
        const dy = py - pointerLocal.y;
        const dz = pz - pointerLocal.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < repelRadiusSq && dSq > 1e-5) {
          const dist = Math.sqrt(dSq);
          const falloff = (1.0 - dist / repelRadius);
          const push = falloff * falloff * 0.34 * pointerStrength;
          const invDist = 1.0 / dist;
          targetRepelX = dx * invDist * push;
          targetRepelY = dy * invDist * push;
          targetRepelZ = dz * invDist * push * 0.65;
        }
      }

      nodeRepelOffsets[i3] +=
        (targetRepelX - nodeRepelOffsets[i3]) * repelRecover;
      nodeRepelOffsets[i3 + 1] +=
        (targetRepelY - nodeRepelOffsets[i3 + 1]) * repelRecover;
      nodeRepelOffsets[i3 + 2] +=
        (targetRepelZ - nodeRepelOffsets[i3 + 2]) * repelRecover;

      nodeLivePositions[i3] = px + nodeRepelOffsets[i3];
      nodeLivePositions[i3 + 1] = py + nodeRepelOffsets[i3 + 1];
      nodeLivePositions[i3 + 2] = pz + nodeRepelOffsets[i3 + 2];
    }

    nodesPosAttr.needsUpdate = true;

    // 6. Rebuild Proximate Synaptic LineSegments (Zero Allocations)
    linkCounts.fill(0, 0, activeNodeCount);
    const maxDist = currentConnectDist;
    const maxDistSq = maxDist * maxDist;
    const invMaxDist = 1.0 / Math.max(0.001, maxDist);
    let segmentCount = 0;

    for (let i = 0; i < activeNodeCount; i++) {
      if (linkCounts[i] >= MAX_LINKS_PER_NODE) continue;
      const i3 = i * 3;
      const ax = nodeLivePositions[i3];
      const ay = nodeLivePositions[i3 + 1];
      const az = nodeLivePositions[i3 + 2];
      const roleA = nodeColorRoles[i];

      for (let j = i + 1; j < activeNodeCount; j++) {
        if (linkCounts[j] >= MAX_LINKS_PER_NODE) continue;

        const j3 = j * 3;
        const dx = ax - nodeLivePositions[j3];
        const dy = ay - nodeLivePositions[j3 + 1];
        const dz = az - nodeLivePositions[j3 + 2];
        const dSq = dx * dx + dy * dy + dz * dz;

        if (dSq < maxDistSq) {
          const dist = Math.sqrt(dSq);
          const fade = Math.pow(1.0 - dist * invMaxDist, 1.35);

          const vIdx = segmentCount * 6;
          synapsePositions[vIdx] = ax;
          synapsePositions[vIdx + 1] = ay;
          synapsePositions[vIdx + 2] = az;
          synapsePositions[vIdx + 3] = nodeLivePositions[j3];
          synapsePositions[vIdx + 4] = nodeLivePositions[j3 + 1];
          synapsePositions[vIdx + 5] = nodeLivePositions[j3 + 2];

          const aIdx = segmentCount * 2;
          synapseAlphas[aIdx] = fade;
          synapseAlphas[aIdx + 1] = fade;
          synapseMixes[aIdx] = roleA > 0.7 ? 1.0 : 0.25;
          synapseMixes[aIdx + 1] = nodeColorRoles[j] > 0.7 ? 1.0 : 0.25;

          linkCounts[i]++;
          linkCounts[j]++;
          segmentCount++;

          if (
            segmentCount >= MAX_SYNAPSE_SEGMENTS ||
            linkCounts[i] >= MAX_LINKS_PER_NODE
          ) {
            break;
          }
        }
      }
      if (segmentCount >= MAX_SYNAPSE_SEGMENTS) break;
    }

    synapseGeo.setDrawRange(0, segmentCount * 2);
    synapsePosAttr.needsUpdate = true;
    synapseAlphaAttr.needsUpdate = true;
    synapseMixAttr.needsUpdate = true;
    synapseMat.uniforms.uOpacity.value +=
      (targetPalette.lineOpacity * mobileContrastScale -
        synapseMat.uniforms.uOpacity.value) *
      dampFast;

    // 7. Update Pulsing Orbital & Synaptic API Data-Packet Particles
    const packetStepDt = reducedMotion ? 0 : dt;
    for (let p = 0; p < PACKET_COUNT; p++) {
      const p3 = p * 3;
      const st = packetStates[p];

      if (p < ORBIT_PACKET_SPLIT) {
        // Orbital REST API stream packets along tilted concentric rings
        const orbitCfg = EXPERIENCE_ORBITS[st.ringIdx];
        st.angle += packetStepDt * orbitCfg.speed * 1.45;
        evaluateExperienceOrbitPoint(st.ringIdx, st.angle, tmpOrbitPos);

        // Blend smoothly with constellation scale outside 'experience'
        const radialScale = 0.78 + currentOrbitWeight * 0.24;
        packetPositions[p3] = tmpOrbitPos.x * radialScale;
        packetPositions[p3 + 1] = tmpOrbitPos.y * radialScale;
        packetPositions[p3 + 2] = tmpOrbitPos.z * radialScale;
      } else {
        // Synaptic hop packets traversing live constellation nodes
        st.progress += packetStepDt * st.hopSpeed;
        if (st.progress >= 1.0) {
          st.progress -= 1.0;
          st.nodeA = st.nodeB % activeNodeCount;
          // Pick a proximate neighbor so packet hops visibly along synaptic wires
          let bestNeighbor = (st.nodeA + 1) % activeNodeCount;
          let bestDistSq = Infinity;
          const a3 = st.nodeA * 3;
          for (let k = 1; k <= 18; k++) {
            const candidate = (st.nodeA + k * 3) % activeNodeCount;
            const c3 = candidate * 3;
            const dx = nodeLivePositions[a3] - nodeLivePositions[c3];
            const dy = nodeLivePositions[a3 + 1] - nodeLivePositions[c3 + 1];
            const dz = nodeLivePositions[a3 + 2] - nodeLivePositions[c3 + 2];
            const dSq = dx * dx + dy * dy + dz * dz;
            if (dSq > 0.08 && dSq < bestDistSq) {
              bestDistSq = dSq;
              bestNeighbor = candidate;
            }
          }
          st.nodeB = bestNeighbor;
        }

        const idxA = (st.nodeA % activeNodeCount) * 3;
        const idxB = (st.nodeB % activeNodeCount) * 3;
        const smoothT = st.progress * st.progress * (3 - 2 * st.progress);

        packetPositions[p3] =
          nodeLivePositions[idxA] +
          (nodeLivePositions[idxB] - nodeLivePositions[idxA]) * smoothT;
        packetPositions[p3 + 1] =
          nodeLivePositions[idxA + 1] +
          (nodeLivePositions[idxB + 1] - nodeLivePositions[idxA + 1]) * smoothT;
        packetPositions[p3 + 2] =
          nodeLivePositions[idxA + 2] +
          (nodeLivePositions[idxB + 2] - nodeLivePositions[idxA + 2]) * smoothT;
      }
    }

    packetPosAttr.needsUpdate = true;
    packetMat.uniforms.uOpacity.value +=
      (targetPalette.packetOpacity * currentPacketIntensity * mobileContrastScale -
        packetMat.uniforms.uOpacity.value) *
      dampFast;

    renderer.render(scene, camera);
  }

  // ===========================================================================
  // Animation Loop & Lifecycle Listeners
  // ===========================================================================
  let rafId = 0;
  let isDestroyed = false;
  let lastFrameTime = performance.now();

  function tick(now) {
    if (isDestroyed || document.hidden) {
      rafId = 0;
      return;
    }
    const rawDt = (now - lastFrameTime) * 0.001;
    lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    updateScene(dt);
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!isDestroyed && !document.hidden && rafId === 0) {
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function onResize() {
    if (isDestroyed) return;
    viewport = getViewport();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    isDesktopLayout = viewport.width >= 960;
    const nextNodeCount = viewport.width < 768 ? MOBILE_NODES : MAX_NODES;
    if (nextNodeCount !== activeNodeCount) {
      activeNodeCount = nextNodeCount;
      nodesGeo.setDrawRange(0, activeNodeCount);
    }

    camera.aspect = viewport.width / viewport.height;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewport.width, viewport.height);

    nodesMat.uniforms.uPixelRatio.value = pixelRatio;
    packetMat.uniforms.uPixelRatio.value = pixelRatio;
    ambientMat.uniforms.uPixelRatio.value = pixelRatio;
  }

  function onPointerMove(event) {
    if (isDestroyed) return;
    pointerNDC.x = (event.clientX / Math.max(1, viewport.width)) * 2 - 1;
    pointerNDC.y = -(event.clientY / Math.max(1, viewport.height)) * 2 + 1;
    pointerActive = true;
  }

  function onPointerLeave() {
    pointerActive = false;
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  }

  function onMotionPreferenceChange(event) {
    reducedMotion = Boolean(event.matches);
  }

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);

  if (motionQuery) {
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionPreferenceChange);
    } else if (typeof motionQuery.addListener === 'function') {
      motionQuery.addListener(onMotionPreferenceChange);
    }
  }

  // Render initial frame immediately so first paint is crisp even if tab starts hidden
  updateScene(0.016);
  startLoop();

  // ===========================================================================
  // Public SceneController API
  // ===========================================================================
  return {
    setSection(sectionId) {
      if (isDestroyed) return;
      const normalized = String(sectionId || '')
        .trim()
        .replace(/^#/, '')
        .toLowerCase();
      if (SECTION_STAGING[normalized]) {
        currentSection = normalized;
      }
    },

    setScrollProgress(progress) {
      if (isDestroyed) return;
      const num = Number(progress);
      if (Number.isFinite(num)) {
        scrollTarget = THREE.MathUtils.clamp(num, 0, 1);
      }
    },

    setTheme(theme) {
      if (isDestroyed) return;
      const nextTheme = theme === 'light' ? 'light' : 'dark';
      currentThemeName = nextTheme;
      targetPalette = THEME_PALETTES[nextTheme];
      applyBlendingMode(targetPalette.blending);
    },

    destroy() {
      if (isDestroyed) return;
      isDestroyed = true;
      stopLoop();

      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibilityChange);

      if (motionQuery) {
        if (typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', onMotionPreferenceChange);
        } else if (typeof motionQuery.removeListener === 'function') {
          motionQuery.removeListener(onMotionPreferenceChange);
        }
      }

      for (let i = 0; i < geometries.length; i++) {
        geometries[i].dispose();
      }
      for (let i = 0; i < materials.length; i++) {
        materials[i].dispose();
      }
      geometries.length = 0;
      materials.length = 0;

      scene.clear();
      renderer.dispose();
    },
  };
}
