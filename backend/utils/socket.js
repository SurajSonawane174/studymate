const Message = require('../models/Message'); // Import the schema
let io;

// This Map links a student's MIS to their active Socket connection.
// Key: mis (String), Value: socketId (String)
const userSocketMap = new Map();

module.exports = {
    init: (httpServer) => {
        const { Server } = require('socket.io');
        
        io = new Server(httpServer, {
            cors: {
                origin: ["http://localhost:5173", "http://localhost:3000"], 
                credentials: true
            }
        });

        io.on('connection', (socket) => {
            console.log('⚡ New Client Connected:', socket.id);

            // Register user using their MIS number
            socket.on('register_user', (mis) => {
                userSocketMap.set(mis, socket.id);
                console.log(`👤 User MIS ${mis} mapped to socket ${socket.id}`);
            });

            // Join a Group/Forum Room
            socket.on('join_room', (roomId) => {
                socket.join(roomId);
                console.log(`👥 Socket ${socket.id} joined room ${roomId}`);
            });

            // Handle sending a message
            socket.on('send_message', async (data) => {
                // Expected data payload: { senderMis, senderName, receiverMis, roomId, text }
                try {
                    // Save to MongoDB first
                    const newMessage = await Message.create(data);

                    if (data.roomId) {
                        // Group/Forum message: Broadcast to the room
                        io.to(data.roomId).emit('receive_message', newMessage);
                    } else if (data.receiverMis) {
                        // Private message: Send to specific user via their MIS
                        const receiverSocketId = userSocketMap.get(data.receiverMis);
                        
                        // Send to the receiver if they are online
                        if (receiverSocketId) {
                            io.to(receiverSocketId).emit('receive_message', newMessage);
                        }
                        // Send it back to the sender so it shows up in their UI immediately
                        socket.emit('receive_message', newMessage); 
                    }
                } catch (err) {
                    console.error("Error saving message:", err);
                }
            });

            // Cleanup when tab closes
            socket.on('disconnect', () => {
                console.log('🔴 Client Disconnected:', socket.id);
                for (let [mis, socketId] of userSocketMap.entries()) {
                    if (socketId === socket.id) {
                        userSocketMap.delete(mis);
                        break;
                    }
                }
            });
        });

        return io;
    },

    // Get the IO instance to broadcast to everyone globally
    getIO: () => {
        if (!io) throw new Error("Socket.io is not initialized!");
        return io;
    },

    // Get a specific user's socket ID by their MIS
    getSocketId: (mis) => {
        return userSocketMap.get(mis);
    }
};