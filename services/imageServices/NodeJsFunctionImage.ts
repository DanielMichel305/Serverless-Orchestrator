import { BaseFunctionImage } from './BaseFunctionImage';
import data from '../../watchdog-config.json';

export class NodeJsFunctionImage extends BaseFunctionImage {
    private templateFolderLocation: string;
    constructor(ownerUserId: string, functionImageId: string) {
        super(ownerUserId, functionImageId);
        this.templateFolderLocation = data.nodeTemplateFolder;
    }
    getTemplateFolderLoacation(): string {
        return this.templateFolderLocation;
    }
}
