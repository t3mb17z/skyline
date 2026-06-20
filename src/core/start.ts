import {
    Dimension,
    EnchantmentType,
    ItemStack,
    Player,
    PlayerInteractWithBlockAfterEvent,
    ScoreboardObjective,
    Vector3,
    world
} from "@minecraft/server";
import {
    Vector
} from "../utils/vector.js";

export let data: ScoreboardObjective, tuto: ScoreboardObjective;
export let ovw: Dimension, end: Dimension, nether: Dimension;

export function define() {
    const players: Player[] = world.getAllPlayers();
    ovw = world.getDimension("overworld");
    end = world.getDimension("the_end");
    nether = world.getDimension("nether");
    data = world.scoreboard.getObjective("data") ||
        world.scoreboard.addObjective("data");
    tuto = world.scoreboard.getObjective("tuto") ||
        world.scoreboard.addObjective("tuto");
    data.setScore("scene", 0);
    tuto.setScore("pause", 0);
    
    for(const player of players) {
        player.setDynamicProperty("positions", 0);
        player.setDynamicProperty("coords", "[]");
    }
}

async function init(player: Player) {
    const playerInventory = player.getComponent("minecraft:inventory");
    if(!playerInventory) return;
    const customSword: ItemStack = new ItemStack("minecraft:iron_sword");
    customSword.nameTag = "§b§oMagic Sword"
    const enchantable = customSword.getComponent("minecraft:enchantable");
    if(!enchantable) return;
    enchantable.addEnchantment({
        type: new EnchantmentType("sharpness"),
        level: 1
    });
    customSword.setDynamicProperty("damage", 50);
    playerInventory.container.setItem(0, customSword);
    const obj = world.scoreboard.getObjective("data");
    if(!(obj instanceof ScoreboardObjective)) return;
    obj.setScore("chrono", 0);
    obj.setScore("scene", 1);
}

export async function start(event: PlayerInteractWithBlockAfterEvent) {
    const block = event.block;
    const player = event.player;
    const { x, y, z }: Vector3 = block;
    if(new Vector(x, y, z).equals(new Vector(0, -12, 5))) {
        init(player);
    }
}
