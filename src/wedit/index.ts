import { BlockVolume, EntityHitBlockAfterEvent, Player, system, Vector3 } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";

export async function worldEdit(player: Player) {
    const weForm = new ModalFormData()
        .textField("Block to remove", "(e.g. stone)")
        .textField("Block to replace", "(e.g. air)")
    const dynCoords = player.getDynamicProperty("coords");
    if(typeof dynCoords != "string") return;
    const coords: Array<Vector3> = JSON.parse(dynCoords)
    const res = await weForm.show(player);
    const formVals = res.formValues;
    if(!formVals) return;
    let block1 = formVals[0];
    if(typeof block1 != "string") return;
    let block2 = formVals[1];
    if(typeof block2 != "string") return;
    player.sendMessage("Block will be filled");
    block2 != "" ? player.dimension.fillBlocks(
        new BlockVolume(coords[0], coords[1]), block2,
        {
            blockFilter: {
                includeTypes: [block1]
            }
        }
    ) : player.dimension.fillBlocks(
        new BlockVolume(coords[0], coords[1]), block1,
        {
            blockFilter: {
                excludeTypes: ["air"]
            }
        }
    );
}

export function weHandler(event: EntityHitBlockAfterEvent) {
    const player = event.damagingEntity as Player;
    const block = event.hitBlock;
    const inv = player.getComponent("minecraft:inventory")?.container;
    const selectedItem = inv?.getItem(player.selectedSlotIndex);
    if(selectedItem?.typeId != "minecraft:wooden_axe") return;
    let positions = player.getDynamicProperty("positions");
    let coords = player.getDynamicProperty("coords");
    if(typeof positions != "number") return;
    if(typeof coords != "string") return;
    if(positions == 2 || positions == 0) {
        coords = JSON.stringify([block.location]);
        positions = 1;
    } else if(positions == 1) {
        let list: Array<Vector3> = JSON.parse(coords);
        list.push(block.location);
        coords = JSON.stringify(list);
        positions = 2;
    }
    player.setDynamicProperty("coords", coords);
    player.setDynamicProperty("positions", positions);
    system.run(function() {
        player.dimension.setBlockType(block.location, block.typeId);
    });
    player.sendMessage(coords);
}
