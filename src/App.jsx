import React, { useState } from 'react';
import SmoothScroll from './components/layout/SmoothScroll';
import { motion } from 'framer-motion';
import ScrollSequence from './components/canvas/ScrollSequence';
import Navbar from './components/layout/Navbar';
import ProductsShowcase from './components/canvas/ProductsShowcase';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [view, setView] = useState('story'); // 'story' or 'products'

  const handleViewChange = (newView) => {
    if (newView === view) return;

    gsap.to('body', {
      opacity: 0,
      duration: 0.45,
      ease: 'power2.inOut',
      onComplete: () => {
        // Destruct and clear previous ScrollTriggers BEFORE mounting the new view
        ScrollTrigger.getAll().forEach(trigger => trigger.kill());

        setView(newView);
        
        // Instant top-of-viewport reset
        window.scrollTo(0, 0);
        
        setTimeout(() => {
          ScrollTrigger.refresh();
          // Fade back in
          gsap.to('body', { 
            opacity: 1, 
            duration: 0.45, 
            ease: 'power2.inOut' 
          });
        }, 120);
      }
    });
  };

  useGSAP(() => {
    if (view !== 'story') return;

    // Background Sequences Overlay Stacking
    const sequences = gsap.utils.toArray('.sequence-container');
    
    sequences.forEach((seq, i) => {
      if (i > 0) {
        gsap.fromTo(seq, { opacity: 0 }, {
          opacity: 1,
          scrollTrigger: {
            trigger: `#trigger-${i + 1}`,
            start: 'top 80%',
            end: 'top 20%',
            scrub: true,
          }
        });
      }
    });

    // Elegant Text Animations
    gsap.utils.toArray('.story-text').forEach(text => {
      gsap.from(text, {
        y: 80,
        opacity: 0,
        filter: 'blur(10px)',
        duration: 2.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: text,
          start: "top 85%",
          toggleActions: "play none none reverse"
        }
      });
    });

    // Parallax on text elements
    gsap.utils.toArray('.story-text-inner').forEach(inner => {
      gsap.to(inner, {
        y: -50,
        ease: "none",
        scrollTrigger: {
          trigger: inner,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    });
  }, [view]);

  return (
    <SmoothScroll>
      {/* Sticky Premium Navigation Bar */}
      <Navbar currentView={view} onViewChange={handleViewChange} />

      {view === 'story' ? (
        <>
          <div className="sequence-container" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', zIndex: 1 }}>
            <ScrollSequence 
              basePaths={["/assets/part1", "/assets/part2", "/assets/part3"]} 
              framesPerPart={240} 
              triggerSelector="#main-scroll-area" 
            />
          </div>

          <main id="main-scroll-area" style={{ position: 'relative', zIndex: 10, background: 'transparent', paddingTop: '80px' }}>
            
            {/* TRIGGER 1: Covers Hero and Discovery */}
            <div id="trigger-1" style={{ minHeight: '500vh' }}>
              {/* Section 1: Hero */}
              <section id="chapter-1" className="story-section" style={{ height: '250vh', minHeight: '250vh' }}>
                <div className="story-content" style={{ justifyContent: 'flex-end', paddingRight: 0 }}>
                  <div className="story-text glass story-text-inner" style={{ padding: '3rem', borderRadius: '1.5rem 0 0 1.5rem', maxWidth: '700px', textAlign: 'right', borderRight: 'none' }}>
                    <p className="section-subtitle">THE HIGHLANDS</p>
                    <h1 className="section-title">This is Where <br/><span className="text-accent italic">It All Begins</span></h1>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', opacity: 0.9 }}>
                      In the misty highlands of Ethiopia, a young shepherd named Kaldi leads his flock across rolling green mountains. This is where the story of coffee began.
                    </p>
                  </div>
                </div>
              </section>

              {/* Section 2: Discovery */}
              <section id="chapter-2" className="story-section" style={{ height: '250vh', minHeight: '250vh' }}>
                <div className="story-content" style={{ justifyContent: 'flex-start' }}>
                  <div className="story-text glass story-text-inner" style={{ padding: '3rem', borderRadius: '1.5rem', maxWidth: '550px' }}>
                    <p className="section-subtitle">THE DISCOVERY</p>
                    <h2 className="section-title">A Curious <br/><span className="text-accent italic">Moment</span></h2>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', opacity: 0.9 }}>
                      As the sun rises, one of Kaldi’s goats strays toward a bush heavy with bright red cherries. The goat eats them, and soon, it springs to life with a sudden burst of energy. Kaldi watches, puzzled.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* TRIGGER 2: Covers Curiosity/Revelation (Replaced Vitality) */}
            <div id="trigger-2" style={{ minHeight: '250vh' }}>
              {/* Section 3: Curiosity */}
              <section id="chapter-3" className="story-section" style={{ height: '250vh', minHeight: '250vh' }}>
                <div className="story-content" style={{ justifyContent: 'flex-end', paddingRight: 0 }}>
                  <div className="story-text glass story-text-inner" style={{ padding: '3rem', borderRadius: '1.5rem 0 0 1.5rem', maxWidth: '550px', textAlign: 'right', borderRight: 'none' }}>
                    <p className="section-subtitle">THE REVELATION</p>
                    <h2 className="section-title">Curiosity <br/><span className="text-accent italic">Leads</span></h2>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', opacity: 0.9 }}>
                      Compelled by what he’s seen, Kaldi kneels beside the plant, picking the cherries one by one. He knows there is a deeper meaning waiting to be found.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            {/* TRIGGER 3: Covers Conflict and Resolution */}
            <div id="trigger-3" style={{ minHeight: '1000vh', paddingTop: '10vh' }}>
              {/* Section 4: Conflict */}
              <section id="chapter-4" className="story-section" style={{ height: '500vh', minHeight: '500vh' }}>
                <div className="story-content" style={{ justifyContent: 'flex-end', paddingRight: 0, alignItems: 'flex-end' }}>
                  <div className="story-text glass story-text-inner" style={{ padding: '3rem', borderRadius: '1.5rem 0 0 1.5rem', maxWidth: '700px', textAlign: 'right', borderRight: 'none', marginBottom: '15vh' }}>
                    <p className="section-subtitle">THE REJECTION</p>
                    <h2 className="section-title">Rejected, <br/><span className="text-accent italic">Then Transformed</span></h2>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', opacity: 0.9 }}>
                      Kaldi brings the cherries to a monastery, but the monks dismiss them. They toss the cherries into a fire, but as the beans roast, a rich aroma rises, filling the air with possibility.
                    </p>
                  </div>
                </div>
              </section>
              {/* Section 6: Resolution */}
              <section id="chapter-6" className="story-section" style={{ height: '500vh', minHeight: '500vh' }}>
                <div className="story-content" style={{ justifyContent: 'center' }}>
                  <div className="story-text glass story-text-inner" style={{ padding: '3.5rem', borderRadius: '2rem', maxWidth: '800px', textAlign: 'center' }}>
                    <p className="section-subtitle">THE AWAKENING</p>
                    <h2 className="section-title">The First <br/><span className="text-accent italic">Cup</span></h2>
                    <p style={{ fontSize: '1.25rem', lineHeight: '1.8', opacity: 0.9 }}>
                      Inspired by the aroma, the monks brew the roasted beans, and as they sip, a sense of focus and calm washes over them. In that moment, coffee was born, a gift from a shepherd in Ethiopia to the world.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05, backgroundColor: 'rgba(74, 46, 27, 0.15)' }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleViewChange('products')}
                      className="glass"
                      style={{
                        marginTop: '3.5rem',
                        padding: '1.2rem 3.5rem',
                        fontSize: '1.1rem',
                        color: 'white',
                        cursor: 'pointer',
                        border: '1px solid var(--accent-color)',
                        background: 'transparent',
                        textTransform: 'uppercase',
                        letterSpacing: '2px',
                        fontFamily: 'var(--font-sans)',
                        fontWeight: '500'
                      }}
                    >
                      Explore The Products
                    </motion.button>
                  </div>
                </div>
              </section>
            </div>

            {/* Footer */}
            <footer className="container" style={{ padding: '6rem 0', opacity: 0.5, borderTop: '1px solid var(--glass-border)', background: '#0c0a09' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p>&copy; 2026 Ethiopian Coffee Legend Co.</p>
                <div style={{ display: 'flex', gap: '2.5rem', fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>
                  <span style={{ cursor: 'pointer', transition: 'color 0.3s' }}>Instagram</span>
                  <span style={{ cursor: 'pointer', transition: 'color 0.3s' }}>History</span>
                  <span style={{ cursor: 'pointer', transition: 'color 0.3s' }}>Sustainability</span>
                </div>
              </div>
            </footer>
          </main>
        </>
      ) : (
        <div style={{ paddingTop: '80px' }}>
          <ProductsShowcase />
        </div>
      )}
    </SmoothScroll>
  );
}

export default App;

