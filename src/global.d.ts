import type { Object3DNode } from "@react-three/fiber";

export {};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      meshLineGeometry: Object3DNode<any, any>;
      meshLineMaterial: Object3DNode<any, any>;
    }
  }
}

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: Object3DNode<any, any>;
    meshLineMaterial: Object3DNode<any, any>;
  }
}