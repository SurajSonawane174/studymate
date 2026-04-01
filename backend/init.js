const mongoose = require('mongoose');

// const MONGO_URI = "mongodb+srv://surajsonawanecse174_db_user:x4J2FSkkZPsckCQ9@cluster0.aigezkt.mongodb.net/studymate?retryWrites=true&w=majority";
const MONGO_URI = "mongodb+srv://surajsonawanecse174_db_user:x4J2FSkkZPsckCQ9@cluster0.aigezkt.mongodb.net/studymate?retryWrites=true&w=majority";
const connectDb = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("✅ Connected to MongoDB.");
    } catch (error) {
        console.error("❌ db not connected:", error);
    }
};

module.exports = connectDb;