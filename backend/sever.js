require('dotenv').config(); 
const express = require("express");
const path = require("path");
const session = require("express-session");

// --- 1. NEW: Import http and socket.io ---
const http = require('http');
const { Server } = require('socket.io');

const MongoDBStore = require('connect-mongodb-session')(session); 
const passport = require('passport');
const cors = require('cors');

const connectDb = require('./init'); 
connectDb(); 

const User = require("./models/User");
const userRoutes = require("./routes/userRoute");
const materialRoutes = require("./routes/materialRotues"); 
const hackathonRoutes = require('./routes/hackathonRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const careerRoutes = require('./routes/careerRoutes');
const scholarshipRoutes = require('./routes/scholarshipRoutes');
const moodleRoutes = require('./routes/moodleRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
// --- 2. NEW: Import your chat routes ---
const chatRoutes = require('./routes/chatRoutes'); 

const app = express();
const port = process.env.PORT || 8080;

app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true,               
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.urlencoded({extended: true})); 
app.use(express.json()); 
app.use(express.static("public"));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const store = new MongoDBStore({
  uri: process.env.MONGO_ATLAS_URL || 'mongodb://127.0.0.1:27017/majorproject',
  collection: 'sessions'
});

store.on('error', function(error) {
  console.log('Session Store Error:', error);
});

const sessionConfig = {
    store: store, 
    secret: process.env.SECRET || 'thisshouldbeabettersecret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false, 
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7, 
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

app.use(session(sessionConfig));

// --- PASSPORT SETUP ---
app.use(passport.initialize());
app.use(passport.session());

passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser()); 
passport.deserializeUser(User.deserializeUser()); 

// --- ROUTES ---
app.use("/api/user", userRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/hackathons", hackathonRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/careers", careerRoutes);
app.use("/api/scholarships", scholarshipRoutes);
app.use('/api/moodle', moodleRoutes);
app.use('/api/notifications', notificationRoutes);
// --- 3. NEW: Mount the chat API ---
app.use('/api/chats', chatRoutes);


// --- 4. NEW: Create HTTP Server and bind Express to it ---
const server = http.createServer(app);

// --- 5. NEW: Initialize Socket.io with the HTTP Server ---
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: "http://localhost:5173", // Matching your React Vite port
    credentials: true,
  }
});

// --- 6. NEW: Real-Time Socket Logic ---
io.on('connection', (socket) => {
  console.log('⚡ A user connected to Socket.io');

  // Setup: User joins a personal room based on their database _id
  socket.on('setup', (userData) => {
    socket.join(userData._id);
    socket.emit('connected');
    console.log(`User ${userData.mis} setup their socket connection.`);
  });

  // Join Chat: User enters a specific conversation thread
  socket.on('join chat', (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat room: ${chatId}`);
  });

  // New Message: Broadcast to everyone in the chat except the sender
  socket.on('new message', (newMessageReceived) => {
    let chat = newMessageReceived.chat;

    if (!chat.users) return console.log('chat.users not defined');

    chat.users.forEach(user => {
      // Don't send the notification back to the person who just sent the message
      if (user._id === newMessageReceived.sender._id) return;
      
      socket.in(user._id).emit('message received', newMessageReceived);
    });
  });

  // Clean up
  socket.on('disconnect', () => {
    console.log('🔌 USER DISCONNECTED');
  });
});

// --- 7. MODIFIED: Use server.listen instead of app.listen ---
server.listen(port, () => {
    console.log(`✅ Server (and Socket.io) running on port: ${port}`);
});