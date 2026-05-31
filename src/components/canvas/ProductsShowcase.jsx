import React, { useEffect, useRef, useState, Suspense, useMemo } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

gsap.registerPlugin(ScrollTrigger);

// Preload 3D GLTF assets for instant rendering
useGLTF.preload('/products/object_0.glb');
useGLTF.preload('/products/object_0 (1).glb');
useGLTF.preload('/products/object_0 (2).glb');

/* ─────────────────────────────────────────────────────────────────────────────
   PRODUCT DATA — used for BOTH 3D and 2D sections
───────────────────────────────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 0,
    brand: 'THE OBSIDIAN LINE',
    name: 'Obsidian Gold',
    tagline: 'Born from volcanic highland soil',
    origin: 'Sidama Highlands, Ethiopia',
    elev: '2,200 m ASL',
    roast: 'Dark / Bold Velvet',
    notes: 'Dark Chocolate · Honey · Caramel',
    story: 'Harvested where thin mountain air and volcanic soil create unrivalled depth. Slow-roasted in small batches until the oils bloom gold.',
    img: '/products/product1.png',
    glb: '/products/object_0.glb',
    interaction: 'mouse-track',
    accent: '#c5a158',
    accentRgb: '197,161,88',
    infoSide: 'right',
    bgBase: 'radial-gradient(ellipse 90% 80% at 50% 55%, #1c1408 0%, #0e0b07 50%, #050404 100%)',
    beamColor: 'rgba(197,161,88,0.18)',
    beamColor2: 'rgba(130,95,25,0.12)',
    glowColor: 'rgba(197,161,88,0.14)',
  },
  {
    id: 1,
    brand: 'HERITAGE COLLECTIVE',
    name: 'Abyssinian Plum',
    tagline: 'Ancient forests, extraordinary character',
    origin: 'Yirgacheffe Kochere, Ethiopia',
    elev: '1,950 m ASL',
    roast: 'Light-Medium / Silk Bloom',
    notes: 'Black Plum · Jasmine · Blueberry',
    story: 'A tribute to the ancient coffee forests of Ethiopia. Wild jasmine air and deep mineral character of highland springs, bottled as a morning ritual.',
    img: '/products/product2.png',
    glb: '/products/object_0 (1).glb',
    interaction: 'orbit-inspect',
    accent: '#9b72cf',
    accentRgb: '155,114,207',
    infoSide: 'left',
    bgBase: 'radial-gradient(ellipse 90% 80% at 50% 50%, #1b0835 0%, #0e041e 50%, #050404 100%)',
    beamColor: 'rgba(155,114,207,0.18)',
    beamColor2: 'rgba(100,50,180,0.12)',
    glowColor: 'rgba(130,80,210,0.14)',
  },
  {
    id: 2,
    brand: 'CREATORS SELECTION',
    name: 'Amber Sunrise',
    tagline: 'Warmth rising over roasted plateaus',
    origin: 'Guji Uraga, Ethiopia',
    elev: '2,100 m ASL',
    roast: 'Medium / Toasted Comfort',
    notes: 'Roasted Hazelnut · Oak · Brown Sugar',
    story: 'Like first light breaking over the Guji plateau — warm, unhurried, full of quiet complexity. A roast made for long mornings and slow reflection.',
    img: '/products/product3.png',
    glb: '/products/object_0 (2).glb',
    interaction: 'auto-spin-click',
    accent: '#d4812a',
    accentRgb: '212,129,42',
    infoSide: 'right',
    bgBase: 'radial-gradient(ellipse 90% 80% at 50% 45%, #281508 0%, #160a03 50%, #050404 100%)',
    beamColor: 'rgba(212,129,42,0.18)',
    beamColor2: 'rgba(150,75,10,0.12)',
    glowColor: 'rgba(200,100,20,0.14)',
  },
];

/* ─────────────────────────────────────────────────────────────────────────────
   ALL 6 SECTIONS — first 3 are interactive 3D, next 3 are premium 2D artwork
   Each section carries a `mode` field: '3d' or '2d'
───────────────────────────────────────────────────────────────────────────── */
const ALL_SECTIONS = [
  // 3 × 3D interactive model sections
  { ...PRODUCTS[0], sectionId: 0, mode: '3d' },
  { ...PRODUCTS[1], sectionId: 1, mode: '3d' },
  { ...PRODUCTS[2], sectionId: 2, mode: '3d' },
  // 3 × 2D premium artwork sections (same product data, different visual)
  { ...PRODUCTS[0], sectionId: 3, mode: '2d', infoSide: 'left' },
  { ...PRODUCTS[1], sectionId: 4, mode: '2d', infoSide: 'right' },
  { ...PRODUCTS[2], sectionId: 5, mode: '2d', infoSide: 'left' },
];

