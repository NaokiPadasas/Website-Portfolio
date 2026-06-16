/* eslint-disable react/no-unknown-property */
import { useEffect, useRef, useState } from "react";
import { Canvas, extend, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RigidBodyProps,
} from "@react-three/rapier";
import { MeshLineGeometry, MeshLineMaterial } from "meshline";
import * as THREE from "three";

import cardGLB from "../assets/card.glb?url";
import lanyardTexture from "../assets/lanyard.png";
import cardFront from "../assets/card-front.jpg";
import cardBack from "../assets/card-back.png";

import "./Lanyard.css";

extend({ MeshLineGeometry, MeshLineMaterial });

interface LanyardProps {
  position?: [number, number, number];
  gravity?: [number, number, number];
  fov?: number;
  transparent?: boolean;
}

export default function Lanyard({
  position = [0, 0, 30],
  gravity = [0, -40, 0],
  fov = 18,
  transparent = true,
}: LanyardProps) {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="lanyard-wrapper">
<Canvas
  camera={{ position, fov }}
  dpr={[2, 2]}
  gl={{ alpha: transparent, antialias: true, powerPreference: "high-performance" }}
  onCreated={({ gl }) => {
    gl.setClearColor(new THREE.Color(0x000000), transparent ? 0 : 1);
    gl.setPixelRatio(window.devicePixelRatio * 2);
  }}
>
        <ambientLight intensity={0.0} />

        <Physics gravity={gravity} timeStep={isMobile ? 1 / 30 : 1 / 60}>
          <Band isMobile={isMobile} />
        </Physics>

        <Environment blur={0.75}>
          <Lightformer
            intensity={2}
            color="white"
            position={[0, -1, 5]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[-1, -1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={3}
            color="white"
            position={[1, 1, 1]}
            rotation={[0, 0, Math.PI / 3]}
            scale={[100, 0.1, 1]}
          />
          <Lightformer
            intensity={10}
            color="white"
            position={[-10, 0, 14]}
            rotation={[0, Math.PI / 2, Math.PI / 3]}
            scale={[100, 10, 1]}
          />
        </Environment>
      </Canvas>
    </div>
  );
}

interface BandProps {
  maxSpeed?: number;
  minSpeed?: number;
  isMobile?: boolean;
}

function Band({ maxSpeed = 50, minSpeed = 0, isMobile = false }: BandProps) {
  const band = useRef<any>(null);
  const fixed = useRef<any>(null);
  const j1 = useRef<any>(null);
  const j2 = useRef<any>(null);
  const j3 = useRef<any>(null);
  const card = useRef<any>(null);

  const vec = new THREE.Vector3();
  const ang = new THREE.Vector3();
  const rot = new THREE.Vector3();
  const dir = new THREE.Vector3();

  const cardQuat = new THREE.Quaternion();
  const cardWorldPos = new THREE.Vector3();
  const hookWorld = new THREE.Vector3();

  /*
    Same size/position sa imong current lanyard.
    Ayaw ni usba unless gusto nimo lihokon/dak-on ang whole card + hook.
  */
  const VISUAL_SCALE = isMobile ? 2.9 : 4.50;
  const VISUAL_Y = isMobile ? -1.55 : -2.45;
  const HOOK_ANCHOR_Y = isMobile ? 1.95 : 2.8;

  /*
    ID design plane size.
    Kani ra ang i-adjust if dako/gamay ang ID card design sulod sa card.
  */
  const ID_PLANE_WIDTH = 0.86;
  const ID_PLANE_HEIGHT = 1.28;
  const ID_PLANE_Y = 0.39;
  const ID_PLANE_Z = 0.018;

  const segmentProps: any = {
    type: "dynamic" as RigidBodyProps["type"],
    canSleep: true,
    colliders: false,
    angularDamping: 4,
    linearDamping: 4,
  };

  const { nodes, materials } = useGLTF(cardGLB) as any;

  const texture = useTexture(lanyardTexture);
  const frontCardTexture = useTexture(cardFront);
  const backCardTexture = useTexture(cardBack);

  // Fix orientation sa textures
frontCardTexture.flipY = true;
backCardTexture.flipY = true;
frontCardTexture.colorSpace = THREE.SRGBColorSpace;
backCardTexture.colorSpace = THREE.SRGBColorSpace;
frontCardTexture.anisotropy = 16;
backCardTexture.anisotropy = 16;
frontCardTexture.generateMipmaps = false;
backCardTexture.generateMipmaps = false;
frontCardTexture.minFilter = THREE.LinearFilter;
backCardTexture.minFilter = THREE.LinearFilter;
frontCardTexture.magFilter = THREE.LinearFilter;
backCardTexture.magFilter = THREE.LinearFilter;
frontCardTexture.needsUpdate = true;
backCardTexture.needsUpdate = true;

  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ])
  );

  const [dragged, drag] = useState<false | THREE.Vector3>(false);
  const [hovered, hover] = useState(false);

  useRopeJoint(fixed, j1, [
    [0, 0, 0],
    [0, 0, 0],
    1,
  ]);

  useRopeJoint(j1, j2, [
    [0, 0, 0],
    [0, 0, 0],
    1,
  ]);

  useRopeJoint(j2, j3, [
    [0, 0, 0],
    [0, 0, 0],
    1,
  ]);

  useSphericalJoint(j3, card, [
    [0, 0, 0],
    [0, HOOK_ANCHOR_Y, 0],
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? "grabbing" : "grab";

      return () => {
        document.body.style.cursor = "auto";
      };
    }
  }, [hovered, dragged]);

  useFrame((state, delta) => {
    if (dragged && typeof dragged !== "boolean") {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      vec.add(dir.multiplyScalar(state.camera.position.length()));

      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());

      card.current?.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }

    if (
      fixed.current &&
      j1.current &&
      j2.current &&
      j3.current &&
      card.current &&
      band.current
    ) {
      [j1, j2].forEach((ref) => {
        if (!ref.current.lerped) {
          ref.current.lerped = new THREE.Vector3().copy(
            ref.current.translation()
          );
        }

        const clampedDistance = Math.max(
          0.1,
          Math.min(1, ref.current.lerped.distanceTo(ref.current.translation()))
        );

        ref.current.lerped.lerp(
          ref.current.translation(),
          delta * (minSpeed + clampedDistance * (maxSpeed - minSpeed))
        );
      });

      const cardPos = card.current.translation();
      const cardRot = card.current.rotation();

      cardWorldPos.set(cardPos.x, cardPos.y, cardPos.z);
      cardQuat.set(cardRot.x, cardRot.y, cardRot.z, cardRot.w);

      hookWorld
        .set(0, HOOK_ANCHOR_Y, 0)
        .applyQuaternion(cardQuat)
        .add(cardWorldPos);

      curve.points[0].copy(hookWorld);
      curve.points[1].copy(j2.current.lerped);
      curve.points[2].copy(j1.current.lerped);
      curve.points[3].copy(fixed.current.translation());

      band.current.geometry.setPoints(curve.getPoints(isMobile ? 18 : 32));

      ang.copy(card.current.angvel());
      rot.copy(card.current.rotation());

      card.current.setAngvel({
        x: ang.x,
        y: ang.y - rot.y * 0.25,
        z: ang.z,
      });
    }
  });

  curve.curveType = "chordal";

  return (
    <>
      <group position={isMobile ? [3.15, 4.75, 0] : [4.1, 5.1, 0]}>
        <RigidBody
          ref={fixed}
          {...segmentProps}
          type={"fixed" as RigidBodyProps["type"]}
        />

        <RigidBody
          position={[0.5, 0, 0]}
          ref={j1}
          {...segmentProps}
          type={"dynamic" as RigidBodyProps["type"]}
        >
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[1, 0, 0]}
          ref={j2}
          {...segmentProps}
          type={"dynamic" as RigidBodyProps["type"]}
        >
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[1.5, 0, 0]}
          ref={j3}
          {...segmentProps}
          type={"dynamic" as RigidBodyProps["type"]}
        >
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[0, 0, 0]}
          ref={card}
          {...segmentProps}
          type={
            dragged
              ? ("kinematicPosition" as RigidBodyProps["type"])
              : ("dynamic" as RigidBodyProps["type"])
          }
        >
          <CuboidCollider args={[0.9, 1.28, 0.02]} />

          <group
            scale={VISUAL_SCALE}
            position={[0, VISUAL_Y, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e: any) => {
              e.target.releasePointerCapture(e.pointerId);
              drag(false);
            }}
            onPointerDown={(e: any) => {
              e.target.setPointerCapture(e.pointerId);
              drag(
                new THREE.Vector3()
                  .copy(e.point)
                  .sub(vec.copy(card.current.translation()))
              );
            }}
          >
            {/* ORIGINAL CARD BASE - keeps the 3D model/body */}
            <mesh geometry={nodes.card.geometry}>
