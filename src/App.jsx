import React, { Suspense, useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { PLYLoader } from 'three/examples/jsm/loaders/PLYLoader';
import * as THREE from 'three';
import WebsiteSection from './WebsiteSection';

// ── Shaders ────────────────────────────────────────────────────────────────

const STAR_VERT = `
  attribute vec3 color;
  varying   vec3 vColor;
  void main() {
    vColor = min(color * 1.5, vec3(1.0));
    gl_PointSize = 3.0;
    vec4 mv     = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const STAR_FRAG = `
  varying vec3 vColor;
  void main() {
    vec2  uv = gl_PointCoord - 0.5;
    float r  = length(uv) * 2.0;
    float a  = 1.0 - smoothstep(0.4, 1.0, r);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor, a * 0.9);
  }
`;

// ── Galaxy point cloud ─────────────────────────────────────────────────────

function GalaxyModel({ drawFractionRef }) {
  const geom = useLoader(PLYLoader, '/model.ply');
  const pointsRef = useRef();

  const processedGeom = useMemo(() => {
    if (!geom) return null;
    const g = geom.clone();
    const pos = g.attributes.position;
    const c = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      c.x += pos.getX(i); c.y += pos.getY(i); c.z += pos.getZ(i);
    }
    c.divideScalar(pos.count);
    g.translate(-c.x, -c.y, -c.z);
    g.computeBoundingBox();
    const sz = new THREE.Vector3();
    g.boundingBox.getSize(sz);
    const s = 28 / Math.max(sz.x, sz.y, sz.z);
    g.scale(s, s, s);
    g.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    g.setDrawRange(0, 0);
    return g;
  }, [geom]);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), []);

  useFrame((_s, dt) => {
    if (!pointsRef.current) return;
    const g = pointsRef.current.geometry;
    const total = g.attributes.position.count;
    g.setDrawRange(0, Math.floor(drawFractionRef.current * total));
    pointsRef.current.rotation.y += dt * 0.08;
  });

  if (!processedGeom) return null;
  return <points ref={pointsRef} geometry={processedGeom} material={mat} />;
}

// ── Camera fly-through ─────────────────────────────────────────────────────
function CameraRig({ zoomRef, orbitRef }) {
  const { camera } = useThree();
  const travelVector = useRef(null);
  const prevEased = useRef(0);

  useFrame(() => {
    const t = zoomRef.current;

    if (!orbitRef.current) return;

    // Reset if user scrolls all the way back up
    if (t <= 0) {
      travelVector.current = null;
      prevEased.current = 0;
      return;
    }

    // On first frame of the dive, lock in the total travel vector
    if (!travelVector.current) {
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      // Total travel distance is 35 units along the initial forward direction
      travelVector.current = forward.multiplyScalar(35);
      prevEased.current = 0;
    }

    // Quadratic ease → gentle acceleration
    const eased = t * t;
    const deltaEase = eased - prevEased.current;
    prevEased.current = eased;

    // Translate BOTH camera and orbit target by the frame's delta.
    // By using deltas instead of absolute overwrites, OrbitControls keeps 
    // honoring any mouse drag the user does simultaneously!
    if (deltaEase !== 0) {
      const deltaVec = travelVector.current.clone().multiplyScalar(deltaEase);
      camera.position.add(deltaVec);
      orbitRef.current.target.add(deltaVec);
    }
  });

  return null;
}

// ── App ────────────────────────────────────────────────────────────────────

export default function App() {
  const drawFractionRef = useRef(0);
  const zoomRef = useRef(0);
  const orbitRef = useRef();

  const [titleOpacity, setTitleOpacity] = useState(1);
  const [hintOpacity, setHintOpacity] = useState(1);
  const [showWebsite, setShowWebsite] = useState(false);

  // Always start from the top on (re)load — prevent browser scroll restoration
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = y / max;

      // Phase 1 (0–25%): text fades
      setTitleOpacity(Math.max(0, 1 - p / 0.25));
      setHintOpacity(Math.max(0, 1 - p / 0.10));

      // Phase 2 (25–70%): stars reveal
      drawFractionRef.current = Math.max(0, Math.min(1, (p - 0.25) / 0.45));

      // Phase 3 (70–100%): camera dives in user's facing direction
      zoomRef.current = Math.max(0, Math.min(1, (p - 0.70) / 0.30));

      // When dive is essentially complete (≥97%), show the website section
      if (p >= 0.97) {
        setShowWebsite(true);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Fixed 3-D canvas */}
      <div className="canvas-wrap">
        <Canvas
          camera={{ position: [0, 0.8, 0.4], fov: 80 }}
          gl={{
            antialias: true,
            toneMapping: THREE.LinearToneMapping,
            toneMappingExposure: 1.0,
          }}
          dpr={[1, 2]}
        >
          <color attach="background" args={['#000000']} />

          <Suspense fallback={null}>
            <GalaxyModel drawFractionRef={drawFractionRef} />
          </Suspense>

          <CameraRig zoomRef={zoomRef} orbitRef={orbitRef} />

          <OrbitControls
            ref={orbitRef}
            makeDefault
            enableZoom={false}
            enableDamping
            dampingFactor={0.06}
            rotateSpeed={0.4}
          />
        </Canvas>
      </div>

      {/* Scroll trigger */}
      <div className="scroll-container" />

      {/* Welcome title */}
      <div className="welcome-overlay" style={{ opacity: titleOpacity }}>
        <h1 className="welcome-title">Welcome To Event Horizon</h1>
      </div>

      {/* Scroll hint */}
      <div className="scroll-hint-wrap" style={{ opacity: hintOpacity }}>
        <div className="scroll-hint">
          <span className="scroll-hint-text">scroll to venture into the unknown</span>
          <div className="scroll-arrow" />
        </div>
      </div>

      {/* Website section — fades in once galaxy dive is complete & screen is black */}
      <WebsiteSection visible={showWebsite} />
    </>
  );
}
