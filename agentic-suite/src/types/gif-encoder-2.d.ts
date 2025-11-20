declare module "gif-encoder-2" {
  export default class GIFEncoder {
    constructor(width: number, height: number);
    start(): void;
    finish(): void;
    setDelay(milliseconds: number): void;
    setRepeat(repeat: number): void;
    setQuality(quality: number): void;
    addFrame(imageData: Uint8Array | Uint8ClampedArray | number[]): void;
    readonly out: {
      getData(): Uint8Array;
    };
  }
}
