import {
    Block,
    Dimension,
    Entity,
    EntityQueryOptions,
    ScriptEventCommandMessageAfterEvent,
    ScriptEventSource,
    world
} from "@minecraft/server";

export class Command {
    private id: string;
    private hasSource: boolean;
    private args: Array<string>;
    private sourceType: string;
    private sourceBlock?: Block;
    private sourceEntity?: Entity;
    private selectors: Array<Entity>;
    constructor(data: ScriptEventCommandMessageAfterEvent) {
        this.selectors = [];
        this.id = data.id;
        this.args = data.message.split(" ");
        this.hasSource = true;
        this.sourceType = data.sourceType as string;
        if(this.sourceType == ScriptEventSource.Block) {
            if(!data.sourceBlock) return;
            this.sourceBlock = data.sourceBlock;
        } else if(this.sourceType == ScriptEventSource.Entity) {
            if(!data.sourceEntity) return;
            this.sourceEntity = data.sourceEntity;
        } else if(this.sourceType == ScriptEventSource.NPCDialogue) {
            if(!data.initiator) return;
            this.sourceEntity = data.initiator;
            this.sourceType = "Entity";
        } else {
            this.hasSource = false;
        }
    }
    getId(): string {
        return this.id;
    }
    parse(): Map<string, string> {
        const map: Map<string, string> = new Map();

        

        return map;
    }
    parseTargetSelector(target: string) {
        const sel = target.match(/(?<selector>@[aserp])(?<params>(\[.+?\])*?)/);
        if(!sel) return;
        if(!sel.groups) return;
        const selector = sel.groups.selector;
        const params = sel.groups.params;
        if(!selector) return;
        let dim: Dimension = world.getDimension("overworld");
        switch(selector) {
            case "@a": {
                this.selectors = world.getAllPlayers();
                break;
            }
            case "@r": {
                if(this.sourceType != "Server") {
                    if(this.sourceBlock instanceof Block)
                        dim = this.sourceBlock.dimension;
                    else if(this.sourceEntity instanceof Entity)
                        dim = this.sourceEntity.dimension;
                }
                let temp = [...dim.getEntities(), ...world.getAllPlayers()];
                this.selectors = [
                    temp[Math.floor(Math.random() * temp.length)]
                ];
                break;
            }
            case "@e": {
                if(this.sourceType != "Server") {
                    if(this.sourceBlock instanceof Block)
                        dim = this.sourceBlock.dimension;
                    else if(this.sourceEntity instanceof Entity)
                        dim = this.sourceEntity.dimension;
                }
                this.selectors = dim.getEntities();
                break;
            }
            case "@s": {
                if(this.sourceType != "Entity") throw new Error("Not a valid entity");
                break;
            }
            case "@p": {
                let options: EntityQueryOptions = {};
                if(this.sourceType == "Server") {
                    options.location = {
                        x: 0, y: 0, z: 0
                    }
                } else if(this.sourceBlock) {
                    options.location = this.sourceBlock.location;
                } else if(this.sourceEntity) {
                    options.location = this.sourceEntity.location;
                }
                this.selectors = [world.getPlayers(options)[0]];
                break;
            }
        }
    }
}
