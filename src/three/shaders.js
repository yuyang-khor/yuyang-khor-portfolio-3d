import * as THREE from 'three';

/**
 * Color & opacity palettes for live dark/light theme synchronization.
 * Dark mode uses luminous mint-teal, cyan, and warm gold with AdditiveBlending.
 * Light mode switches to NormalBlending with crisp deep teal, ocean blue,
 * warm amber, and architectural slate lines over #f8fafc / #f6f9fc.
 */
export const THEME_PALETTES = {
  dark: {
    blending: THREE.AdditiveBlending,
    isLight: 0.0,
    primary: new THREE.Color('#72dfca'),
    secondary: new THREE.Color('#38bdf8'),
    highlight: new THREE.Color('#f59e0b'),
    lineBase: new THREE.Color('#4fd1c5'),
    lineAccent: new THREE.Color('#38bdf8'),
    wireOuter: new THREE.Color('#72dfca'),
    wireInner: new THREE.Color('#38bdf8'),
    ringPrimary: new THREE.Color('#72dfca'),
    ringSecondary: new THREE.Color('#38bdf8'),
    ringCardinal: new THREE.Color('#f59e0b'),
    haloColor: new THREE.Color('#2dd4bf'),
    nodeOpacity: 0.95,
    lineOpacity: 0.36,
    packetOpacity: 0.95,
    wireOuterOpacity: 0.44,
    wireSubOpacity: 0.16,
    wireInnerOpacity: 0.72,
    shellOpacity: 0.34,
    innerCrystalOpacity: 0.62,
    ringOpacity: 0.34,
    haloOpacity: 0.19,
    ambientOpacity: 0.38,
  },
  light: {
    blending: THREE.NormalBlending,
    isLight: 1.0,
    primary: new THREE.Color('#0d9488'),
    secondary: new THREE.Color('#0284c7'),
    highlight: new THREE.Color('#d97706'),
    lineBase: new THREE.Color('#334155'),
    lineAccent: new THREE.Color('#0284c7'),
    wireOuter: new THREE.Color('#0d9488'),
    wireInner: new THREE.Color('#0284c7'),
    ringPrimary: new THREE.Color('#0d9488'),
    ringSecondary: new THREE.Color('#334155'),
    ringCardinal: new THREE.Color('#0284c7'),
    haloColor: new THREE.Color('#0d9488'),
    nodeOpacity: 0.88,
    lineOpacity: 0.27,
    packetOpacity: 0.9,
    wireOuterOpacity: 0.48,
    wireSubOpacity: 0.18,
    wireInnerOpacity: 0.68,
    shellOpacity: 0.22,
    innerCrystalOpacity: 0.42,
    ringOpacity: 0.32,
    haloOpacity: 0.08,
    ambientOpacity: 0.28,
  },
};

/**
 * Procedural GLSL Point shader for the AI Neural Constellation nodes.
 * Zero external textures required (0ms load). Renders anti-aliased glowing
 * synaptic spheres in dark mode and crisp CAD-like precision nodes in light mode.
 */
