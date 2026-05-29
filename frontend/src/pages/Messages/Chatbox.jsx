import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

// Assuming you have the logged-in user's ID and the friend's ID as props
const ChatBox = ({ currentUserId, friendId }) => {
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");
    const [file, setFile] = useState(null);
    const socket = useRef(null);

    // 1. Setup WebSockets and Fetch History on load
    useEffect(() => {
        // Connect to Socket
        socket.current = io("http://localhost:8080", { withCredentials: true });
        
        // Register this user with the socket server
        socket.current.emit("register_user", currentUserId);

        // Listen for incoming messages
        socket.current.on(`new_message_for_${currentUserId}`, (incomingMessage) => {
            // Only add it to screen if it's from the person we are currently talking to
            if (incomingMessage.sender._id === friendId) {
                setMessages(prev => [...prev, incomingMessage]);
            }
        });

        // Fetch past history
        const fetchHistory = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/messages/history/${friendId}`, {
                    withCredentials: true 
                });
                setMessages(res.data);
            } catch (error) {
                console.error("Error fetching history:", error);
            }
        };
        fetchHistory();

        return () => socket.current.disconnect();
    }, [currentUserId, friendId]);

    // 2. Handle Sending the Message (With or Without File)
    const handleSendMessage = async (e) => {
        e.preventDefault();
        
        // Don't send if empty
        if (!text.trim() && !file) return;

        // CRITICAL: You MUST use FormData to send files
        const formData = new FormData();
        formData.append('receiverId', friendId);
        formData.append('content', text);

        if (file) {
            formData.append('attachment', file); // 'attachment' matches upload.single('attachment') in routes
            
            // Basic logic to determine file type for the database
            if (file.type.startsWith('image/')) {
                formData.append('fileType', 'image');
            } else if (file.type.startsWith('video/')) {
                formData.append('fileType', 'video');
            } else {
                formData.append('fileType', 'document');
            }
        }

        try {
            // Send the HTTP POST request to Express
            const res = await axios.post("http://localhost:8080/api/messages/send", formData, {
                withCredentials: true,
                headers: { 'Content-Type': 'multipart/form-data' } // Required for FormData
            });

            // Add our own message to the screen immediately
            setMessages(prev => [...prev, res.data]);
            
            // Clear inputs
            setText("");
            setFile(null);
        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    return (
        <div className="chat-container" style={{ border: '1px solid #ccc', padding: '20px', width: '400px' }}>
            {/* Chat History Window */}
            <div className="message-list" style={{ height: '300px', overflowY: 'scroll', marginBottom: '10px' }}>
                {messages.map((msg, index) => (
                    <div key={index} style={{ textAlign: msg.sender === currentUserId ? 'right' : 'left' }}>
                        <p><strong>{msg.sender === currentUserId ? "Me" : "Friend"}:</strong> {msg.content}</p>
                        
                        {/* If it's an image, render it! */}
                        {msg.fileType === 'image' && msg.fileUrl && (
                            <img src={msg.fileUrl} alt="attachment" style={{ maxWidth: '150px', borderRadius: '8px' }} />
                        )}
                        
                        {/* If it's a document, show a link */}
                        {msg.fileType === 'document' && msg.fileUrl && (
                            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">📄 View Document</a>
                        )}
                    </div>
                ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendMessage}>
                <input 
                    type="text" 
                    value={text} 
                    onChange={(e) => setText(e.target.value)} 
                    placeholder="Type a message..." 
                />
                
                {/* File Input */}
                <input 
                    type="file" 
                    onChange={(e) => setFile(e.target.files[0])} 
                    accept="image/*,.pdf,.doc,.docx"
                />
                
                <button type="submit">Send</button>
            </form>
        </div>
    );
};

export default ChatBox;