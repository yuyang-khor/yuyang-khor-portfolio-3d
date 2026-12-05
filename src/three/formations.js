import * as THREE from 'three';

export const VALID_SECTIONS = [
  'home',
  'about',
  'experience',
  'projects',
  'certifications',
  'leadership',
  'contact',
];

/**
 * Per-section spatial staging for desktop (>= 960px) and mobile (< 960px).
 * Desktop keeps the left/center editorial column unobstructed while gliding
 * the 3D centerpiece and constellation across purposeful compositions.
 */
export const SECTION_STAGING = {
  home: {
    desktopCluster: { x: 2.15, y: 0.1, z: 0.0 },
    mobileCluster: { x: 0.0, y: 0.35, z: -1.65 },
    desktopCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 1.0 },
    mobileCoreLocal: { x: 0.0, y: 0.1, z: 0.0, scale: 0.78 },
    cameraDesktop: { x: 0.0, y: 0.12, z: 6.75, lookX: 0.15, lookY: 0.04 },
    cameraMobile: { x: 0.0, y: 0.15, z: 7.8, lookX: 0.0, lookY: 0.1 },
    connectDist: 0.96,
    waveWeight: 0.0,
    orbitWeight: 0.25,
    packetIntensity: 0.45,
    ringOpacityScale: 1.0,
    clusterRotSpeed: { x: 0.035, y: 0.11, z: 0.015 },
    baseTilt: { x: 0.08, y: -0.18, z: 0.04 },
  },
  about: {
    desktopCluster: { x: 2.05, y: 0.04, z: -0.55 },
    mobileCluster: { x: 0.0, y: 0.2, z: -1.95 },
    desktopCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 0.72 },
    mobileCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 0.6 },
    cameraDesktop: { x: -0.22, y: 0.48, z: 7.05, lookX: 0.25, lookY: -0.02 },
    cameraMobile: { x: 0.0, y: 0.42, z: 8.1, lookX: 0.0, lookY: 0.0 },
    connectDist: 0.94,
    waveWeight: 0.0,
    orbitWeight: 0.15,
    packetIntensity: 0.55,
    ringOpacityScale: 0.72,
    clusterRotSpeed: { x: 0.012, y: 0.065, z: 0.008 },
    baseTilt: { x: 0.32, y: 0.42, z: -0.08 },
  },
  experience: {
    desktopCluster: { x: 2.1, y: 0.08, z: -0.45 },
    mobileCluster: { x: 0.0, y: 0.25, z: -1.85 },
    desktopCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 0.8 },
    mobileCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 0.64 },
    cameraDesktop: { x: -0.15, y: 0.34, z: 6.95, lookX: 0.2, lookY: 0.02 },
    cameraMobile: { x: 0.0, y: 0.3, z: 8.0, lookX: 0.0, lookY: 0.05 },
    connectDist: 0.88,
    waveWeight: 0.0,
    orbitWeight: 1.0,
    packetIntensity: 1.0,
    ringOpacityScale: 1.15,
    clusterRotSpeed: { x: 0.02, y: 0.16, z: 0.025 },
    baseTilt: { x: 0.38, y: -0.24, z: 0.16 },
  },
  projects: {
    desktopCluster: { x: 0.85, y: -0.78, z: -1.25 },
    mobileCluster: { x: 0.0, y: -0.65, z: -2.15 },
    desktopCoreLocal: { x: 1.45, y: 1.62, z: 0.35, scale: 0.64 },
    mobileCoreLocal: { x: 0.0, y: 1.45, z: 0.15, scale: 0.52 },
    cameraDesktop: { x: 0.0, y: 0.62, z: 7.25, lookX: 0.18, lookY: -0.12 },
    cameraMobile: { x: 0.0, y: 0.55, z: 8.3, lookX: 0.0, lookY: -0.1 },
    connectDist: 0.92,
    waveWeight: 1.0,
    orbitWeight: 0.1,
    packetIntensity: 0.65,
    ringOpacityScale: 0.68,
    clusterRotSpeed: { x: 0.006, y: 0.035, z: 0.004 },
    baseTilt: { x: 0.44, y: -0.28, z: 0.05 },
  },
  certifications: {
    desktopCluster: { x: 2.08, y: 0.06, z: -0.5 },
    mobileCluster: { x: 0.0, y: 0.22, z: -1.9 },
    desktopCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 0.86 },
    mobileCoreLocal: { x: 0.0, y: 0.0, z: 0.0, scale: 0.68 },
    cameraDesktop: { x: -0.1, y: 0.18, z: 6.9, lookX: 0.22, lookY: 0.02 },
    cameraMobile: { x: 0.0, y: 0.18, z: 7.95, lookX: 0.0, lookY: 0.04 },
    connectDist: 0.95,
    waveWeight: 0.0,
    orbitWeight: 0.2,
    packetIntensity: 0.5,
    ringOpacityScale: 0.95,
    clusterRotSpeed: { x: 0.03, y: 0.095, z: -0.02 },
    baseTilt: { x: 0.22, y: 0.35, z: 0.12 },
  },
  leadership: {
    desktopCluster: { x: 0.55, y: 0.12, z: -1.55 },
    mobileCluster: { x: 0.0, y: 0.15, z: -2.25 },
    desktopCoreLocal: { x: 1.68, y: 0.72, z: 0.45, scale: 0.62 },
    mobileCoreLocal: { x: 0.0, y: 0.95, z: 0.2, scale: 0.5 },
    cameraDesktop: { x: 0.0, y: 0.24, z: 7.35, lookX: 0.1, lookY: 0.05 },
    cameraMobile: { x: 0.0, y: 0.22, z: 8.35, lookX: 0.0, lookY: 0.05 },
    connectDist: 1.02,
    waveWeight: 0.18,
    orbitWeight: 0.2,
    packetIntensity: 0.4,
    ringOpacityScale: 0.65,
    clusterRotSpeed: { x: 0.008, y: 0.03, z: 0.005 },
    baseTilt: { x: 0.18, y: -0.12, z: 0.02 },
  },
  contact: {
    desktopCluster: { x: 0.0, y: 0.18, z: -1.75 },
    mobileCluster: { x: 0.0, y: 0.2, z: -2.35 },
    desktopCoreLocal: { x: 0.0, y: 0.85, z: 0.15, scale: 0.66 },
    mobileCoreLocal: { x: 0.0, y: 0.85, z: 0.1, scale: 0.52 },
    cameraDesktop: { x: 0.0, y: 0.3, z: 7.4, lookX: 0.0, lookY: 0.08 },
    cameraMobile: { x: 0.0, y: 0.28, z: 8.4, lookX: 0.0, lookY: 0.08 },
    connectDist: 0.98,
    waveWeight: 0.12,
    orbitWeight: 0.45,
    packetIntensity: 0.6,
    ringOpacityScale: 0.82,
    clusterRotSpeed: { x: 0.01, y: 0.055, z: 0.01 },
    baseTilt: { x: 0.34, y: 0.0, z: 0.0 },
  },
};

