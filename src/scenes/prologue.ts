import { Entity, ScriptEventCommandMessageAfterEvent } from "@minecraft/server";

export async function initPrologue(event: ScriptEventCommandMessageAfterEvent) {
    const entity = event.initiator;
    if(!(entity instanceof Entity)) return;
    if(entity.typeId != "minecraft:zombie") return;
    if(event.id == "sky:clean_zombie") {}
}
