import { system } from "@minecraft/server"

export async function sleep(ticks: number): Promise<void> {
    return new Promise((res) => {
        system.runTimeout(() => {
            res();
        }, ticks);
    });
}
