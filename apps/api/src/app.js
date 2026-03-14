const express = require('express');
const cors = require('cors');
const router = require('./routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/api', router);
app.use(errorHandler);

module.exports = app;
