import {
    Entity,
    EntityHealthComponent,
    Player
} from "@minecraft/server";
import {
    Custom,
    RegisterCustom,
} from "./index.js";
import { CRITICAL_FALL_VELOCITY } from "../core/constants.js";

interface ICustomHealth {
    current: number;
    min: number;
    max: number;
}

export class CustomHealth extends Custom {
    private currentValue: number;
    private maxValue: number;
    private minValue: number;
    private entity: Entity;
    constructor(entity: Entity) {
        super("health");
        this.currentValue = 0;
        this.maxValue = 0;
        this.minValue = 0;
        this.entity = entity;
        if(entity.isValid) {
            let healthComponent = entity.getComponent("health");
            let healthProperty = entity.getDynamicProperty("health");
            if(typeof healthProperty === "string") {
                let healthValues: ICustomHealth;
                healthValues = JSON.parse(healthProperty);
                this.currentValue = healthValues.current;
                this.minValue = healthValues.min;
                this.maxValue = healthValues.max;
            } else if(healthComponent instanceof EntityHealthComponent) {
                this.currentValue = healthComponent.currentValue;
                this.minValue = healthComponent.effectiveMin;
                this.maxValue = healthComponent.effectiveMax;
            }
        }
    }
    getCurrentValue(): number {
        return this.currentValue;
    }
    setCurrentValue(value: number): typeof this {
        this.currentValue = value;
        this.maxValue = value;
        return this;
    }
    getMaxValue(): number {
        return this.maxValue;
    }
    setMaxValue(value: number): typeof this {
        this.maxValue = value;
        return this;
    }
    getMinValue(): number {
        return this.minValue;
    }
    setMinValue(value: number): typeof this {
        this.minValue = value;
        return this;
    }
    applyDamageFrom(entity: Entity): typeof this {
        if(entity instanceof Player) {
            let damage = entity.getComponent("inventory")
                ?.container.getItem(entity.selectedSlotIndex)
                ?.getDynamicProperty("damage");
            if(typeof damage === "number") {
                let fallVelocity = entity.getVelocity().y;
                let halfDamage = ((damage / 4) * 25) / 100;
                let additionalDamage = halfDamage / CRITICAL_FALL_VELOCITY;
                damage += fallVelocity * additionalDamage;
                this.currentValue -= damage;
            }
            this.apply();
        }
        return this;
    }
    apply() {
        if(this.currentValue <= 0) {
            this.entity.kill();
            return;
        }
        const healthValues = JSON.stringify({
            min: this.minValue,
            max: this.maxValue,
            current: this.currentValue
        });
        this.entity.setDynamicProperty("health", healthValues);
        this.entity.getComponent("health")?.resetToMaxValue();
    }
    static test(entity: Entity): boolean {
        const healthProperty = entity.getDynamicProperty("health");
        if(typeof healthProperty != "string") return false;
        return true;
    }
}

RegisterCustom("health", CustomHealth);
