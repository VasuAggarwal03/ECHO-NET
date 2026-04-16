const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const messageRoutes = require('./routes/messageRoutes');
const pollRoutes = require('./routes/pollRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const meetRoutes = require('./routes/meetRoutes');
const awardRoutes = require('./routes/awardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/echonet')
.then(() => console.log('MongoDB successfully connected'))
.catch((err) => console.log('MongoDB connection error: ', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/polls', pollRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/meets', meetRoutes);
app.use('/api/awards', awardRoutes);
app.use('/api/notifications', notificationRoutes);

// Health Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Echonet API is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
