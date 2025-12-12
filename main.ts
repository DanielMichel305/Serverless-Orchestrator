import express, { Request, Response, Application } from 'express';
import { randomInt } from 'crypto';
import Docker from 'dockerode';
import path from 'path';
import fs from 'fs';
import tar from 'tar-fs';
import { NodeJsFunctionImage } from './services/imageServices/NodeJsFunctionImage';
import { FunctionImageBuilder } from './services/imageServices/FunctionImageBuilder';

const app: Application = express();
const docker = new Docker({ socketPath: '/var/run/docker.sock' });
const NETWORK_NAME = 'serverless-network';

/**
 * ?    - Implement ContainerBuilder
 * ?    - Figure out Networking
 * ?    - Implement Basic Gateway for fn Invokation
 * ?    - Move from the sampleHandler to a user submited one
 */

// Create network if it doesn't exist
async function ensureNetwork() {
    try {
        const networks = await docker.listNetworks();
        const networkExists = networks.some((net) => net.Name === NETWORK_NAME);

        if (!networkExists) {
            await docker.createNetwork({
                Name: NETWORK_NAME,
                Driver: 'bridge',
            });
            console.log(`Created network: ${NETWORK_NAME}`);
        } else {
            console.log(`Network ${NETWORK_NAME} already exists`);
        }
    } catch (err) {
        console.error('Error ensuring network:', err);
    }
}

ensureNetwork();

app.get('/', (req, res) => {
    res.end('Status OK');
});

app.get('/build/:uid/:fnid', async (req, res) => {
    try {
        const { uid, fnid } = req.params;
        const img = new NodeJsFunctionImage(uid, fnid);
        const imgBuild = await new FunctionImageBuilder(img).buildImage();

        // Follow the build progress and capture output
        await new Promise((resolve, reject) => {
            docker.modem.followProgress(imgBuild, (err, output) => {
                if (err) {
                    console.error('Build error:', err);
                    return reject(err);
                }
                // Log build output
                output.forEach((line) => {
                    if (line.stream) console.log(line.stream.trim());
                    if (line.error) console.error(line.error);
                });
                resolve(output);
            });
        });

        console.log(`Image ${img.getImageName()} built successfully`);

        const containerPort = 3000; // Default port for the function
        const hostPort = 3000 + randomInt(10000); // Random port on host

        docker
            .createContainer({
                name: `cntr-${uid}_${fnid}_${randomInt(60000)}`,
                Image: img.getImageName(),
                ExposedPorts: {
                    [`${containerPort}/tcp`]: {},
                },
                HostConfig: {
                    AutoRemove: false,
                    PortBindings: {
                        [`${containerPort}/tcp`]: [{ HostPort: `${hostPort}` }],
                    },
                    NetworkMode: NETWORK_NAME,
                },
            })
            .then(async (container) => {
                try {
                    await container.start();
                    const containerInfo = await container.inspect();
                    const containerName = containerInfo.Name.replace('/', '');
                    console.log('Container spawned successfully');
                    console.log(`Container accessible at: http://localhost:${hostPort}`);
                    console.log(`Container network address: http://${containerName}:${containerPort}`);

                    // Optional: show logs
                    const logs = await container.logs({ stdout: true, stderr: true, follow: true });
                    logs.on('data', (d) => process.stdout.write(d.toString()));
                } catch (err) {
                    console.error('Failed to start container:', err);
                }
            })
            .catch((err) => console.log(`Error launching runtime container \n[ERROR]: ${err}`));

        res.end('OK');
    } catch (error: any) {
        console.error('Build endpoint error:', error);
        res.status(500).send(`Build failed: ${error.message}`);
    }
    return;
});

app.post('/create', (req, res) => {
    res.status(501).send('ok'); //501 HTTP status stands for Not Implemented
});

app.listen('8086', () => {
    console.log('Server listening on http://localhost:8086');
});