/**
 * Shared orbital ring definitions used by both the 'experience' constellation
 * formation and the live REST API data-packet streams.
 */
export const EXPERIENCE_ORBITS = [
  { radius: 1.24, tiltX: 0.42, tiltY: 0.18, tiltZ: -0.28, speed: 0.72 },
  { radius: 1.68, tiltX: -0.36, tiltY: 0.32, tiltZ: 0.34, speed: -0.54 },
  { radius: 2.14, tiltX: 0.22, tiltY: -0.26, tiltZ: 0.18, speed: 0.41 },
  { radius: 2.62, tiltX: -0.18, tiltY: 0.14, tiltZ: -0.24, speed: -0.31 },
];

const _orbitQuatCache = EXPERIENCE_ORBITS.map((cfg) => {
  const euler = new THREE.Euler(cfg.tiltX, cfg.tiltY, cfg.tiltZ, 'XYZ');
  return new THREE.Quaternion().setFromEuler(euler);
});

const _tmpVec = new THREE.Vector3();

/**
 * Evaluates a point along one of the 4 tilted orbital rings for 'experience'.
 */
export function evaluateExperienceOrbitPoint(ringIndex, angle, out = new THREE.Vector3()) {
  const idx = ((ringIndex % EXPERIENCE_ORBITS.length) + EXPERIENCE_ORBITS.length) % EXPERIENCE_ORBITS.length;
  const { radius } = EXPERIENCE_ORBITS[idx];
  out.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  out.applyQuaternion(_orbitQuatCache[idx]);
  return out;
}

/**
 * Deterministic pseudo-random helper in [0, 1) so formations are repeatable.
 */
function seededRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Builds all 7 target formations for `maxNodes` (e.g. 200).
 * Indices 0..(maxNodes/2 - 1) form a complete balanced structure on their own
 * so mobile (<768px) can draw the first 50% of nodes via setDrawRange without
 * missing any geometric layer, ring, or facet.
 */
