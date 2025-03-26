"use client"
import { LegacyRef, useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer, GlitchPass, OutputPass, RenderPixelatedPass } from "three/examples/jsm/Addons.js";
type Props = { className?: string }

export default function PaddleAnim({ className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>();
  const animationFrameId = useRef<number | null>();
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
    // const controls = new OrbitControls( camera, renderer.domElement );
    // controls.enableDamping = true;
    // controls.dampingFactor = 0.25;
    // controls.enableZoom = true;
    // controls.update();
    // Geometry, Material, Mesh
    // const geometry = new THREE.BoxGeometry();
    // const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
    // const cube = new THREE.Mesh(geometry, material);
    // scene.add(cube);
    camera.position.z = 5;

    // Light
    const ambient = new THREE.AmbientLight( 0xffffff, 4 );
    scene.add(ambient);

    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 5, scene, camera );
    renderPixelatedPass.normalEdgeStrength = 0;
    renderPixelatedPass.depthEdgeStrength = 0;
    composer.addPass( renderPixelatedPass );
    // Glitch Effect
    const glitchPass = new GlitchPass(32);
    glitchPass.enabled = false;
    composer.addPass( glitchPass );

    const outputPass = new OutputPass();
    composer.addPass( outputPass );
    // Model Loading
    let model: THREE.Group<THREE.Object3DEventMap> | null = null;
    // Axis Helper
    // const axisHelper = new THREE.AxesHelper(5);
    // scene.add(axisHelper);
    const loader = new GLTFLoader();
    loader.load(
      "/models/Racketta.glb",
      (gltf: any) => {
        model = gltf.scene;
        if (model) {
          scene.add(model);
          model.position.set(0, 0, 0);
          model.rotation.x = Math.PI / 2;
        }
      },
      (xhr: any) => {
        console.log("Model Loaded");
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

    // Resize
    function onResize() {
      // Update camera aspect ratio and projection matrix
      camera.aspect = (canvasRef.current?.clientWidth ?? 1) / (canvasRef.current?.clientHeight ?? 1);
      camera.updateProjectionMatrix();
      // Update renderer size
      renderer.setSize(canvasRef.current?.clientWidth ?? 0, canvasRef.current?.clientHeight ?? 0, false);
    }

    window.addEventListener('resize', onResize);

    function getMousePosition(canvas: HTMLCanvasElement, event: MouseEvent) {
      let rect = canvas.getBoundingClientRect();
      let x = event.clientX - rect.left;
      let y = event.clientY - rect.top;
      return { x: x, y: y };
    }

    // Mouse Events

    function OnMouseDown(event: MouseEvent) {
      // Convert mouse position to normalized device coordinates (-1 to +1)
      if (event.target !== canvasRef.current) return;
      const relative = getMousePosition(canvasRef.current, event);
      mouse.x = (relative.x / renderer.domElement.clientWidth) * 2 - 1;
      mouse.y = -((relative.y / renderer.domElement.clientHeight) * 2 - 1);
      // Update the raycaster with the camera and mouse position
      raycaster.setFromCamera(mouse, camera);
      // Check for intersections with objects in the scene
      const intersects = raycaster.intersectObjects(scene.children);
      if (intersects.length > 0) {
        // If there's an intersection, log the first intersected object
        if (model) {
          adder = 0.08;
          glitchPass.curF = 100;
          glitchPass.enabled = true;
        }
        // console.log('Clicked object:', intersects[0].object);
        // intersects[0].object.visible = false;
      }
    }

    window.addEventListener("mousedown", OnMouseDown);

    function OnMouseUp(event: MouseEvent) {
      if (model) {
        adder = 0;
        glitchPass.enabled = false;
      }
    }

    window.addEventListener("mouseup", OnMouseUp);
    // Animation Loop
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);
      if (model) {
        model.rotation.x += 0.01;
        model.rotation.y += 0.01;
        model.rotation.z += adder;
        adder = Math.min(0.20, adder * 1.01);
      }
      // controls.update();
      composer.render();
      // renderer.render(scene, camera);
    };
    animate();
    // Cleanup on unmount
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousedown", OnMouseDown);
      window.removeEventListener("mouseup", OnMouseUp);
      if (model) {
        scene.remove(model);
      }
      // controls.dispose();
      renderer.dispose();

      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);
  return (
    <canvas className={className} ref={canvasRef as LegacyRef<HTMLCanvasElement>}></canvas>
  );
}
