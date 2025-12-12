import { BaseFunctionImage } from './BaseFunctionImage';
import fs from 'fs';
import tar from 'tar-fs';
import { DockerodeSingleton } from '../DockerodeSingleton';

export class FunctionImageBuilder {
    constructor(private functionImage: BaseFunctionImage) {}
    async buildImage() {
        const docker = DockerodeSingleton.getDockerodeInstance();

        const imgDestPath = this.functionImage.getImageDestinationPath();
        fs.cpSync(this.functionImage.getTemplateFolderLoacation(), this.functionImage.getImageDestinationPath(), { recursive: true });
        fs.copyFileSync('./sampleHandler.js', `${this.functionImage.getImageDestinationPath()}/sampleHandler.js`);

        const tarStream = tar.pack(imgDestPath);
        const buildStream = await docker.buildImage(tarStream, { t: this.functionImage.getImageName() });
        return buildStream;
    }
}
