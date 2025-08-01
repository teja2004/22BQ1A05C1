const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./db');
const loggerMiddleware = require('./logger');

const urlRoutes = require('./routes/urlRoutes');
const redirectRoutes = require('./routes/redirectRoutes');

const app = express();
const PORT = 5000;

connectDB();

app.use(cors()); 
app.use(bodyParser.json()); 
app.set('trust proxy', true); 
app.use(loggerMiddleware);

app.use('/', urlRoutes);

app.use('/', redirectRoutes);



app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});