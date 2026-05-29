import React, { useState } from 'react';
import ChatDashboard from './ChatDashboard'; 

export default function FloatingChatWidget({ currentUser }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* THE SLIDING DARK WINDOW */}
      <div style={{
        position: 'fixed',
        bottom: '90px',
        right: '20px',
        width: '900px', // Wider to match the image's desktop ratio
        height: '600px',
        backgroundColor: '#111b21', // Dark background
        borderRadius: '16px',
        boxShadow: '0 15px 40px rgba(0,0,0,0.5)', 
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(40px) scale(0.95)',
        opacity: isOpen ? 1 : 0,
        pointerEvents: isOpen ? 'auto' : 'none',
        transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
        fontFamily: '"Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif'
      }}>
        <div style={{ flex: 1, overflow: 'hidden' }}>
           <ChatDashboard currentUser={currentUser} onClose={() => setIsOpen(false)} />
        </div>
      </div>

      {/* FLOATING BUTTON */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: '#00a884', // WhatsApp Green
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0, 168, 132, 0.4)',
          zIndex: 10000, 
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '30px',
          transition: 'transform 0.2s ease'
        }}
      >
        {isOpen ? '✖' : '💬'}
      </button>
    </>
  );
}