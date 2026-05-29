import React, { useState } from 'react';

export default function ChatSidebar({ chats, setChats, setActiveChat, activeChat, currentUser }) {
  const [searchMis, setSearchMis] = useState('');

  const handleStartChat = async (e) => {
    e.preventDefault();
    if (!searchMis.trim()) return;

    try {
      const res = await fetch('/api/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ recipientMis: searchMis })
      });
      const newChat = await res.json();
      
      if (!chats.find(c => c._id === newChat._id)) {
        setChats([newChat, ...chats]);
      }
      setActiveChat(newChat);
      setSearchMis('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* SIDEBAR HEADER */}
      <div style={{ padding: '16px', backgroundColor: '#202c33', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#fff' }}></div>
        <h2 style={{ fontSize: '1.2rem', margin: 0, fontWeight: '500', color: '#e9edef' }}>Chats</h2>
      </div>

      {/* SEARCH BAR */}
      <div style={{ padding: '8px 12px', backgroundColor: '#111b21', borderBottom: '1px solid #222d34' }}>
        <form onSubmit={handleStartChat} style={{ display: 'flex' }}>
          <input 
            type="text" 
            placeholder="Search MIS or start new chat"
            value={searchMis}
            onChange={(e) => setSearchMis(e.target.value)}
            style={{ 
              width: '100%', padding: '8px 16px', borderRadius: '8px', 
              border: 'none', backgroundColor: '#202c33', color: '#e9edef', outline: 'none' 
            }}
          />
        </form>
      </div>

      {/* CHAT LIST */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {chats.map(chat => {
          const displayTitle = chat.isGroupChat ? chat.chatName : chat.users.find(u => u.mis !== currentUser.mis)?.name || "User";
          const isActive = activeChat && activeChat._id === chat._id;

          return (
            <div 
              key={chat._id}
              onClick={() => setActiveChat(chat)}
              style={{ 
                padding: '12px 16px', 
                display: 'flex', 
                gap: '14px',
                cursor: 'pointer', 
                backgroundColor: isActive ? '#2a3942' : 'transparent',
                borderBottom: '1px solid #222d34',
                transition: 'background 0.2s'
              }}
              onMouseOver={(e) => { if(!isActive) e.currentTarget.style.backgroundColor = '#202c33'; }}
              onMouseOut={(e) => { if(!isActive) e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              {/* Profile Avatar */}
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#fff', flexShrink: 0 }}></div>
              
              {/* Chat Info */}
              <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '400', fontSize: '1.05rem', color: '#e9edef', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {displayTitle}
                  </span>
                  {chat.latestMessage && (
                    <span style={{ fontSize: '0.75rem', color: '#8696a0' }}>
                      {new Date(chat.latestMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  )}
                </div>
                {chat.latestMessage && (
                   <span style={{ fontSize: '0.85rem', color: '#8696a0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                     {chat.latestMessage.content}
                   </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}