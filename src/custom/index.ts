import {
    Entity
} from "@minecraft/server";
import { CustomHealth } from "./health.js";

export class Custom {
    public customId: string;
    public isValid: boolean;
    constructor(customId: string) {
        this.customId = customId;
        this.isValid = false;
    }
}

export const CustomRegistry: Record<string, new (ent: Entity) => Custom> = {};

type CustomReturnType<T extends string> = T extends keyof CustomTypeMap
    ? CustomTypeMap[T] : Custom;

type CustomTypeMap = {
    health: CustomHealth;
}

export function RegisterCustom<T extends new(ent: Entity) => Custom>(name: string, instance: T) {
    CustomRegistry[name] = instance;
}

export function EntityCustomComponent<K extends string>(entity: Entity, type: K): CustomReturnType<K> {
    const ClassReference = CustomRegistry[type];
    return new ClassReference(entity) as CustomReturnType<K>;
}
