import {
    Block,
    BlockVolume,
    Dimension,
    Player,
    Vector3,
    world
} from "@minecraft/server";
import {
    ModalFormData
} from "@minecraft/server-ui";
import {
    Vector
} from "../utils/vector.js";

function degToRad(deg: number): number {
    deg = deg % 360;
    let rad = deg * (Math.PI / 180);
    return rad;
}

class Shape {
    public shapeId: string;
    constructor(id: string) {
        this.shapeId = id;
    }
}

class Point {
    private x0: number;
    private y0: number;
    public x: number;
    public y: number;
    constructor(x: number, y: number) {
        this.x0 = x;
        this.y0 = y;
        this.x = x;
        this.y = y;
    }
    rotate(radius: number, deg: number) {
        let rad = degToRad(deg);
        this.x = Math.round(this.x0 + (Math.sin(rad) * radius));
        this.y = Math.round(this.y0 + (Math.cos(rad) * radius));
    }
}

export class Circle extends Shape {
    private radius: number;
    constructor(radius: number) {
        super("Circle");
        this.radius = radius;
    }
    area(): number {
        return Math.PI * Math.pow(this.radius, 2);
    }
    async build(vec: Vector, block: Block | string, hollow: boolean): Promise<Array<Vector3>> {
        const list: Array<Vector3> = [];
        const { x, y, z }: Vector3 = vec.getVector3();
        const point: Point = new Point(Math.round(x), Math.round(z));
        const dim: Dimension = world.getDimension("overworld");
        for(let i = 0; i < 360; i++) {
            point.rotate(this.radius, i);
            const blk: Vector3 = {
                x: point.x,
                y,
                z: point.y
            };
            if(hollow) {
                dim.setBlockType(blk, block instanceof Block ? block.typeId : block);
            } else {
                dim.fillBlocks(
                    new BlockVolume({ x, y, z }, blk),
                    block instanceof Block ? block.typeId : block
                );
            }
            list.push(blk);
        }
        return new Promise((res) => {
            res(list);
        });
    }
}

export class Sphere extends Shape {
    private radius: number;
    constructor(radius: number) {
        super("Sphere");
        this.radius = radius;
    }
    volume(): number {
        return (4 / 3) * Math.PI * Math.pow(this.radius, 3);
    }
    async build(vec: Vector, block: Block | string): Promise<Array<Vector3>> {
        const list: Vector3[] = [];
        const { x, y, z } = vec.getVector3()
        const dimension: Dimension = world.getDimension("overWorld");
        for(let i = 0; i < 180; i++) {
            let azimuth = i * 2 * (Math.PI / 180);
            for(let j = 0; j < 360; j++) {
                let polar = j * (Math.PI / 360);
                let xf = this.radius * Math.sin(polar) * Math.cos(azimuth);
                let yf = this.radius * Math.sin(polar) * Math.sin(azimuth);
                let zf = this.radius * Math.cos(polar);
                const bloPos = {
                    x: x + xf,
                    y: y + yf,
                    z: z + zf
                };
                dimension
                    .setBlockType(bloPos, block instanceof Block ? block.typeId : block);
                list.push(bloPos);
            }
        }
        return new Promise((res) => {
            res(list);
        });
    }
}

export async function polyHandler(player: Player) {
    const list: Array<string> = [
        "Square", "Circle", "Sphere", "Cylinder",
        "Triangle", "Cube"
    ];
    const polyForm: ModalFormData = new ModalFormData()
        .title("Polys for construction")
        .dropdown("Poly list", list, {
            tooltip: "Select a shape to build"
        })
        .divider()
        .textField("Size", "5", {
            tooltip: "This is the size for the shape"
        })
        .textField("Block", "(e.g. stone)", {
            tooltip: "Block ID to building"
        })
        .toggle("Hollow", {
            tooltip: "Refers to if the building is hollow or not"
        });

    const result = await polyForm.show(player);
    if(!result.formValues) return;
    if(result.formValues.length < 3) return;
    let [ poly, _, size, block, hollow ] = result.formValues;
    size = typeof size != "string" ? 5 : parseInt(size);
    if(typeof poly != "number") return;
    if(typeof block != "string") return;
    if(typeof hollow != "boolean") return;
    world.sendMessage(`Building '${list[poly]}' with ${size} size and ${block} as base`);
    switch(list[poly]) {
    case "Sphere": {
        await new Sphere(size)
            .build(
                Vector.fromVector3(player.location),
                block
            );
        break;
    }
    case "Circle": {
        await new Circle(size)
            .build(
                Vector.fromVector3(player.location),
                block, hollow
            );
        break;
    }
    case "Cube": {
        player.runCommand(
            `fill ~-${size} ~-${size} ~-${size} ~${size} ~${size} ~${size} ${block} outline`
        );
        break;
    }
    default:
        break;
    }
}
