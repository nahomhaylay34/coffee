import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

const ScrollSequence = ({ basePath, basePaths, framesPerPart = 240, frameCount, triggerSelector }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [images, setImages] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [progress, setProgress] = useState(0);

  const totalFrames = basePaths ? basePaths.length * framesPerPart : frameCount;

  // Preload images
  useEffect(() => {
    let loadedCount = 0;
    const loadedImages = [];

    const preloadImages = () => {
      if (basePaths) {
        for (let p = 0; p < basePaths.length; p++) {
          for (let i = 1; i <= framesPerPart; i++) {
            const img = new Image();
            const frameIndex = String(i).padStart(3, '0');
            img.src = `${basePaths[p]}/ezgif-frame-${frameIndex}.jpg`;
            img.onload = () => handleLoad(img);
            img.onerror = () => handleLoad(img); // Still count on error
            loadedImages.push(img);
          }
        }
      } else {
        // Use the provided frameCount exactly
        for (let i = 1; i <= frameCount; i++) {
          const img = new Image();
          const frameIndex = String(i).padStart(3, '0');
          img.src = `${basePath}/ezgif-frame-${frameIndex}.jpg`;
          img.onload = () => handleLoad(img);
          img.onerror = () => handleLoad(img);
          loadedImages.push(img);
        }
      }

      function handleLoad(img) {
        loadedCount++;
        setProgress(Math.round((loadedCount / totalFrames) * 100));
        if (loadedCount === totalFrames) {
          setIsLoaded(true);
        }
      }
      setImages(loadedImages);
    };

    preloadImages();
  }, [basePath, basePaths, framesPerPart, frameCount, totalFrames]);

  // Optimized render function
  const render = (index, canvas, imageData) => {
    if (!canvas || !imageData || imageData.length === 0) return;
    const context = canvas.getContext('2d', { alpha: false }); // Optimization: no alpha
    const img = imageData[Math.floor(index)];
    
    if (img && img.complete) {
      const { width: canvasWidth, height: canvasHeight } = canvas;
      const imgAspect = img.width / img.height;
      const canvasAspect = canvasWidth / canvasHeight;
      
      let drawWidth, drawHeight, offsetX, offsetY;

      if (canvasAspect > imgAspect) {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgAspect;
        offsetX = 0;
        offsetY = -(drawHeight - canvasHeight) / 2;
      } else {
        drawWidth = canvasHeight * imgAspect;
        drawHeight = canvasHeight;
        offsetX = -(drawWidth - canvasWidth) / 2;
        offsetY = 0;
      }

      context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }
  };

  useGSAP(() => {
    if (!isLoaded || images.length === 0) return;

    const canvas = canvasRef.current;
    
    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      
      // Re-render current position on resize
      if (stRef.current) {
        const frame = Math.floor(stRef.current.progress * (totalFrames - 1));
        render(frame, canvas, images);
      } else {
        render(0, canvas, images);
      }
    };

    const stRef = { current: null };

    // ScrollTrigger for scrubbing
    stRef.current = ScrollTrigger.create({
      trigger: triggerSelector,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0, // Instant scrub for 1:1 synchronization
      onUpdate: (self) => {
        const frame = Math.floor(self.progress * (totalFrames - 1));
        render(frame, canvas, images);
      }
    });

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // Immediate initial frame
    render(0, canvas, images);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (stRef.current) stRef.current.kill();
    };
  }, [isLoaded, images, triggerSelector, totalFrames]);

  return (
    <div 
      ref={containerRef}
      className="scroll-sequence-outer"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: isLoaded ? 1 : 0,
        transition: 'opacity 1s ease-in-out',
        background: '#0c0a09'
      }}
    >
      {!isLoaded && (
        <div style={{
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)',
          color: 'var(--accent-color)',
          fontFamily: 'var(--font-sans)',
          textAlign: 'center'
        }}>
          <div className="loader-spinner" style={{ 
            width: '40px', 
            height: '40px', 
            border: '2px solid rgba(166, 124, 82, 0.2)', 
            borderTopColor: 'var(--accent-color)', 
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1.5rem'
          }} />
          <p style={{ letterSpacing: '0.2em', fontSize: '0.7rem', opacity: 0.8 }}>ENRICHING THE BEANS...</p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', fontWeight: 600 }}>{progress}%</p>
        </div>
      )}
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ScrollSequence;
