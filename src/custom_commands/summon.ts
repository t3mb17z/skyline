import { Dimension, EquipmentSlot, world } from "@minecraft/server";
import { Vector } from "../utils/vector.js";
import { EntityCustomComponent } from "../custom/index.js";

const equippableSlots: Array<string> = [
    "Chest", "Feet", "Head", "Legs",
    "Mainhand", "Offhand"
];

const slots: Array<string> = [
    "slot.weapon.mainhand",
    "slot.weapon.offhand",
    "slot.armor.head",
    "slot.armor.chest",
    "slot.armor.legs",
    "slot.armor.feet",
];

export function summon(args: Array<string>) {
    if(args.length < 4) return;
    let params: Record<string, string> = {};
    args.forEach(arg => {
        const [key, value] = arg.split("=");
        if(!key) return;
        if(value)
            params[key] = value;
        else
            params[key] = "1b";
    });
    const id = params["id"];
    const event = params["events"];
    const location = params["loc"];
    const dimension = params["dim"];
    const hp = params["hp"];
    const noai = params["noai"];
    let events: Array<string> = [];
    events = event?.split(",") || "";
    let positions: Array<number> = [];
    let posStr = (location ? location : "0,0,0").split(",");
    const dim: Dimension = world.getDimension(dimension);
    posStr.forEach((elem, index) => {
        positions[index] = parseFloat(elem);
    });
    const position = new Vector(positions[0] + 0.5, positions[1], positions[2] + 0.5).getVector3()
    const entity = dim.spawnEntity(id, position);
    if(noai == "1b") entity.addTag("noai");
    let hpFloat: number = Number(hp || "20");
    const customHp = EntityCustomComponent(entity, "health");
    customHp.setCurrentValue(hpFloat);
    customHp.apply();
    for(let i = 0; i < events.length; i++) {
        switch(events[i]) {
            case "clean": {
                const inv = entity.getComponent("minecraft:inventory");
                const equippable = entity.getComponent("minecraft:equippable");
                if(inv) {
                    inv.container.clearAll();
                } else if(equippable) {
                    for(const slot of equippableSlots)
                            equippable.setEquipment(slot as EquipmentSlot, undefined);
                } else {
                    for(const slot of slots)
                        entity.runCommand(`replaceitem entity @s ${slot} 0 air`);
                }
                break;
            }
            case "adult": {
                entity.triggerEvent("minecraft:as_adult");
                break;
            }
            case "roar": {
                dim.spawnParticle("sky:spawn_particle", position);
                break;
            }
            default:
                break;
        }
    }
}