<meshBasicMaterial
  map={frontCardTexture}
  transparent
  side={THREE.FrontSide}
/>
            </mesh>

            {/* FRONT ID DESIGN - actual image texture */}
            <mesh position={[0, ID_PLANE_Y, ID_PLANE_Z]}>
              <planeGeometry args={[ID_PLANE_WIDTH, ID_PLANE_HEIGHT]} />
              <meshPhysicalMaterial
                map={frontCardTexture}
                transparent
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.72}
                metalness={0.08}
                side={THREE.FrontSide}
              />
            </mesh>

            {/* BACK ID DESIGN - actual image texture */}
            <mesh
              position={[0, ID_PLANE_Y, -ID_PLANE_Z]}
              rotation={[0, Math.PI, 0]}
            >
              <planeGeometry args={[ID_PLANE_WIDTH, ID_PLANE_HEIGHT]} />
              <meshPhysicalMaterial
                map={backCardTexture}
                transparent
                clearcoat={isMobile ? 0 : 1}
                clearcoatRoughness={0.15}
                roughness={0.72}
                metalness={0.08}
                side={THREE.FrontSide}
              />
            </mesh>

            {/* Hook/clip/clamp untouched */}
            <mesh
              geometry={nodes.clip.geometry}
              material={materials.metal}
              material-roughness={0.3}
            />

            <mesh geometry={nodes.clamp.geometry} material={materials.metal} />
          </group>
        </RigidBody>
      </group>

      <mesh ref={band}>
        <meshLineGeometry />
        <meshLineMaterial
          color="white"
          depthTest={false}
          resolution={isMobile ? [1000, 2000] : [1000, 1000]}
          useMap
          map={texture}
          repeat={[-4, 1]}
          lineWidth={1}
        />
      </mesh>
    </>
  );
}

useGLTF.preload(cardGLB);