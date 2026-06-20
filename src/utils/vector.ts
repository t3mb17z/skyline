import { Vector3 } from "@minecraft/server";

export class Vector {
    private x: number;
    private y: number;
    private z: number;
    constructor(x: number, y: number, z: number) {
        this.x = x;
        this.y = y;
        this.z = z;
    }
    add(vec: Vector): Vector {
        this.x += vec.x;
        this.y += vec.y;
        this.z += vec.z;
        return this;
    }
    substract(vec: Vector): Vector {
        this.x -= vec.x;
        this.y -= vec.y;
        this.z -= vec.z;
        return this;
    }
    equals(vec: Vector): boolean {
        return (
            this.x == vec.x &&
            this.y == vec.y &&
            this.z == vec.z
        );
    }
    static fromVector3(vec: Vector3) {
        return new Vector(vec.x, vec.y, vec.z);
    }
    getVector3(): Vector3 {
        return {
            x: this.x, y: this.y, z: this.z
        }
    }
}
