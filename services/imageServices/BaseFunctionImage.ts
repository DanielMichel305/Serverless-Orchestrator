import * as path from 'path';
import data from '../../watchdog-config.json';

export abstract class BaseFunctionImage {
    private imageName: string;
    private imageDestPath: string;
    constructor(
        private ownerUserId: string,
        private functionImageId: string
    ) {
        //! This calls the image img_node_* in a base class (delegate to sub class )
        this.imageName = `img_node_${this.ownerUserId}_${this.functionImageId}:latest`;
        this.imageDestPath = path.join(data.functionRegistryLocation, `${this.ownerUserId}`, `${this.functionImageId}`);
    }

    abstract getTemplateFolderLoacation();

    getImageName(): string {
        return this.imageName;
    }

    getImageDestinationPath(): string {
        return this.imageDestPath;
    }
}
