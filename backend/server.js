const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware setup
app.use(cors()); // Enable CORS for frontend requests
app.use(bodyParser.json()); // Parse JSON bodies

// Import and use book routes
const bookRoutes = require('./routes/books');
app.use('/api/books', bookRoutes);

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Server is running on port ${PORT}`);
  console.log(`📁 Using local JSON file storage for books`);
});