const TOTAL = ALL_SECTIONS.length; // 6

/* ─────────────────────────────────────────────────────────────────────────────
   CANVAS PARTICLE ENGINE
───────────────────────────────────────────────────────────────────────────── */
function ParticleCanvas({ colorIdx }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const CFG = [
      { colorFn: () => `rgba(${215 + (Math.random() * 40) | 0},${148 + (Math.random() * 45) | 0},${35 + (Math.random() * 30) | 0},`, rMax: 1.9, attract: false, count: 160 },
      { colorFn: () => Math.random() > .45 ? 'rgba(155,100,240,' : 'rgba(225,75,175,', rMax: 2.4, attract: true, count: 130 },
      { colorFn: () => `rgba(${195 + (Math.random() * 55) | 0},${75 + (Math.random() * 55) | 0},8,`, rMax: 2.1, attract: false, count: 150 },
    ];
    const cfg = CFG[colorIdx % 3];

    class P {
      constructor(boot = false) { this.reset(boot); }
      reset(boot = false) {
        this.x = Math.random() * canvas.width;
        this.y = boot ? Math.random() * canvas.height : canvas.height + 6;
        this.r = 0.5 + Math.random() * cfg.rMax;
        this.vx = (Math.random() - 0.5) * 0.38;
        this.vy = -(0.2 + Math.random() * 0.7);
        this.a = 0.12 + Math.random() * 0.48;
        this.age = 0;
        this.life = 220 + Math.random() * 280;
        this.w = Math.random() * Math.PI * 2;
      }
      update(mx, my) {
        this.age++; this.w += 0.018;
        this.x += this.vx + Math.sin(this.w) * 0.2;
        this.y += this.vy;
        const dx = mx - this.x, dy = my - this.y, d = Math.hypot(dx, dy);
        if (d < 170 && d > 0) {
          const f = (170 - d) / 170 * 1.5;
          const s = cfg.attract ? 1 : -1;
          this.x += (dx / d) * f * s; this.y += (dy / d) * f * s;
        }
        if (this.age >= this.life || this.y < -8 || this.x < -8 || this.x > canvas.width + 8) this.reset();
      }
      draw() {
        const fade = Math.min(1, (this.life - this.age) / 70, this.age / 25);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `${cfg.colorFn()}${this.a * fade})`;
        ctx.shadowBlur = (colorIdx % 3 === 1 && this.r > 1.4) ? 9 : (colorIdx % 3 === 2 && this.r > 1.3) ? 5 : 0;
        ctx.shadowColor = colorIdx % 3 === 1 ? 'rgba(155,100,240,0.5)' : 'rgba(212,129,42,0.4)';
        ctx.fill();
      }
    }

    const particles = Array.from({ length: cfg.count }, () => new P(true));
    let mx = canvas.width / 2, my = canvas.height / 2;
    const onMouse = e => { mx = e.clientX; my = e.clientY; };
    window.addEventListener('mousemove', onMouse);
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => { p.update(mx, my); p.draw(); });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('mousemove', onMouse); };
  }, [colorIdx]);

  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 4 }} />;
}

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION BACKGROUND with animated spotlight beams
───────────────────────────────────────────────────────────────────────────── */
function Background({ p }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 1,
      background: p.bgBase,
    }}>
      {/* Primary spotlight beam */}
      <div style={{
        position: 'absolute', top: '-15%', left: '50%',
        width: '42vw', height: '115vh',
        background: `conic-gradient(from -12deg at 50% 0%, transparent 0%, ${p.beamColor} 35%, transparent 65%)`,
        transform: 'translateX(-50%)',
        transformOrigin: '50% 0%',
        filter: 'blur(42px)',
        animation: `beam0 9s ease-in-out infinite`,
        mixBlendMode: 'screen',
      }} />
      {/* Secondary beam */}
      <div style={{
        position: 'absolute', top: '-15%', left: '32%',
        width: '34vw', height: '95vh',
        background: `conic-gradient(from -8deg at 50% 0%, transparent 0%, ${p.beamColor2} 28%, transparent 58%)`,
        transformOrigin: '50% 0%',
        filter: 'blur(55px)',
        animation: `beam1 13s ease-in-out infinite`,
        mixBlendMode: 'screen',
      }} />
      {/* Central glow */}
      <div style={{
        position: 'absolute', top: '8%', left: '50%',
        transform: 'translateX(-50%)',
        width: '60vw', height: '60vh',
        background: `radial-gradient(ellipse, ${p.glowColor} 0%, transparent 72%)`,
        filter: 'blur(52px)',
        animation: 'glowBreath 5s ease-in-out infinite',
      }} />
      {/* Floor glow */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '38vh',
        background: `linear-gradient(to top, ${p.glowColor.replace('0.14', '0.09')} 0%, transparent 100%)`,
        filter: 'blur(22px)',
      }} />
      {/* Ethiopian pattern – Abyssinian Plum only */}
      {p.id === 1 && (
        <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.05, pointerEvents: 'none' }}>
          <defs>
            <pattern id={`ethpat-${p.sectionId}`} x="0" y="0" width="72" height="72" patternUnits="userSpaceOnUse">
              <polygon points="36,4 68,22 68,50 36,68 4,50 4,22" fill="none" stroke="white" strokeWidth="0.7" />
              <line x1="36" y1="4" x2="36" y2="68" stroke="white" strokeWidth="0.35" />
              <line x1="4" y1="22" x2="68" y2="50" stroke="white" strokeWidth="0.35" />
              <line x1="68" y1="22" x2="4" y2="50" stroke="white" strokeWidth="0.35" />
              <circle cx="36" cy="36" r="7" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#ethpat-${p.sectionId})`} />
        </svg>
      )}
      {/* Sunrise glow – Amber Sunrise only */}
      {p.id === 2 && (
        <div style={{
          position: 'absolute', bottom: '-8%', left: '-5%', right: '-5%',
          height: '52vh',
          background: 'radial-gradient(ellipse 80% 70% at 50% 100%, rgba(212,100,20,0.16) 0%, transparent 72%)',
          filter: 'blur(28px)',
          animation: 'sunPulse 6s ease-in-out infinite',
        }} />
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   INTERACTIVE 3D MODEL COMPONENTS
───────────────────────────────────────────────────────────────────────────── */
function ModelViewer({ glbUrl, accentColorRgb, interactionType }) {
  const isOrbit = interactionType === 'orbit-inspect';

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', cursor: isOrbit ? 'grab' : 'default' }}>
      <Canvas camera={{ position: [0, 0, 4.5], fov: 40 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={1.2} />
        <directionalLight position={[0, 5, 2]} intensity={2.0} />
        <directionalLight position={[-4, 2, -3]} intensity={1.5} color="#ffffff" />
        <directionalLight position={[4, 2, -3]} intensity={1.5} color="#ffffff" />
        {interactionType !== 'auto-spin-click' && (
          <pointLight position={[0, 0, -2]} intensity={3.5} distance={6} color={`rgb(${accentColorRgb})`} />
        )}
        <Suspense fallback={null}>
          <Float
            speed={interactionType === 'auto-spin-click' ? 1.0 : 1.5}
            floatIntensity={0.25}
            rotationIntensity={0.1}
          >
            <InteractiveModel url={glbUrl} interactionType={interactionType} accentColorRgb={accentColorRgb} />
          </Float>
        </Suspense>
        {isOrbit && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 4}
            maxPolarAngle={Math.PI / 1.5}
          />
        )}
      </Canvas>
    </div>
  );
}

function InteractiveModel({ url, interactionType, accentColorRgb }) {
  const { scene } = useGLTF(url);
  const meshRef = useRef();
  const lightRef = useRef();
  const clonedScene = useMemo(() => scene.clone(), [scene]);
  const spinVelocityRef = useRef(0);
  const spinAngleRef = useRef(0);

  const handleClick = (e) => {
    e.stopPropagation();
    if (interactionType === 'auto-spin-click') {
      spinVelocityRef.current = 15.0;
    }
  };

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.getElapsedTime();

    if (interactionType === 'mouse-track') {
      const { x, y } = state.pointer;
      meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, x * 0.45, 0.08);
      meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, -y * 0.35, 0.08);
    } else if (interactionType === 'orbit-inspect') {
      meshRef.current.rotation.y += 0.004;
    } else if (interactionType === 'auto-spin-click') {
      spinVelocityRef.current *= 0.95;
      spinAngleRef.current += spinVelocityRef.current * 0.01;
      const autoSpinAngle = t * 0.45;
      meshRef.current.rotation.y = autoSpinAngle + spinAngleRef.current;
      meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.05;

      if (lightRef.current) {
        lightRef.current.intensity = 3.5 + spinVelocityRef.current * 0.6;
      }
    }
  });

  return (
    <group>
      <primitive
        ref={meshRef}
        object={clonedScene}
        scale={2.1}
        position={[0, -0.4, 0]}
        onClick={handleClick}
      />
      {interactionType === 'auto-spin-click' && (
        <pointLight
          ref={lightRef}
          position={[0, 0, -2]}
          intensity={3.5}
          distance={6}
          color={`rgb(${accentColorRgb})`}
        />
      )}
    </group>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PREMIUM 2D ARTWORK VISUAL
───────────────────────────────────────────────────────────────────────────── */
function TwoDVisual({ sec }) {
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Spotlight beam – rises from top */}
      <div style={{
        position: 'absolute', top: '-25%', left: '50%', transform: 'translateX(-50%)',
        width: '90%', height: '150%',
        background: `radial-gradient(ellipse at top, rgba(${sec.accentRgb},0.35) 0%, transparent 65%)`,
        filter: 'blur(32px)', pointerEvents: 'none', zIndex: 0,
        animation: 'glowBreath 5s ease-in-out infinite',
      }} />

      {/* Side accent halo */}
      <div style={{
        position: 'absolute', inset: '-10%',
        background: `radial-gradient(ellipse 70% 80% at 50% 50%, rgba(${sec.accentRgb},0.18) 0%, transparent 70%)`,
        filter: 'blur(20px)', pointerEvents: 'none', zIndex: 0,
      }} />

      {/* Floor reflection glow */}
      <div style={{
        position: 'absolute', bottom: '-10%', left: '5%', right: '5%', height: '22%',
        background: `radial-gradient(ellipse, rgba(${sec.accentRgb},0.7) 0%, transparent 75%)`,
        filter: 'blur(16px)', zIndex: 0,
      }} />

      {/* Package image */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <img
          src={sec.img}
          alt={sec.name}
          style={{
            width: '100%',
            height: 'auto',
            objectFit: 'contain',
            display: 'block',
            filter: `drop-shadow(0 24px 48px rgba(0,0,0,0.85)) drop-shadow(0 0 40px rgba(${sec.accentRgb},0.55)) drop-shadow(0 0 80px rgba(${sec.accentRgb},0.25))`,
            animation: 'productFloat 7s ease-in-out infinite',
          }}
        />
        {/* Accent rim-light overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: `radial-gradient(ellipse at 30% 20%, rgba(${sec.accentRgb},0.1) 0%, rgba(255,255,255,0.04) 40%, transparent 70%)`,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
        }} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MODE BADGE — replaces the toggle, shows current mode permanently
───────────────────────────────────────────────────────────────────────────── */
function ModeBadge({ sec }) {
  const is3D = sec.mode === '3d';
  return (
    <div style={{
      position: 'absolute', top: '-3.2rem', left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(5,3,3,0.7)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      padding: '5px 16px', borderRadius: '2rem',
      border: `1px solid rgba(${sec.accentRgb},0.38)`,
      display: 'flex', alignItems: 'center', gap: '8px',
      fontFamily: 'var(--font-sans)', fontSize: '0.6rem', fontWeight: 700,
      letterSpacing: '0.15em', textTransform: 'uppercase',
      color: sec.accent,
      boxShadow: `0 0 18px rgba(${sec.accentRgb},0.18)`,
      whiteSpace: 'nowrap',
      zIndex: 25,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: sec.accent,
        boxShadow: `0 0 6px ${sec.accent}`,
        animation: 'pulse 2s ease-in-out infinite',
        flexShrink: 0,
      }} />
      {is3D ? '3D Interactive' : '2D Package Art'}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   MAIN COMPONENT — 6 sections (3×3D then 3×2D)
───────────────────────────────────────────────────────────────────────────── */
export default function ProductsShowcase() {
  const wrapperRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // Ref arrays (one per section)
  const sectionRefs = useRef(Array.from({ length: TOTAL }, () => React.createRef()));
  const bgRefs      = useRef(Array.from({ length: TOTAL }, () => React.createRef()));
  const imgRefs     = useRef(Array.from({ length: TOTAL }, () => React.createRef()));
  const infoRefs    = useRef(Array.from({ length: TOTAL }, () => React.createRef()));

  /* ── GSAP SCROLL TRIGGERS ─────────────────────────────────────────────── */
  useGSAP(() => {
    ALL_SECTIONS.forEach((sec, idx) => {
      const section = sectionRefs.current[idx].current;
      const bg      = bgRefs.current[idx].current;
      const img     = imgRefs.current[idx].current;
      const info    = infoRefs.current[idx].current;
      if (!section) return;

      // 1. Background fade-in
      gsap.fromTo(bg,
        { opacity: 0 },
        { opacity: 1, scrollTrigger: { trigger: section, start: 'top 75%', end: 'top 20%', scrub: true } }
      );

      // 2. Product visual — zoom + rotate + parallax
      const rotateDir = sec.infoSide === 'right' ? 30 : -30;
      gsap.fromTo(img,
        { y: 120, scale: 0.78, rotateY: rotateDir, opacity: 0.3 },
        {
          y: -60, scale: 1.15, rotateY: -rotateDir * 0.15, opacity: 1,
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
        }
      );

      // 3. Info panel staggered reveal
      if (info && info.children && info.children[0]) {
        gsap.fromTo(info.children[0].children,
          { y: 35, opacity: 0, filter: 'blur(8px)' },
          {
            y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.75, stagger: 0.08, ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none reverse' }
          }
        );
      }

      // 4. Sync nav HUD with visible section
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => { if (self.isActive) setActiveIdx(idx); }
      });
    });
  }, { scope: wrapperRef });

  /* ── SMOOTH SCROLL TO SECTION ─────────────────────────────────────────── */
  const jumpTo = (idx) => {
    const el = sectionRefs.current[idx].current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
  };

  const activeSec = ALL_SECTIONS[activeIdx];

  return (
    <div ref={wrapperRef} className="products-wrapper" style={{ width: '100%', position: 'relative' }}>

      {/* ── PROGRESS BAR ──────────────────────────────────────────────────── */}
      <div style={{ position: 'fixed', top: '80px', left: 0, right: 0, height: '2px', background: 'rgba(255,255,255,0.05)', zIndex: 100 }}>
        {ALL_SECTIONS.map((sec, i) => (
          <div key={i} style={{
            position: 'absolute', top: 0,
            left: `${i * (100 / TOTAL)}%`,
            width: `${activeIdx >= i ? (100 / TOTAL) : 0}%`,
            height: '100%',
            background: sec.accent,
            transition: 'width 0.5s ease',
            boxShadow: `0 0 8px ${sec.accent}`,
          }} />
        ))}
      </div>

      {/* ── SECTION COUNTER ───────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIdx}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.4 }}
          style={{ position: 'fixed', top: 'calc(80px + 2rem)', left: '3rem', zIndex: 20, pointerEvents: 'none' }}
        >
          <div style={{ fontFamily: 'var(--font-sans)', fontSize: '0.62rem', letterSpacing: '0.38em', textTransform: 'uppercase', color: activeSec.accent, marginBottom: '4px' }}>
            {String(activeIdx + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>
            {activeSec.name} · {activeSec.mode === '3d' ? '3D Space' : '2D Art'}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* ── DIVIDER BANNER between 3D and 2D blocks ──────────────────────── */}
      {/* This is rendered as a static element positioned in the DOM between section 3 and 4 */}

      {/* ── NAV DOTS ──────────────────────────────────────────────────────── */}
      <div style={{
        position: 'fixed', bottom: '2.2rem', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: '0.6rem', alignItems: 'center', zIndex: 20,
        background: 'rgba(5,3,3,0.55)', backdropFilter: 'blur(12px)',
        padding: '8px 14px', borderRadius: '2rem',
        border: '1px solid rgba(255,255,255,0.06)',
      }}>
        {/* 3D group label */}
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.48rem', letterSpacing: '0.2em',
          textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', paddingRight: '4px',
        }}>3D</span>

        {ALL_SECTIONS.slice(0, 3).map((sec, i) => (
          <button
            key={i}
            onClick={() => jumpTo(i)}
            title={`${sec.name} 3D`}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}
          >
            <div style={{
              width: activeIdx === i ? 22 : 5,
              height: 2, borderRadius: 2,
              background: activeIdx === i ? sec.accent : 'rgba(255,255,255,0.18)',
              transition: 'width 0.55s cubic-bezier(0.25,1,0.5,1), background 0.35s',
              boxShadow: activeIdx === i ? `0 0 8px ${sec.accent}` : 'none',
            }} />
          </button>
        ))}

        {/* Divider */}
        <div style={{ width: 1, height: 14, background: 'rgba(255,255,255,0.12)', margin: '0 4px' }} />

        {/* 2D group label */}
        <span style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.48rem', letterSpacing: '0.2em',
          textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)', paddingRight: '4px',
        }}>2D</span>

        {ALL_SECTIONS.slice(3).map((sec, i) => {
          const realIdx = i + 3;
          return (
            <button
              key={realIdx}
              onClick={() => jumpTo(realIdx)}
              title={`${sec.name} 2D`}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px' }}
            >
              <div style={{
                width: activeIdx === realIdx ? 22 : 5,
                height: 2, borderRadius: 2,
                background: activeIdx === realIdx ? sec.accent : 'rgba(255,255,255,0.18)',
                transition: 'width 0.55s cubic-bezier(0.25,1,0.5,1), background 0.35s',
                boxShadow: activeIdx === realIdx ? `0 0 8px ${sec.accent}` : 'none',
              }} />
            </button>
          );
        })}

        {activeIdx !== undefined && (
          <motion.span
            key={activeIdx}
            initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 0.4 }}
            style={{ fontFamily: 'var(--font-sans)', fontSize: '0.48rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: activeSec.accent, whiteSpace: 'nowrap', marginLeft: '6px' }}
          >
            {activeSec.mode === '3d' ? '3D' : '2D'} · {activeSec.name}
          </motion.span>
        )}
      </div>

      {/* ── SCROLL HINT ───────────────────────────────────────────────────── */}
      <motion.div
        animate={{ opacity: activeIdx === 0 ? 1 : 0 }}
        transition={{ duration: 0.55 }}
        style={{ position: 'fixed', bottom: '2.5rem', right: '2.8rem', zIndex: 20, pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
      >
        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.58rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)' }}>Scroll</span>
        <div style={{ width: 1, height: 44, background: 'linear-gradient(to bottom, rgba(255,255,255,0.45) 0%, transparent 100%)', animation: 'scrollLine 1.9s ease-in-out infinite' }} />
      </motion.div>

      {/* ── 6 PRODUCT SECTIONS ────────────────────────────────────────────── */}
      {ALL_SECTIONS.map((sec, i) => {
        const isRight = sec.infoSide === 'right';
        const is3D    = sec.mode === '3d';

        // Show a transition banner before the first 2D section
        const showDivider = i === 3;

        return (
          <React.Fragment key={`${sec.sectionId}`}>
            {showDivider && (
              <div style={{
                position: 'relative', width: '100%',
                padding: '5rem 0',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column', gap: '1.2rem',
                background: 'linear-gradient(to bottom, #050404 0%, #0a0608 50%, #050404 100%)',
                overflow: 'hidden',
              }}>
                {/* decorative line */}
                <div style={{ width: '60vw', height: 1, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.15), transparent)' }} />
                <div style={{
                  fontFamily: 'var(--font-sans)', fontSize: '0.6rem', letterSpacing: '0.42em',
                  textTransform: 'uppercase', color: 'rgba(255,255,255,0.22)',
                }}>
                  Package Artwork Collection
                </div>
                <div style={{
                  fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.4rem,2.5vw,2.4rem)', fontWeight: 300,
                  color: 'rgba(255,255,255,0.72)', textAlign: 'center', letterSpacing: '0.04em',
                }}>
                  The 2D Design Series
                </div>
                <div style={{ width: '60vw', height: 1, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.15), transparent)' }} />
              </div>
            )}

            <section
              ref={sectionRefs.current[i]}
              style={{
                position: 'relative', width: '100%', minHeight: '100vh',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                overflow: 'hidden', background: '#050404', perspective: '1200px',
              }}
            >
              {/* Background */}
              <div ref={bgRefs.current[i]} style={{ position: 'absolute', inset: 0, zIndex: 1, willChange: 'opacity' }}>
                <Background p={sec} />
              </div>

              {/* Particle system */}
              <ParticleCanvas colorIdx={sec.id} />

              {/* Content row — alternating layout */}
              <div style={{
                position: 'relative', zIndex: 6,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '90vw', maxWidth: 1340,
                flexDirection: isRight ? 'row' : 'row-reverse',
                gap: 'clamp(28px, 5vw, 80px)',
                padding: '120px 0 80px 0',
              }}>

                {/* ── VISUAL COLUMN ────────────────────────────────────────── */}
                <div
                  ref={imgRefs.current[i]}
                  style={{ flex: '0 0 auto', width: 'clamp(210px, 25vw, 390px)', transformStyle: 'preserve-3d', willChange: 'transform, opacity', position: 'relative' }}
                >
                  {/* Mode badge (read-only, no toggle) */}
                  <ModeBadge sec={sec} />

                  {/* Ambient glow puddle beneath product */}
                  <div style={{
                    position: 'absolute', bottom: '-14%', left: '8%', right: '8%', height: '28%',
                    background: `radial-gradient(ellipse, rgba(${sec.accentRgb},0.6) 0%, transparent 72%)`,
                    filter: 'blur(16px)', zIndex: -1,
                  }} />

                  {/* 3D or 2D content */}
                  {is3D ? (
                    <div style={{
                      width: '100%', aspectRatio: '3/4', position: 'relative',
                      filter: `drop-shadow(0 28px 60px rgba(0,0,0,0.9)) drop-shadow(0 0 50px rgba(${sec.accentRgb},0.4))`,
                    }}>
                      <ModelViewer glbUrl={sec.glb} accentColorRgb={sec.accentRgb} interactionType={sec.interaction} />
                    </div>
                  ) : (
                    <TwoDVisual sec={sec} />
                  )}
                </div>

                {/* ── INFO PANEL ───────────────────────────────────────────── */}
                <div
                  ref={infoRefs.current[i]}
                  style={{ flex: '0 0 auto', width: 'clamp(270px, 30vw, 440px)', willChange: 'transform, opacity' }}
                >
                  <div style={{
                    background: 'rgba(5,3,3,0.62)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)',
                    borderRadius: '1.6rem', padding: 'clamp(1.6rem, 2.8vw, 2.5rem)',
                    borderLeft: isRight ? `2px solid rgba(${sec.accentRgb},0.55)` : 'none',
                    borderRight: isRight ? 'none' : `2px solid rgba(${sec.accentRgb},0.55)`,
                    borderTop: `1px solid rgba(${sec.accentRgb},0.14)`,
                    boxShadow: `0 32px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)`,
                  }}>
                    {/* Mode label in card */}
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: '6px',
                      background: `rgba(${sec.accentRgb},0.1)`, borderRadius: '1rem',
                      padding: '3px 10px', marginBottom: '0.75rem',
                      border: `1px solid rgba(${sec.accentRgb},0.22)`,
                    }}>
                      <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.55rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: sec.accent }}>
                        {is3D ? '⬡ 3D Interactive' : '◈ 2D Artwork'}
                      </span>
                    </div>

                    <span style={{ display: 'block', fontFamily: 'var(--font-sans)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.38em', textTransform: 'uppercase', color: sec.accent, marginBottom: '0.65rem' }}>
                      {sec.brand}
                    </span>
                    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem,3.2vw,3.4rem)', lineHeight: 1.05, fontWeight: 300, color: '#fff', marginBottom: '0.4rem', textShadow: `0 2px 24px rgba(${sec.accentRgb},0.28)` }}>
                      {sec.name}
                    </h2>
                    <p style={{ fontFamily: 'var(--font-serif)', fontSize: '0.95rem', fontStyle: 'italic', color: `rgba(${sec.accentRgb},0.7)`, marginBottom: '1.1rem' }}>
                      {sec.tagline}
                    </p>
                    <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', lineHeight: 1.88, color: 'rgba(238,235,232,0.68)', marginBottom: '1.5rem' }}>
                      {is3D
                        ? sec.story
                        : `Experience ${sec.name} through the lens of artisanal design — every line, texture, and colour tells the story of ${sec.origin.split(',')[0]}'s finest harvest.`}
                    </p>
                    <div style={{ borderTop: `1px solid rgba(${sec.accentRgb},0.18)`, paddingTop: '1.1rem', marginBottom: '1.6rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {[['Origin', sec.origin], ['Elevation', sec.elev], ['Roast', sec.roast], ['Notes', sec.notes]].map(([label, val]) => (
                        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: '0.78rem', fontFamily: 'var(--font-sans)' }}>
                          <span style={{ opacity: 0.36, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</span>
                          <span style={{ color: sec.accent, fontWeight: 600, fontSize: '0.76rem' }}>{val}</span>
                        </div>
                      ))}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.04, y: -3, boxShadow: `0 18px 45px rgba(${sec.accentRgb},0.45)` }}
                      whileTap={{ scale: 0.97 }}
                      style={{
                        background: sec.accent, color: '#040202', border: 'none',
                        padding: '0.92rem 0', borderRadius: '2rem',
                        fontFamily: 'var(--font-sans)', fontSize: '0.76rem', fontWeight: 700,
                        letterSpacing: '0.2em', textTransform: 'uppercase',
                        cursor: 'pointer', width: '100%',
                        boxShadow: `0 8px 24px rgba(0,0,0,0.4), 0 0 20px rgba(${sec.accentRgb},0.28)`,
                        transition: 'box-shadow 0.3s',
                      }}
                    >
                      Reserve — {sec.name}
                    </motion.button>
                  </div>
                </div>

              </div>
            </section>
          </React.Fragment>
        );
      })}

      {/* ── GLOBAL KEYFRAMES ──────────────────────────────────────────────── */}
      <style>{`
        @keyframes productFloat {
          0%,100%{ transform:translateY(0px); }
          50%     { transform:translateY(-18px); }
        }
        @keyframes scrollLine {
          0%,100%{ transform:scaleY(1);opacity:0.45; }
          50%    { transform:scaleY(1.18);opacity:1; }
        }
        @keyframes glowBreath {
          0%,100%{ opacity:0.65; transform:translateX(-50%) scale(1); }
          50%    { opacity:1;    transform:translateX(-50%) scale(1.1); }
        }
        @keyframes sunPulse {
          0%,100%{ opacity:0.65; }
          50%    { opacity:1; }
        }
        @keyframes beam0 {
          0%,100%{ transform:translateX(-50%) rotate(-10deg); opacity:0.8; }
          50%    { transform:translateX(-50%) rotate(10deg);  opacity:1; }
        }
        @keyframes beam1 {
          0%,100%{ transform:rotate(8deg);  opacity:0.55; }
          50%    { transform:rotate(-12deg); opacity:0.85; }
        }
        @keyframes pulse {
          0%,100%{ opacity:1; transform:scale(1); }
          50%    { opacity:0.5; transform:scale(0.7); }
        }
      `}</style>

    </div>
  );
}
