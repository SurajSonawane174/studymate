import React, { useState } from 'react';
// Make sure this path points correctly to your WhatsAppApp component!
import WhatsAppApp from '../WhatsAppApp';

export default function FloatingWhatsAppWidget({ currentUser }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* THE FULL-SCREEN CHAT WINDOW */}
      <div style={{
        position: 'fixed',
        top: 0,          // Anchor to top
        left: 0,         // Anchor to left
        width: '100vw',  // Take up 100% of viewport width
        height: '100vh', // Take up 100% of viewport height
        backgroundColor: '#111b21',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        // --- Adjusted Slide-up Animation Logic for Full Screen ---
        transform: isOpen ? 'translateY(0)' : 'translateY(50px)',
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)'
      }}>
        {/* Your actual Chat App goes inside here */}
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
           <WhatsAppApp currentUser={currentUser} onClose={() => setIsOpen(false)} />
        </div>
      </div>

      {/* THE FLOATING GREEN BUTTON */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '20px',
          left: '20px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: '#00a884', // WhatsApp Green
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 168, 132, 0.4)',
          // Keep zIndex higher than the chat window so it stays visible as a close button
          zIndex: 10000, 
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          transition: 'transform 0.2s ease'
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        {isOpen ? '✖' : '💬'}
      </button>
    </>
  );
}