export function buildAllFormations(maxNodes = 200) {
  const half = Math.floor(maxNodes / 2);

  const formations = {
    home: new Float32Array(maxNodes * 3),
    about: new Float32Array(maxNodes * 3),
    experience: new Float32Array(maxNodes * 3),
    projects: new Float32Array(maxNodes * 3),
    certifications: new Float32Array(maxNodes * 3),
    leadership: new Float32Array(maxNodes * 3),
    contact: new Float32Array(maxNodes * 3),
  };

  // Precompute crystal vertices/edges for 'certifications'
  const crystalPointsPass0 = generateCrystalPass(half, 0);
  const crystalPointsPass1 = generateCrystalPass(maxNodes - half, 1);

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < maxNodes; i++) {
    const pass = i < half ? 0 : 1;
    const localIdx = pass === 0 ? i : i - half;
    const passLen = pass === 0 ? half : maxNodes - half;
    const i3 = i * 3;

    // -------------------------------------------------------------------------
    // 1. HOME: Multi-shell Synaptic AI Sphere orbiting the polyhedral core
    // -------------------------------------------------------------------------
    {
      const shell = localIdx % 2 === 0 ? 0 : 1;
      const shellIdx = Math.floor(localIdx / 2);
      const shellCount = Math.ceil(passLen / 2);
      const t = (shellIdx + 0.5) / shellCount;
      const yNorm = 1 - 2 * t;
      const radial = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = shellIdx * goldenAngle + pass * 0.85 + shell * 0.42;

      const baseR = shell === 0 ? 1.54 : 2.18;
      const harmonic =
        Math.sin(theta * 3.0 + yNorm * 2.4) * 0.11 +
        Math.cos(theta * 2.0 - yNorm * 3.1) * 0.07;
      const r = baseR + harmonic + (pass === 1 ? 0.08 : 0.0);

      formations.home[i3] = Math.cos(theta) * radial * r;
      formations.home[i3 + 1] = yNorm * r * 0.94;
      formations.home[i3 + 2] = Math.sin(theta) * radial * r;
    }

    // -------------------------------------------------------------------------
    // 2. ABOUT: 3-Layer Architectural Lattice (SUTD CSD Design + Computing + AI)
    // -------------------------------------------------------------------------
    {
      // 90% structured 3-tier grid planes + 10% vertical synaptic conduits
      const gridQuota = Math.floor(passLen * 0.9);
      if (localIdx < gridQuota) {
        const perLayer = Math.floor(gridQuota / 3);
        const layer = Math.min(2, Math.floor(localIdx / perLayer));
        const inLayer = localIdx - layer * perLayer;
        const cols = 6;
        const rows = Math.max(1, Math.ceil(perLayer / cols));
        const col = inLayer % cols;
        const row = Math.floor(inLayer / cols);

        const shift = pass === 1 ? 0.5 : 0.0;
        const nx = ((col + shift) / Math.max(1, cols - 1 + shift)) * 2 - 1;
        const nz = ((row + shift) / Math.max(1, rows - 1 + shift)) * 2 - 1;

        // Subtle courtyard opening near (0,0) on middle layer for the core
        const distCenter = Math.hypot(nx, nz);
        const pushOut = layer === 1 && distCenter < 0.48 ? 0.52 / Math.max(0.18, distCenter) : 1.0;

        const spanX = 1.82 - layer * 0.1;
        const spanZ = 1.48 - layer * 0.08;
        const yLevel = (layer - 1) * 0.92;
        const archCamber = (1 - (nx * nx + nz * nz) * 0.35) * 0.08;

        formations.about[i3] = nx * spanX * Math.min(pushOut, 1.45);
        formations.about[i3 + 1] = yLevel + archCamber;
        formations.about[i3 + 2] = nz * spanZ * Math.min(pushOut, 1.45);
      } else {
        // Vertical architectural pillar conduits linking the 3 tiers
        const pillarIdx = localIdx - gridQuota;
        const pillarCount = Math.max(1, passLen - gridQuota);
        const angle = (pillarIdx / pillarCount) * Math.PI * 2 + pass * 0.35;
        const ringR = pillarIdx % 2 === 0 ? 1.05 : 1.65;
        const yStep = ((pillarIdx % 5) / 4) * 1.84 - 0.92;

        formations.about[i3] = Math.cos(angle) * ringR;
        formations.about[i3 + 1] = yStep;
        formations.about[i3 + 2] = Math.sin(angle) * ringR * 0.85;
      }
    }

    // -------------------------------------------------------------------------
    // 3. EXPERIENCE: Concentric Tilted Orbital Data Rings (Oracle REST Streams)
    // -------------------------------------------------------------------------
    {
      const ringCounts = [18, 24, 28, 30]; // Sums to 100 per pass
      let ringIdx = 0;
      let offsetInRing = localIdx;
      for (let r = 0; r < ringCounts.length; r++) {
        const scaledCount = Math.round((ringCounts[r] / 100) * passLen);
        if (offsetInRing < scaledCount || r === ringCounts.length - 1) {
          ringIdx = r;
          const totalInThisRing = Math.max(1, r === ringCounts.length - 1 ? passLen - (localIdx - offsetInRing) : scaledCount);
          const angle =
            (offsetInRing / totalInThisRing) * Math.PI * 2 +
            (pass === 1 ? Math.PI / totalInThisRing : 0);
          evaluateExperienceOrbitPoint(ringIdx, angle, _tmpVec);
          // Subtle radial jitter on pass 1 for dual-track data bus look
          const trackOffset = pass === 1 ? (offsetInRing % 2 === 0 ? 1.035 : 0.965) : 1.0;
          formations.experience[i3] = _tmpVec.x * trackOffset;
          formations.experience[i3 + 1] = _tmpVec.y * trackOffset;
          formations.experience[i3 + 2] = _tmpVec.z * trackOffset;
          break;
        }
        offsetInRing -= scaledCount;
      }
    }

    // -------------------------------------------------------------------------
    // 4. PROJECTS: 3D Predictive Wave Surface / Analytics Matrix (Sportalytics)
    // -------------------------------------------------------------------------
    {
      const cols = 10;
      const rows = Math.max(1, Math.ceil(passLen / cols));
      const col = localIdx % cols;
      const row = Math.floor(localIdx / cols);

      const cellShift = pass === 1 ? 0.5 : 0.0;
      const nx = ((col + cellShift) / cols) * 2 - 1; // -1..1
      const nz = ((row + cellShift) / rows) * 2 - 1; // -1..1

      const worldX = nx * 3.15;
      const worldZ = nz * 2.05;
      const ridge = Math.exp(-(nx * nx * 1.1 + nz * nz * 1.4)) * 0.62;
      const wave = Math.sin(nx * 2.6) * Math.cos(nz * 2.1) * 0.36;

      formations.projects[i3] = worldX;
      formations.projects[i3 + 1] = ridge + wave - 0.15;
      formations.projects[i3 + 2] = worldZ;
    }

    // -------------------------------------------------------------------------
    // 5. CERTIFICATIONS: Crystalline Diamond / Polyhedral Constellation
    // -------------------------------------------------------------------------
    {
      const src = pass === 0 ? crystalPointsPass0 : crystalPointsPass1;
      const cIdx = (localIdx % (src.length / 3)) * 3;
      formations.certifications[i3] = src[cIdx];
      formations.certifications[i3 + 1] = src[cIdx + 1];
      formations.certifications[i3 + 2] = src[cIdx + 2];
    }

    // -------------------------------------------------------------------------
    // 6. LEADERSHIP: Expansive Horizon Starfield & Structured Command Arcs
    // -------------------------------------------------------------------------
    {
      const arcQuota = Math.floor(passLen * 0.58);
      if (localIdx < arcQuota) {
        const arcIdx = localIdx % 3;
        const inArc = Math.floor(localIdx / 3);
        const perArc = Math.max(1, Math.ceil(arcQuota / 3));
        const u = (inArc + (pass === 1 ? 0.5 : 0.2)) / perArc; // 0..1
        const spanAngle = (u - 0.5) * Math.PI * 0.92;
        const radius = 2.35 + arcIdx * 0.78;

        formations.leadership[i3] = Math.sin(spanAngle) * radius * 1.28;
        formations.leadership[i3 + 1] =
          Math.cos(spanAngle) * 0.48 - 0.55 + arcIdx * 0.34;
        formations.leadership[i3 + 2] =
          -Math.cos(spanAngle) * radius * 0.55 + (arcIdx - 1) * 0.42;
      } else {
        // Serene horizon starfield points
        const starIdx = localIdx - arcQuota;
        const s1 = seededRandom(i * 3.17 + 11.0);
        const s2 = seededRandom(i * 7.31 + 29.0);
        const s3 = seededRandom(i * 13.7 + 47.0);
        formations.leadership[i3] = (s1 - 0.5) * 7.6;
        formations.leadership[i3 + 1] = (s2 - 0.42) * 3.2 + (starIdx % 2) * 0.12;
        formations.leadership[i3 + 2] = (s3 - 0.65) * 3.4;
      }
    }

    // -------------------------------------------------------------------------
    // 7. CONTACT: Converging Beacon Rings & Calm Horizon Starfield
    // -------------------------------------------------------------------------
    {
      const beaconQuota = Math.floor(passLen * 0.68);
      if (localIdx < beaconQuota) {
        const ringCount = 4;
        const ring = localIdx % ringCount;
        const inRing = Math.floor(localIdx / ringCount);
        const perRing = Math.max(1, Math.ceil(beaconQuota / ringCount));
        const theta =
          (inRing / perRing) * Math.PI * 2 +
          ring * 0.28 +
          (pass === 1 ? Math.PI / perRing : 0);

        const radius = 1.05 + ring * 0.68;
        const yElevation = (3 - ring) * 0.26 - 0.35;

        formations.contact[i3] = Math.cos(theta) * radius * 1.15;
        formations.contact[i3 + 1] = yElevation + Math.sin(theta * 2) * 0.06;
        formations.contact[i3 + 2] = Math.sin(theta) * radius * 0.92;
      } else {
        const s1 = seededRandom(i * 5.9 + 101.0);
        const s2 = seededRandom(i * 11.3 + 211.0);
        const s3 = seededRandom(i * 17.9 + 307.0);
        formations.contact[i3] = (s1 - 0.5) * 7.8;
        formations.contact[i3 + 1] = (s2 - 0.45) * 3.4;
        formations.contact[i3 + 2] = (s3 - 0.6) * 3.6;
      }
    }
  }

  return formations;
}

