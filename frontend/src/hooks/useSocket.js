import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

// Keep the socket instance outside the component so it persists across re-renders
let socketInstance = null;

export const useSocket = (userId) => {
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        // Only connect if we have a logged-in user and haven't connected yet
        if (userId && !socketInstance) {
            socketInstance = io("http://localhost:8080", {
                withCredentials: true // Crucial for CORS
            });

            socketInstance.on('connect', () => {
                console.log('🟢 Connected to Socket Server');
                // Tell the backend who we are!
                socketInstance.emit('register_user', userId);
            });

            setSocket(socketInstance);
        } else if (userId && socketInstance) {
            // If already connected, just return the instance
            setSocket(socketInstance);
        }

        // We DO NOT disconnect on cleanup here, because we want the socket 
        // to stay alive as they navigate between different pages in the app.
    }, [userId]);

    return socket;
};