const express = require('express');
const handler = require('./handler.js');

const httpServer = express();
console.log('[INITING...]');

httpServer.get('/invoke', (req, res) => {
    handler();
});

httpServer.listen('8081', () => {
    console.log('awaiting function invokation!');
});
