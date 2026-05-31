import React from 'react';
import { motion } from 'framer-motion';

export default function Navbar({ currentView, onViewChange }) {
  return (
    <header 
      className="glass"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '80px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 4%',
        zIndex: 1000,
        borderBottom: '1px solid var(--glass-border)',
        background: 'rgba(12, 10, 9, 0.65)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
    >
      {/* Left: Products Showcase Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', flex: '1' }}>
        <motion.button
          onClick={() => onViewChange('products')}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          style={{
            background: currentView === 'products' ? 'rgba(166, 124, 82, 0.15)' : 'transparent',
            border: currentView === 'products' ? '1px solid var(--accent-color)' : '1px solid rgba(255, 255, 255, 0.1)',
            padding: '0.6rem 1.6rem',
            borderRadius: '2rem',
            color: 'white',
            fontSize: '0.85rem',
            fontWeight: '600',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.3s ease',
          }}
        >
          <span style={{ 
            width: '6px', 
            height: '6px', 
            borderRadius: '50%', 
            background: currentView === 'products' ? 'var(--accent-color)' : 'rgba(255,255,255,0.4)',
            display: 'inline-block',
            boxShadow: currentView === 'products' ? '0 0 8px var(--accent-color)' : 'none'
          }} />
          Products
        </motion.button>
      </div>

      {/* Center: Brand Logo */}
      <div 
        onClick={() => onViewChange('story')}
        style={{ 
          cursor: 'pointer', 
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <span style={{ 
          fontFamily: 'var(--font-serif)', 
          fontSize: '1.6rem', 
          fontWeight: '300', 
          letterSpacing: '0.3em',
          color: 'var(--text-color)',
          textShadow: '0 2px 4px rgba(0,0,0,0.5)'
        }}>
          KÄLDI & CO.
        </span>
        <span style={{ 
          fontFamily: 'var(--font-sans)', 
          fontSize: '0.55rem', 
          letterSpacing: '0.4em', 
          opacity: 0.5,
          marginTop: '2px',
          textTransform: 'uppercase'
        }}>
          Ethiopian Heritage
        </span>
      </div>

      {/* Right: Legend & Sourcing / Reserve */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '2.5rem', flex: '1' }}>
        <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <span 
            onClick={() => onViewChange('story')}
            style={{ 
              fontFamily: 'var(--font-sans)', 
              fontSize: '0.85rem', 
              fontWeight: '500',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer', 
              opacity: currentView === 'story' ? 1 : 0.6,
              transition: 'opacity 0.3s ease',
              position: 'relative'
            }}
          >
            The Legend
            {currentView === 'story' && (
              <motion.div 
                layoutId="nav-underline"
                style={{ 
                  position: 'absolute', 
                  bottom: '-6px', 
                  left: 0, 
                  width: '100%', 
                  height: '2px', 
                  background: 'var(--accent-color)' 
                }} 
              />
            )}
          </span>
          <span 
            onClick={() => onViewChange('products')}
            style={{ 
              fontFamily: 'var(--font-sans)', 
              fontSize: '0.85rem', 
              fontWeight: '500',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer', 
              opacity: currentView === 'products' ? 1 : 0.6,
              transition: 'opacity 0.3s ease',
              position: 'relative',
              display: 'none' // Hidden by default, let Navbar be simple and clean
            }}
          >
            Showcase
          </span>
        </nav>

        <motion.button
          whileHover={{ scale: 1.03, backgroundColor: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onViewChange('products')}
          style={{
            background: 'transparent',
            border: '1px solid rgba(166, 124, 82, 0.4)',
            padding: '0.6rem 1.6rem',
            borderRadius: '2rem',
            color: 'white',
            fontSize: '0.8rem',
            fontWeight: '600',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            transition: 'all 0.3s ease',
          }}
        >
          Reserve Collection
        </motion.button>
      </div>
    </header>
  );
}
