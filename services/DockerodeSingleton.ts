import Docker from 'dockerode';

export class DockerodeSingleton {
    private static dockerodeInstance: Docker | null = null;

    private constructor() {}

    static getDockerodeInstance() {
        if (!DockerodeSingleton.dockerodeInstance) {
            this.dockerodeInstance = new Docker({ socketPath: '/var/run/docker.sock' });
        }
        return this.dockerodeInstance;
    }
}