/**
 * Generates crisp crystalline polyhedral vertices + interpolated edge struts
 * (nested Octahedron + Cuboctahedron crown) for the 'certifications' formation.
 */
function generateCrystalPass(count, pass) {
  const out = new Float32Array(count * 3);

  // Outer elongated diamond octahedron + mid-crown ring vertices
  const verts = [
    [0, 2.05, 0],
    [0, -2.05, 0],
    [1.68, 0.38, 0],
    [-1.68, 0.38, 0],
    [0, 0.38, 1.68],
    [0, 0.38, -1.68],
    [1.22, -0.45, 1.22],
    [-1.22, -0.45, 1.22],
    [-1.22, -0.45, -1.22],
    [1.22, -0.45, -1.22],
    // Inner jewel core vertices
    [0.78, 0.85, 0.78],
    [-0.78, 0.85, 0.78],
    [-0.78, 0.85, -0.78],
    [0.78, 0.85, -0.78],
  ];

  const edges = [
    // Upper crown facets
    [0, 2], [0, 3], [0, 4], [0, 5],
    [0, 10], [0, 11], [0, 12], [0, 13],
    // Upper girdle
    [2, 4], [4, 3], [3, 5], [5, 2],
    [10, 11], [11, 12], [12, 13], [13, 10],
    // Cross-bracing between girdle and lower pavilion
    [2, 6], [2, 9], [4, 6], [4, 7],
    [3, 7], [3, 8], [5, 8], [5, 9],
    [6, 7], [7, 8], [8, 9], [9, 6],
    // Lower pavilion apex
    [1, 6], [1, 7], [1, 8], [1, 9],
  ];

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    if (pass === 0 && i < verts.length) {
      out[i3] = verts[i][0];
      out[i3 + 1] = verts[i][1];
      out[i3 + 2] = verts[i][2];
    } else {
      const idx = pass === 0 ? i - verts.length : i;
      const edge = edges[idx % edges.length];
      const cycle = Math.floor(idx / edges.length);
      const totalCycles = Math.max(1, Math.ceil((count - (pass === 0 ? verts.length : 0)) / edges.length));
      const t = ((cycle + (pass === 1 ? 0.52 : 0.26)) / (totalCycles + 0.3));
      const clampedT = Math.min(0.92, Math.max(0.08, t));

      const a = verts[edge[0]];
      const b = verts[edge[1]];
      const scale = pass === 1 ? 1.06 : 1.0;

      out[i3] = (a[0] + (b[0] - a[0]) * clampedT) * scale;
      out[i3 + 1] = (a[1] + (b[1] - a[1]) * clampedT) * scale;
      out[i3 + 2] = (a[2] + (b[2] - a[2]) * clampedT) * scale;
    }
  }

  return out;
}
