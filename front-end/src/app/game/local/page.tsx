"use client"
import React, { MutableRefObject, useEffect, useRef } from 'react'
import * as THREE from "three";
import { EffectComposer, GLTFLoader, OutputPass, RenderPixelatedPass } from 'three/examples/jsm/Addons.js';
import config from '../../../../tailwind.config';

type Props = {}

const loadModels = (scene: THREE.Scene) => {
    const loader = new GLTFLoader();
    loader.load(
      "/models/Table.glb",
      (gltf) => {
        scene.add(gltf.scene);
      },
      (xhr) => {
        console.log(`Model ${Math.round((xhr.loaded / xhr.total) * 100)}% loaded`);
      },
      (error) => {
        console.error("An error occurred while loading the model:", error);
      }
    );

    loader.load(
      "/models/Racketta.glb",
      (gltf) => {
        const firstPaddle = gltf.scene;
        firstPaddle.scale.set(0.1, 0.1, 0.1);
        firstPaddle.position.set(-1, 1, 0);
        scene.add(firstPaddle);

        const secondPaddle = firstPaddle.clone(true)
        firstPaddle.scale.set(0.1, 0.1, 0.1);
        firstPaddle.position.set(1, 1, 0);
        scene.add(secondPaddle);
      },
      (xhr) => {
        console.log(`Model ${Math.round((xhr.loaded / xhr.total) * 100)}% loaded`);
      },
      (error) => {
        console.error("An error occurred while loading the model:", error);
      }
    );
}

const setupThreeCanvas = (canvasRef: MutableRefObject<HTMLCanvasElement>) => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xFFB700);
    const cameraLeft = new THREE.PerspectiveCamera(
      75,
      (canvasRef.current?.clientWidth / 2 ?? 1) / (canvasRef.current?.clientHeight ?? 1),
      0.1,
      1000
    );
    const cameraRight = new THREE.PerspectiveCamera(
      75,
      (canvasRef.current?.clientWidth / 2 ?? 1) / (canvasRef.current?.clientHeight ?? 1),
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      canvas: canvasRef.current
    });
    renderer.setSize(canvasRef.current?.clientWidth / 2 ?? 0, canvasRef.current?.clientHeight ?? 0, false);// 
    
    // Light
    const ambient = new THREE.AmbientLight( 0xffffff, 4 );
    scene.add(ambient);
    const directional = new THREE.PointLight( 0x50ff80, 25);
    directional.position.set(8, 5, 0);
    scene.add(directional);

    const directional2 = new THREE.PointLight( 0x8050ff, 25);
    directional2.position.set(-8, 5, 0);
    scene.add(directional2);

    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 3, scene, cameraLeft );
    renderPixelatedPass.normalEdgeStrength = 0;
    renderPixelatedPass.depthEdgeStrength = 0;
    composer.addPass( renderPixelatedPass );
    const outputPass = new OutputPass();
    composer.addPass( outputPass );
    
    return {composer, scene, cameraLeft, cameraRight, renderer, renderPixelatedPass};
}

// const addCube = (scene: THREE.Scene) => {
//   const geometry = new THREE.BoxGeometry();
//   const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
//   const cube = new THREE.Mesh(geometry, material);
//   scene.add(cube);
// }

const fixResponsive = (renderer: THREE.WebGLRenderer, cameraLeft: THREE.PerspectiveCamera, cameraRight: THREE.PerspectiveCamera, canvasRef: MutableRefObject<HTMLCanvasElement>) => {
    window.addEventListener('resize', (e) => {
      // Update camera aspect ratio and projection matrix
      cameraLeft.aspect = (canvasRef.current?.clientWidth / 2 ?? 1) / (canvasRef.current?.clientHeight ?? 1);
      cameraLeft.updateProjectionMatrix();
      cameraRight.aspect = (canvasRef.current?.clientWidth / 2 ?? 1) / (canvasRef.current?.clientHeight ?? 1);
      cameraRight.updateProjectionMatrix();

      // Update renderer size
      renderer.setSize(canvasRef.current?.clientWidth / 2 ?? 0, canvasRef.current?.clientHeight ?? 0, false);
    });
}

const animate = (composer: EffectComposer, renderPass: RenderPixelatedPass, cameraLeft: THREE.PerspectiveCamera, cameraRight: THREE.PerspectiveCamera, canvasRef: MutableRefObject<HTMLCanvasElement>) => {
  renderPass.camera = cameraLeft;  // Set the render pass to use camera2 for the right side
  composer.renderer.setViewport(0, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);  // Left half of the screen
  composer.renderer.setScissor(0, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);  // Left half of the screen
  composer.renderer.setScissorTest(true);
  composer.render();  // Render the scene with the composer and camera1


  renderPass.camera = cameraRight;  // Set the render pass to use camera2 for the right side
  composer.renderer.setViewport(canvasRef.current?.clientWidth / 4, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);  // Left half of the screen
  composer.renderer.setScissorTest(true);
  composer.renderer.setScissor(canvasRef.current?.clientWidth / 4, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);  // Left half of the screen
  // composer.renderer.se
  composer.render();  // Render the scene with the composer and camera1

  // Render the right side (camera2) with viewport adjustment
  // composer.renderer.setViewport(window.innerWidth / 2, 0, window.innerWidth / 2, window.innerHeight);  // Right half
  // renderPass.camera = cameraRight;  // Set the render pass to use camera2 for the right side
  // composer.render();  // Render the scene with camera2

  requestAnimationFrame(() => {
    animate(composer, renderPass, cameraLeft, cameraRight, canvasRef);
  });
}

const setupCameras = (cameraLeft: THREE.PerspectiveCamera, cameraRight: THREE.PerspectiveCamera,
  far: number,
  rise: number
) => {
    cameraLeft.position.x = -far;
    cameraLeft.position.y = rise;
    cameraLeft.rotateY(-Math.PI / 2);
    cameraLeft.rotateX(-Math.PI / 6);

    cameraRight.position.x = far;
    cameraRight.position.y = rise;
    cameraRight.rotateY(Math.PI / 2);
    cameraRight.rotateX(-Math.PI / 6);
}

function LocalGame({}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>();

  useEffect(() => {
    const { composer, cameraLeft, cameraRight, scene, renderer, renderPixelatedPass } = setupThreeCanvas(canvasRef);
    fixResponsive(renderer, cameraLeft, cameraRight, canvasRef);
    loadModels(scene);
    setupCameras(cameraLeft, cameraRight, 2.2, 2);

    animate(composer, renderPixelatedPass, cameraLeft, cameraRight, canvasRef);
  }, [])

  return (
    <canvas className='w-screen h-screen' ref={canvasRef}></canvas>
  )
}

export default LocalGame