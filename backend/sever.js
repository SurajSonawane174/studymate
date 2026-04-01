require('dotenv').config(); 
const express = require("express");
const path = require("path");
const session = require("express-session");

// 1. Import the new, stable MongoDB session store
const MongoDBStore = require('connect-mongodb-session')(session); 

const passport = require('passport');
const cors = require('cors');

const connectDb = require('./init'); 
connectDb(); 

const User = require("./models/User");
const userRoutes = require("./routes/userRoute");
const materialRoutes = require("./routes/materialRotues"); 
const hackathonRoutes = require('./routes/hackathonRoutes')
const announcementRoutes = require('./routes/announcementRoutes')
const careerRoutes = require('./routes/careerRoutes');
const scholarshipRoutes = require('./routes/scholarshipRoutes')
const moodleRoutes = require('./routes/moodleRoutes');

const app = express();
const port = 8080;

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

// 2. Configure the new Store
const store = new MongoDBStore({
  uri: process.env.MONGO_ATLAS_URL || 'mongodb://127.0.0.1:27017/majorproject',
  collection: 'sessions'
});

// Catch any database connection errors
store.on('error', function(error) {
  console.log('Session Store Error:', error);
});

// 3. Attach the store to your session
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

app.listen(port, ()=> {
    console.log(`🚀 Server running on port: ${port}`);
}); 