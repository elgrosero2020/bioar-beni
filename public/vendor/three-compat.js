// MindAR 1.2.5 and both viewers share Three r160 (the previously working AR version).
export * from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { WebGLRenderer as BaseRenderer, SRGBColorSpace, LinearSRGBColorSpace, sRGBEncoding } from 'https://unpkg.com/three@0.160.0/build/three.module.js';
export class WebGLRenderer extends BaseRenderer {
  get outputEncoding() { return this.outputColorSpace === SRGBColorSpace ? sRGBEncoding : 3000; }
  set outputEncoding(value) { this.outputColorSpace = value === sRGBEncoding ? SRGBColorSpace : LinearSRGBColorSpace; }
}
