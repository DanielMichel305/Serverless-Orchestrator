const express = require('express');
const handler = require('./handler.js').handler();

const httpServer = express();

httpServer.get('/invoke', (req, res) => {
    handler();
});

httpServer.listen('8081');
