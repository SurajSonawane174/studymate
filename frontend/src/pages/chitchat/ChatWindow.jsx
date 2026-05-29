import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

const ENDPOINT = "http://localhost:8080"; 
let socket;

export default function ChatWindow({ chat, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const messageEndRef = useRef(null);

  useEffect(() => {
    socket = io(ENDPOINT, { withCredentials: true });
    socket.emit("setup", currentUser);
    return () => socket.disconnect(); 
  }, [currentUser]);

  useEffect(() => {
    if (!chat) return;
    fetch(`/api/chats/${chat._id}/messages`, { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        setMessages(data);
        socket.emit("join chat", chat._id); 
      })
      .catch(err => console.error(err));
  }, [chat]);

  useEffect(() => {
    socket.on("message received", (newMessageReceived) => {
      if (chat && chat._id === newMessageReceived.chat._id) {
        setMessages(prevMessages => [...prevMessages, newMessageReceived]);
      }
    });
    return () => socket.off("message received");
  }, [chat]); 

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await fetch(`/api/chats/${chat._id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ content: text })
      });
      const newMsg = await res.json();
      setMessages([...messages, newMsg]);
      setText('');
      socket.emit("new message", newMsg);
    } catch (err) {
      console.error(err);
    }
  };

  const chatName = chat.isGroupChat ? chat.chatName : chat.users.find(u => u.mis !== currentUser.mis)?.name;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* HEADER */}
      <div style={{ padding: '10px 16px', backgroundColor: '#202c33', display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#fff' }}></div>
        <div>
          <div style={{ fontWeight: '500', fontSize: '1.05rem', color: '#e9edef' }}>{chatName}</div>
          <div style={{ fontSize: '0.8rem', color: '#8696a0' }}>online</div>
        </div>
      </div>

      {/* MESSAGES AREA */}
      <div style={{ flex: 1, padding: '20px 5%', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: '#0b141a' }}>
        {messages.map((msg) => {
          const isOwnMessage = msg.sender.mis === currentUser.mis;
          return (
            <div 
              key={msg._id} 
              style={{ 
                alignSelf: isOwnMessage ? 'flex-end' : 'flex-start',
                maxWidth: '65%',
                padding: '8px 12px',
                borderRadius: '8px',
                backgroundColor: isOwnMessage ? '#005c4b' : '#202c33', // Dark green vs Dark Grey
                color: '#e9edef',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              {!isOwnMessage && chat.isGroupChat && (
                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#53bdeb', marginBottom: '4px' }}>
                  {msg.sender.name}
                </div>
              )}
              <div style={{ fontSize: '0.95rem', lineHeight: '1.4', paddingBottom: '12px' }}>
                {msg.content}
              </div>
              <div style={{ fontSize: '0.65rem', color: isOwnMessage ? '#84dfc5' : '#8696a0', position: 'absolute', bottom: '4px', right: '8px' }}>
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {isOwnMessage && <span style={{ marginLeft: '4px' }}>✓✓</span>}
              </div>
            </div>
          );
        })}
        <div ref={messageEndRef} />
      </div>

      {/* INPUT TRAY */}
      <div style={{ padding: '12px 16px', backgroundColor: '#202c33', display: 'flex' }}>
        <form onSubmit={handleSend} style={{ display: 'flex', width: '100%', gap: '12px' }}>
          <input 
            type="text" 
            placeholder="Type a message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            style={{ 
              flex: 1, padding: '12px 16px', borderRadius: '8px', border: 'none', 
              backgroundColor: '#2a3942', color: '#e9edef', outline: 'none', fontSize: '0.95rem' 
            }}
          />
          <button type="submit" style={{ 
            width: '45px', height: '45px', borderRadius: '50%', backgroundColor: 'transparent', 
            color: '#8696a0', border: 'none', cursor: 'pointer', fontSize: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            ➤
          </button>
        </form>
      </div>
    </div>
  );
}