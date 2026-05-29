import React, { useState, useEffect } from 'react';
import ChatSidebar from './ChatSidebar';
import ChatWindow from './ChatWindow';

export default function ChatDashboard({ currentUser }) {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  useEffect(() => {
    fetch('/api/chats', { credentials: 'include' })
      .then(res => res.json())
      .then(data => setChats(data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', color: '#e9edef' }}>
      
      {/* SIDEBAR PANE */}
      <div style={{ width: '35%', borderRight: '1px solid #222d34', height: '100%', backgroundColor: '#111b21', display: 'flex', flexDirection: 'column' }}>
        <ChatSidebar 
          chats={chats} 
          setChats={setChats}
          setActiveChat={setActiveChat}
          activeChat={activeChat}
          currentUser={currentUser} 
        />
      </div>

      {/* CHAT WINDOW PANE */}
      <div style={{ flex: 1, height: '100%', backgroundColor: '#0b141a', position: 'relative' }}>
        {activeChat ? (
          <ChatWindow chat={activeChat} currentUser={currentUser} />
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#8696a0', borderBottom: '6px solid #00a884' }}>
            <h2>Select a chat to start messaging</h2>
          </div>
        )}
      </div>

    </div>
  );
}