/// <reference types="vite/client" />

declare module "*.glb";
declare module "*.glb?url";
declare module "*.png";

declare module "meshline" {
  export const MeshLineGeometry: any;
  export const MeshLineMaterial: any;
}