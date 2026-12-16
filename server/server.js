const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const teamRoutes = require('./routes/teamRoutes');
const studentRoutes = require('./routes/studentRoutes');
const adminReportRoutes = require('./routes/adminReportRoutes');
const studentPortalRoutes = require('./routes/studentPortalRoutes');

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/admin', adminAuthRoutes);
app.use('/api/admin', adminReportRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/student-portal', studentPortalRoutes);

app.get('/', (req, res) => {
  res.send('Incubation Daily Report Portal API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
