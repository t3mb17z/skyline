import {
<<<<<<< HEAD
  world
} from "@minecraft/server";

const EMOJI_REGEX = new RegExp(/:[A-Za-z.]:/);
const EMOJIS: Map<string, string> = new Map([
  ["", ""],
  ["", ""],
  ["", ""],
  ["", ""],
  ["", ""],
]);

world.beforeEvents.chatSend.subscribe(async (ev) => {
  if(EMOJI_REGEX.test(ev.message)) {
    ev.message.replace(EMOJI_REGEX, (subs) => EMOJIS.get(subs) || ":NULL:")
  }
});
=======
  world,
  Player,
  system,
  ScriptEventCommandMessageAfterEvent,
  EntityDamageCause,
} from "@minecraft/server";
import {
  ModalFormData
} from "@minecraft/server-ui";
import {
  polyHandler
} from "./wedit/poly.js";
import {
  define,
  start,
  tuto
} from "./core/start.js";
import {
  weHandler,
  worldEdirt
} from "./wedit/index.js";
import {
  summon
} from "./custom_commands/summon.js";
import { CustomHealth } from "./custom/health.js";
import { EntityCustomComponent } from "./custom/index.js";

function charToHex(char: string): string {
  return char.charCodeAt(0).toString(16).padStart(4, '0');
}

system.run(define);

world.afterEvents.playerInteractWithBlock.subscribe(start);
world.afterEvents.entityHitBlock.subscribe(weHandler);
world.afterEvents.entityHurt.subscribe(function({
  hurtEntity, damage, damageSource
}) {
  if(damageSource.cause === EntityDamageCause.selfDestruct) return;
  if(CustomHealth.test(hurtEntity)) {
    const healthComponent = hurtEntity.getComponent("health");
    if(!healthComponent) return;
    const customHealth = EntityCustomComponent(hurtEntity, "health");
    if(damageSource.damagingEntity)
      customHealth.applyDamageFrom(damageSource.damagingEntity);
    else {
      customHealth.setCurrentValue(customHealth.getCurrentValue() - damage);
      customHealth.apply();
    }
    return;
  }
});

world.afterEvents.itemUse.subscribe(async ({
  source, itemStack
}) => {
  if(itemStack.typeId === "minecraft:compass") {
    const form: ModalFormData = new ModalFormData()
      .title("Title")
      .textField("Character", "A (for example)");
    const { formValues } = await form.show((source as Player));
    if(!formValues)
      return;
    const [answer] = formValues as (string[]);
    world.sendMessage(`Hex of "${answer}" is ${charToHex(answer[0])}${charToHex(answer[1])}`)
  } else if(itemStack.typeId == "minecraft:clock") {
    polyHandler(source);
  } else if(itemStack.typeId == "minecraft:wooden_axe") {
    worldEdirt(source);
  } else if(itemStack.typeId == "minecraft:diamond") {
    source.dimension.spawnParticle(
      "sky:spawn_particle", source.location
    );
  } else if(itemStack.typeId == "minecraft:emerald") {
    const vec = source.getVelocity();
    source.sendMessage("Falling velocity: " + vec.y);
  }
});

world.afterEvents.playerButtonInput.subscribe(async function({
  
}) {
  tuto.getScore("pause");
});

system.afterEvents.scriptEventReceive.subscribe(function({
  message, id
}: ScriptEventCommandMessageAfterEvent) {
  let args = message.split(" ");
  if(id == "sky:summon")
    summon(args);
});

system.runInterval(async function() {
  const players: Player[] = world.getAllPlayers();
  for(const player of players) {
    if(player.isOnGround) {
      player.setDynamicProperty("canDoubleJump", true);
      player.setDynamicProperty("hasDoubleJump", false);
    }
    const entity = player.getEntitiesFromViewDirection()[0]?.entity;
    if(!entity) continue;
    if(CustomHealth.test(entity)) {
      const customHealth = EntityCustomComponent(entity, "health");
      player.onScreenDisplay.setActionBar("§aHP: " + ((customHealth.getCurrentValue() == customHealth.getMaxValue()) ? "§a" : "§c") + customHealth.getCurrentValue().toFixed(3) + "§r/§a" + customHealth.getMaxValue().toFixed(3));
    }
  }
}, 1);
>>>>>>> 8da3804 (New beta)
