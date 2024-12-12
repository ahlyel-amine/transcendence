"use client"
import { LegacyRef, useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer, OrbitControls, OutputPass, RenderPixelatedPass } from "three/examples/jsm/Addons.js";
type Props = { className?: string }

export default function TabbleAnim({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>();
  useEffect(() => {
    // Scene, Camera, Renderer
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xFFB700);
    const camera = new THREE.PerspectiveCamera(
      75,
      (canvasRef.current?.clientWidth ?? 1) / (canvasRef.current?.clientHeight ?? 1),
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      canvas: canvasRef.current
    });
    renderer.setSize(canvasRef.current?.clientWidth ?? 0, canvasRef.current?.clientHeight ?? 0, false);
    // canvasRef.current?.appendChild(renderer.domElement);
    // Orbit Controls
    const controls = new OrbitControls( camera, renderer.domElement );
    controls.enableDamping = true;
    controls.dampingFactor = 0.25;
    controls.enableZoom = true;
    controls.update();
    // Geometry, Material, Mesh
    // const geometry = new THREE.BoxGeometry();
    // const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    // const cube = new THREE.Mesh(geometry, material);
    // scene.add(cube);
    camera.position.z = 2.5;
    // Light
    // const ambient = new THREE.AmbientLight( 0xffffff, 4 );
    // scene.add(ambient);
    const directional = new THREE.DirectionalLight( 0xffffff, 5 );
    directional.position.set(5, 5, 0);
    scene.add(directional);

    const directional2 = new THREE.DirectionalLight( 0xffffff, 5 );
    directional2.position.set(-5, 5, 0);
    scene.add(directional2);
    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 3, scene, camera );
    renderPixelatedPass.normalEdgeStrength = 0;
    renderPixelatedPass.depthEdgeStrength = 0;
    composer.addPass( renderPixelatedPass );
    // Glitch Effect
    // const glitchPass = new GlitchPass(10);
    // composer.addPass( glitchPass );
    const outputPass = new OutputPass();
    composer.addPass( outputPass );
    // Model Loading
    let model: THREE.Group<THREE.Object3DEventMap> | null = null;
    // Axis Helper
    // const axisHelper = new THREE.AxesHelper(5);
    // scene.add(axisHelper);
    const loader = new GLTFLoader();
    loader.load(
      "/models/Table.glb",
      (gltf: any) => {
        model = gltf.scene;
        if (model) {
          scene.add(model);
          // model.position.set(0, 0, 0);
          // model.rotation.x = Math.PI / 2;
        }
      },
      (xhr: any) => {
        console.log(`Model ${Math.round((xhr.loaded / xhr.total) * 100)}% loaded`);
      },
      (error: any) => {
        console.error("An error occurred while loading the model:", error);
      }
    );
    // Raycaster
    const raycaster = new THREE.Raycaster();
    // Mouse
    const mouse = new THREE.Vector2();
    let adder = 0;
    window.addEventListener('resize', (e) => {
      // Update camera aspect ratio and projection matrix
      camera.aspect = (canvasRef.current?.clientWidth ?? 1) / (canvasRef.current?.clientHeight ?? 1);
      camera.updateProjectionMatrix();
      // Update renderer size
      renderer.setSize(canvasRef.current?.clientWidth ?? 0, canvasRef.current?.clientHeight ?? 0, false);
    });
    window.addEventListener("mousedown", (event) => {
      // Convert mouse position to normalized device coordinates (-1 to +1)
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      // Update the raycaster with the camera and mouse position
      raycaster.setFromCamera(mouse, camera);
      // Check for intersections with objects in the scene
      const intersects = raycaster.intersectObjects(scene.children);
      if (intersects.length > 0) {
        // If there's an intersection, log the first intersected object
        if (model) {
          adder = 0.1;
        }
        // console.log('Clicked object:', intersects[0].object);
        // intersects[0].object.visible = false;
      }
    });
    window.addEventListener("mouseup", (event) => {
      if (model) {
        adder = 0;
      }
    });
    // Animation Loop
    const animate = () => {
      requestAnimationFrame(animate);
      if (model) {
        // model.rotation.x += 0.01;
        model.rotation.y += 0.01;
        // axisHelper.rotation.x += 0.01;
        // axisHelper.rotation.y += 0.01;
        // on hover of the model rotate it in z
        // model.rotation.z += adder;
        controls.target = new THREE.Vector3(0, 0.5, 0);
      }
      controls.update();
      composer.render();
      // renderer.render(scene, camera);
    };
    animate();
    // Cleanup on unmount
    // return () => {
    // };
  }, []);
  return (
    <canvas className={className} ref={canvasRef as LegacyRef<HTMLCanvasElement>}></canvas>
  );
}
