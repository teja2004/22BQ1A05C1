const mongoose = require('mongoose');
const MONGODB_URI = 'mongodb://localhost:27017/url_shortener'; 

const connectDB = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log('MongoDB connected successfully.');
    } catch (error) {
        console.error('Database connection failed:', error.message);
        process.exit(1); 
    }
};

module.exports = connectDB;