export function createNodeShaderMaterial(initialPalette, pixelRatio) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: initialPalette.blending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uBaseSize: { value: 19.0 },
      uColorPrimary: { value: initialPalette.primary.clone() },
      uColorSecondary: { value: initialPalette.secondary.clone() },
      uColorHighlight: { value: initialPalette.highlight.clone() },
      uOpacity: { value: initialPalette.nodeOpacity },
      uIsLight: { value: initialPalette.isLight },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aColorRole;
      attribute float aPhase;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uBaseSize;

      varying float vColorRole;
      varying float vPulse;
      varying float vDepthFade;

      void main() {
        vColorRole = aColorRole;
        float pulse = 0.88 + 0.12 * sin(uTime * 1.9 + aPhase);
        vPulse = pulse;

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(1.2, -mvPosition.z);

        // Subtle atmospheric depth attenuation
        vDepthFade = clamp(9.5 / (dist + 2.4), 0.35, 1.08);

        gl_PointSize = uBaseSize * aScale * pulse * uPixelRatio * (4.6 / dist);
        gl_PointSize = clamp(gl_PointSize, 2.0, 48.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      uniform vec3 uColorHighlight;
      uniform float uOpacity;
      uniform float uIsLight;

      varying float vColorRole;
      varying float vPulse;
      varying float vDepthFade;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv) * 2.0; // 0 at center, 1 at edge
        if (d > 1.0) discard;

        // Blend node palette role: 0 -> primary, 0.5 -> secondary, 1.0 -> warm highlight
        vec3 baseCol = mix(uColorPrimary, uColorSecondary, smoothstep(0.0, 0.58, vColorRole));
        baseCol = mix(baseCol, uColorHighlight, smoothstep(0.72, 0.98, vColorRole));

        // Dark mode: luminous core + soft exponential synaptic halo
        float coreDark = smoothstep(0.46, 0.06, d);
        float haloDark = exp(-d * 3.6) * 0.68 * (1.0 - smoothstep(0.65, 1.0, d));
        float alphaDark = clamp(coreDark + haloDark, 0.0, 1.0);
        vec3 colDark = mix(baseCol, vec3(1.0), coreDark * 0.38);

        // Light mode: crisp anti-aliased solid dot + subtle precision outer CAD ring
        float coreLight = smoothstep(0.54, 0.34, d);
        float ringLight = smoothstep(0.86, 0.74, d) * smoothstep(0.58, 0.70, d) * 0.42;
        float alphaLight = clamp(coreLight + ringLight, 0.0, 1.0);
        vec3 colLight = baseCol;

        vec3 finalColor = mix(colDark, colLight, uIsLight);
        float finalAlpha = mix(alphaDark, alphaLight, uIsLight) * uOpacity * vDepthFade * vPulse;

        gl_FragColor = vec4(finalColor, finalAlpha);
      }
    `,
  });
}

/**
 * Procedural GLSL Point shader for pulsing orbital/API data-packet streams
 * and ambient depth starfield particles.
 */
export function createPacketShaderMaterial(initialPalette, pixelRatio, baseSize = 22.0) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: initialPalette.blending,
    uniforms: {
      uPixelRatio: { value: pixelRatio },
      uBaseSize: { value: baseSize },
      uColorA: { value: initialPalette.highlight.clone() },
      uColorB: { value: initialPalette.secondary.clone() },
      uOpacity: { value: initialPalette.packetOpacity },
      uIsLight: { value: initialPalette.isLight },
    },
    vertexShader: /* glsl */ `
      attribute float aScale;
      attribute float aMix;

      uniform float uPixelRatio;
      uniform float uBaseSize;

      varying float vMix;

      void main() {
        vMix = aMix;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float dist = max(1.2, -mvPosition.z);
        gl_PointSize = clamp(uBaseSize * aScale * uPixelRatio * (4.5 / dist), 1.5, 42.0);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      uniform float uIsLight;

      varying float vMix;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv) * 2.0;
        if (d > 1.0) discard;

        vec3 col = mix(uColorA, uColorB, vMix);
        float darkShape = smoothstep(0.42, 0.04, d) + exp(-d * 3.8) * 0.65 * (1.0 - d);
        float lightShape = smoothstep(0.56, 0.30, d);

        vec3 outCol = mix(mix(col, vec3(1.0), smoothstep(0.32, 0.0, d) * 0.45), col, uIsLight);
        float outAlpha = clamp(mix(darkShape, lightShape, uIsLight), 0.0, 1.0) * uOpacity;

        gl_FragColor = vec4(outCol, outAlpha);
      }
    `,
  });
}

/**
 * Procedural Fresnel & analytical scan-band shader for the nested geometric core
 * (inner glowing Octahedron crystal & outer Fresnel Icosahedron shield).
 */
export function createFresnelCoreMaterial(initialPalette, options = {}) {
  const {
    fresnelPower = 2.4,
    baseFill = 0.14,
    opacity = initialPalette.shellOpacity,
    doubleSided = true,
  } = options;

  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: doubleSided ? THREE.DoubleSide : THREE.FrontSide,
    blending: initialPalette.blending,
    uniforms: {
      uTime: { value: 0 },
      uColorInner: { value: initialPalette.primary.clone() },
      uColorRim: { value: initialPalette.secondary.clone() },
      uOpacity: { value: opacity },
      uFresnelPower: { value: fresnelPower },
      uBaseFill: { value: baseFill },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      void main() {
        vLocalPos = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorInner;
      uniform vec3 uColorRim;
      uniform float uOpacity;
      uniform float uFresnelPower;
      uniform float uBaseFill;

      varying vec3 vNormalView;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      void main() {
        float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, uFresnelPower);

        // Subtle architectural scan wave moving vertically across the core facets
        float scan = 0.86 + 0.14 * sin(vLocalPos.y * 7.5 - uTime * 1.65);

        vec3 color = mix(uColorInner, uColorRim, clamp(fresnel * 1.25, 0.0, 1.0));
        float alpha = (uBaseFill + fresnel * (1.0 - uBaseFill)) * uOpacity * scan;

        gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
      }
    `,
  });
}

/**
 * Pure procedural soft radial aura billboard behind the polyhedral core.
 */
export function createHaloPlaneMaterial(initialPalette) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: initialPalette.blending,
    uniforms: {
      uColor: { value: initialPalette.haloColor.clone() },
      uOpacity: { value: initialPalette.haloOpacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;

      void main() {
        float r = length(vUv - vec2(0.5)) * 2.0;
        if (r > 1.0) discard;
        float glow = pow(1.0 - r, 3.0);
        gl_FragColor = vec4(uColor, glow * uOpacity);
      }
    `,
  });
}

/**
 * Custom GLSL shader for live proximate LineSegments connecting constellation
 * nodes. Uses per-vertex alpha fade so connections dissolve seamlessly in BOTH
 * AdditiveBlending (dark mode) and NormalBlending (light mode over #f8fafc).
 */
export function createSynapseLineMaterial(initialPalette) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: initialPalette.blending,
    uniforms: {
      uColorBase: { value: initialPalette.lineBase.clone() },
      uColorAccent: { value: initialPalette.lineAccent.clone() },
      uOpacity: { value: initialPalette.lineOpacity },
    },
    vertexShader: /* glsl */ `
      attribute float aAlpha;
      attribute float aMix;

      varying float vAlpha;
      varying float vMix;

      void main() {
        vAlpha = aAlpha;
        vMix = aMix;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColorBase;
      uniform vec3 uColorAccent;
      uniform float uOpacity;

      varying float vAlpha;
      varying float vMix;

      void main() {
        vec3 col = mix(uColorBase, uColorAccent, vMix);
        gl_FragColor = vec4(col, clamp(vAlpha * uOpacity, 0.0, 1.0));
      }
    `,
  });
}
