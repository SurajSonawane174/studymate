const Message = require('../models/Message');
const socketUtil = require('../utils/socket');
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

// Initialize Supabase (Matching your Hackathon setup)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// --- HELPER FUNCTIONS ---
// Adapted for chat attachments
const uploadToSupabase = async (file) => {
  const fileExt = path.extname(file.originalname);
  // Replaced spaces with underscores to prevent URL issues
  const safeOriginalName = file.originalname.replace(/\s+/g, '_');
  const uniqueFileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}-${safeOriginalName}`;
  
  const { error } = await supabase.storage
    .from('chat-attachments') // Ensure you have a bucket named this in Supabase
    .upload(uniqueFileName, file.buffer, { contentType: file.mimetype, upsert: false });

  if (error) throw new Error(`Supabase Upload Failed: ${error.message}`);
  
  const { data } = supabase.storage
    .from('chat-attachments')
    .getPublicUrl(uniqueFileName);
    
  return data.publicUrl;
};

// Included just in case you want to add a "Delete Message" feature later
const deleteFromSupabase = async (fileUrl) => {
  if (!fileUrl) return;
  const fileName = fileUrl.split('/').pop(); 
  const { error } = await supabase.storage.from('chat-attachments').remove([fileName]);
  if (error) console.error("Supabase Delete Error:", error.message);
};

// --- CONTROLLER FUNCTIONS ---

// 1. GET CHAT HISTORY
const getChatHistory = async (req, res) => {
    try {
        const myId = req.user._id; 
        const friendId = req.params.friendId;

        const messages = await Message.find({
            $or: [
                { sender: myId, receiver: friendId },
                { sender: friendId, receiver: myId }
            ]
        }).sort({ createdAt: 1 }); 

        res.status(200).json(messages);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error fetching chat history" });
    }
};

// 2. GET INBOX (Recent Conversations)
const getInbox = async (req, res) => {
    try {
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [{ sender: myId }, { receiver: myId }]
        })
        .populate('sender', 'username')
        .populate('receiver', 'username')
        .sort({ createdAt: -1 });

        const friendsMap = new Map();
        
        messages.forEach(msg => {
            const otherUser = msg.sender._id.toString() === myId.toString() ? msg.receiver : msg.sender;
            
            if (!friendsMap.has(otherUser._id.toString())) {
                friendsMap.set(otherUser._id.toString(), otherUser);
            }
        });

        const inboxList = Array.from(friendsMap.values());
        
        res.status(200).json(inboxList);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error fetching inbox" });
    }
};

// 3. SEND MESSAGE (With or without file)
const sendMessage = async (req, res) => {
    try {
        const { receiverId, content, fileType } = req.body;
        const senderId = req.user._id; 

        let fileUrl = null;

        // If Multer intercepted a file, use your Supabase helper
        if (req.file) {
            fileUrl = await uploadToSupabase(req.file);
        }

        // Save to MongoDB
        const newMessage = await Message.create({
            sender: senderId,
            receiver: receiverId,
            content: content || "",
            fileUrl: fileUrl, 
            fileType: fileType || 'none'
        });

        // Fetch it back to populate the sender's details for the frontend
        const populatedMessage = await Message.findById(newMessage._id).populate('sender', 'username');

        // Trigger Socket.io to update the receiver's screen
        try {
            const io = socketUtil.getIo();
            // Assuming your frontend makes the user join a room matching their DB ID
            io.emit(`new_message_for_${receiverId}`, populatedMessage); 
        } catch (socketError) {
            console.error("Socket emit error (Message was still saved):", socketError);
        }

        res.status(201).json(populatedMessage);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getChatHistory,
    getInbox,
    sendMessage
};