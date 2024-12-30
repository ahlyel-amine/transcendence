"use client"
import React, { MutableRefObject, useEffect, useRef } from 'react'
import * as THREE from "three";
import { EffectComposer, OutputPass, RenderPixelatedPass } from 'three/examples/jsm/Addons.js';
import config from '../../../../tailwind.config';

type Props = {}

const setupThreeCanvas = (canvasRef: MutableRefObject<HTMLCanvasElement>) => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(config.theme.extend.colors['orange']);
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
    const outputPass = new OutputPass();
    composer.addPass( outputPass );
    
    return composer;
}

const animate = (composer: EffectComposer) => {
  composer.render();
  requestAnimationFrame(() => {
    animate(composer);
  });
}

function LocalGame({}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>();

  useEffect(() => {
    const composer = setupThreeCanvas(canvasRef);
    

  }, [])



  return (
    <canvas className='w-screen h-screen' ref={canvasRef}></canvas>
  )
}

export default LocalGame