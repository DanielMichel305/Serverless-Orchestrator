const express = require('express');
const { randomInt } = require('crypto');
const Docker = require('dockerode');
const path = require('path');
const fs = require('fs');

const app = express();
const docker = new Docker({ socketPath: '/var/run/docker.sock' });

app.get('/', (req, res) => {
    res.end('Status OK');
});

app.get('/invoke/:uid/:fnid', (req, res) => {
    const containerFunctionPath = path.resolve(__dirname, '../../../function_registry', userId, functionId);

    const handlerPath = path.join(containerFunctionPath, 'handler.js');
    if (!fs.existsSync(handlerPath) || !fs.statSync(handlerPath).isFile()) {
        throw new Error(`handler.js not found at: ${handlerPath}`);
    }

    const hostBasePath = process.env.HOST_FUNCTION_REGISTRY_PATH || path.resolve(process.cwd(), 'function_registry');
    const hostFunctionPath = path.join(hostBasePath, userId, functionId).replace(/\\/g, '/');

    docker
        .createContainer({
            name: `${userId}_${functionId}_${randomInt(60000)}`,
            Image: 'node:20-alpine',
            WorkingDir: '/usr/src/function',
            Cmd: ['node', 'handler.js'],
            HostConfig: {
                AutoRemove: false,
                Binds: [`${hostFunctionPath}:/usr/src/function:ro`],
            },
        })
        .then(async (container) => {
            try {
                await container.start();
                console.log('Container spawned successfully');

                // Optional: show logs
                const logs = await container.logs({ stdout: true, stderr: true, follow: true });
                logs.on('data', (d) => process.stdout.write(d.toString()));
            } catch (err) {
                console.error('Failed to start container:', err);
            }
        })
        .catch((err) => console.log(`Error launching runtime container \n[ERROR]: ${err}`));
});

app.post('/create', (req, res) => {
    res.status(501).send('ok'); //501 HTTP status stands for Not Implemented
});

app.listen('8086', () => {
    console.log('Server listening on http://localhost:8086');
});
