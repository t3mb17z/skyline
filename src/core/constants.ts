export const MAX_FALL_VELOCITY: number = 3.919921875;
export const CRITICAL_FALL_VELOCITY: number = 0.3739013671875;
export const NOSBDQUOTES: RegExp = new RegExp(/(".*?"|\s+)/g);
export const NOSBDQUOTES_CB: (m: string, gl: string) => string = (_m, gl) => !(/^\s+$/.test(gl)) ? gl : ""
export const PARTITIONER: RegExp = new RegExp(/(?:[^[\]{},"]+|"(?:\\.|[^"])*"|{[^{}]*}|\[[^[\]]*\])+/g);
