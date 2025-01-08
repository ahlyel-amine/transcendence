"use client"
// import { geistSans } from '@/app/layout';
import React, { MutableRefObject, useEffect, useRef, useState } from 'react'
import * as THREE from "three";
import { EffectComposer, GLTFLoader, OutputPass, RenderPixelatedPass } from 'three/examples/jsm/Addons.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

// Constants
const paddleMaxOffset: number = 0.8;
const paddleSpeed: number = 0.03;
const ballInitialVelocity: number = 0.04;
const paddleColliderWidth: number = 0.16;
const leftPlayerColor: string = "#50ff80";
const rightPlayerColor: string = "#8050ff";
const timerBetweenRounds: number = 0;

// Variables
let playerLeftAxis: number = 0;
let playerRightAxis: number = 0;
// let gamePaused: boolean = false;

const GameState = {
  gamePaused: false
};

// We not using y its just there lol
let ballVelocity: THREE.Vector3 = new THREE.Vector3(ballInitialVelocity, 0, 0);

type Data = {
  scene: THREE.Scene,
  cameraLeft: THREE.PerspectiveCamera,
  cameraRight: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  composer: EffectComposer,
  canvasRef: MutableRefObject<HTMLCanvasElement>,
  renderPass: RenderPixelatedPass,
  setScores: React.Dispatch<React.SetStateAction<number[]>>,
  setTimer: React.Dispatch<React.SetStateAction<number>>,
  setWinner: React.Dispatch<React.SetStateAction<string>>,
  setShowPanel: React.Dispatch<React.SetStateAction<boolean>>
}

type Props = {}

const loadModels = (scene: THREE.Scene) => {
    const loader = new GLTFLoader();
    loader.load(
      "/models/Table.glb",
      (gltf) => {

        gltf.scene.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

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

        gltf.scene.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        const firstPaddle = gltf.scene;
        firstPaddle.scale.set(0.1, 0.1, 0.1);
        firstPaddle.position.set(-1.3, 1.1, 0);
        firstPaddle.rotateZ(Math.PI / 2);
        firstPaddle.rotateY(-Math.PI / 2);
        // axisHelper.position.set(firstPaddle.position.x, firstPaddle.position.y, firstPaddle.position.z);
        firstPaddle.name = "firstPaddle";

        // const helper = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), firstPaddle.position, 0.15, 0xff0000);
        // scene.add(helper);

        // const boxHelper = new THREE.BoxHelper(firstPaddle, 0xffff00);
        // firstPaddle.add(boxHelper);

        // scene.add(boxHelper);

        scene.add(firstPaddle);
        // firstPaddle.add(boxHelper);
        // fix boxHelper scale and position

        // const axisHelper = new THREE.AxesHelper( 2 );
        // firstPaddle.add(axisHelper);

        const secondPaddle = firstPaddle.clone(true)
        secondPaddle.position.set(1.3, 1.1, 0);
        secondPaddle.name = "secondPaddle";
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
      50
    );
    const cameraRight = new THREE.PerspectiveCamera(
      75,
      (canvasRef.current?.clientWidth / 2 ?? 1) / (canvasRef.current?.clientHeight ?? 1),
      0.1,
      50
    );
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      canvas: canvasRef.current
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.setSize(canvasRef.current?.clientWidth / 2 ?? 0, canvasRef.current?.clientHeight ?? 0, false);// 
    
    // Light
    const ambient = new THREE.AmbientLight( 0xffffff, 3 );
    scene.add(ambient);

    // const directional = new THREE.DirectionalLight( 0xffffff, 10 );
    // directional.position.set(10, 1, 0);
    // directional.castShadow = true;
    // directional.target.position.set(0, 10, 0);
    // directional.shadow.camera.top = 170;
    // directional.shadow.camera.bottom = -70;
    // directional.shadow.camera.left = -150;
    // directional.shadow.camera.right = 150;
    // directional.shadow.camera.near = 25;
    // directional.shadow.camera.far = 250;
    // directional.shadow.bias = -0.005;
    // scene.add(directional);

    const pointLight = new THREE.PointLight( leftPlayerColor, 15);
    pointLight.castShadow = true;
    pointLight.shadow.bias = -0.0001;
    pointLight.position.set(2, 2, 0);
    scene.add(pointLight);
    // const helper = new THREE.PointLightHelper( pointLight );
    // scene.add(helper);

    const pointLight2 = new THREE.PointLight( rightPlayerColor, 15);
    pointLight2.castShadow = true;
    pointLight2.shadow.bias = -0.0001;
    pointLight2.position.set(-2, 2, 0);
    scene.add(pointLight2);

    // Debug GUI
    const gui = new GUI();

    gui.add(GameState, 'gamePaused').name('Pause Game');

    const group = gui.addFolder('Light');

    group.add(pointLight.position, 'x', -2, 2);
    group.add(pointLight.position, 'y', -2, 2);
    group.add(pointLight.position, 'z', -2, 2);
    group.add(pointLight.shadow.mapSize, 'width', 0, 1024);
    group.add(pointLight.shadow.mapSize, 'height', 0, 1024);
    group.add(pointLight.shadow, 'bias', -0.005, 0);

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xAAAAAA,
        emissive: 0xAAAAAA,
        emissiveIntensity: 1
      })
    );
    ball.castShadow = true;
    ball.position.set(0, 1.2, 0);
    ball.name = "ball";
    scene.add(ball);

    const ballGroup = gui.addFolder('Ball');

    // ball controls
    ballGroup.add(ball.position, 'x', -2, 2);
    ballGroup.add(ball.position, 'y', -2, 2);
    ballGroup.add(ball.position, 'z', -2, 2);
    ballGroup.add(ball.geometry.parameters, 'radius', 0.01, 0.1).onChange((radius) => {
      ball.geometry.dispose();
      ball.geometry = new THREE.SphereGeometry(radius, 12, 12);
    });

    // for (let x = -1.3; x <= 1.3; x += .05) {
    //   let heh = new THREE.Mesh(
    //     new THREE.SphereGeometry(0.03, 12, 12),
    //     new THREE.MeshStandardMaterial({ color: 0xAAAAAA })
    //   );
    //   heh.position.set(x, 0.8 + bouncingFunc(x), 0);
    //   scene.add(heh);
    // }



    // const helper2 = new THREE.PointLightHelper( pointLight2 );
    // scene.add(helper2);

    // directional.rotateX(Math.PI / 2);


    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 1, scene, cameraLeft );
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

const animate = (data: Data) => {
  const { cameraLeft, cameraRight, composer, renderPass, canvasRef } = data;

  // Render Left half of screen
  renderPass.camera = cameraLeft;
  composer.renderer.setViewport(0, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);
  composer.renderer.setScissor(0, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);
  composer.renderer.setScissorTest(true);
  composer.render();


  // Render Right half of screen
  renderPass.camera = cameraRight;
  composer.renderer.setViewport(canvasRef.current?.clientWidth / 4, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);
  composer.renderer.setScissor(canvasRef.current?.clientWidth / 4, 0, canvasRef.current?.clientWidth / 4, canvasRef.current?.clientHeight);
  composer.renderer.setScissorTest(true);
  composer.render();

  update(data);

  requestAnimationFrame(() => {
    animate(data);
  });
}


const playerMovement = (firstPaddle: THREE.Object3D<THREE.Object3DEventMap>, secondPaddle: THREE.Object3D<THREE.Object3DEventMap>) => {
  // TODO: add delta time
  firstPaddle.position.z += playerLeftAxis * paddleSpeed;
  secondPaddle.position.z += -playerRightAxis * paddleSpeed;

  firstPaddle.position.z = THREE.MathUtils.clamp(firstPaddle.position.z, -paddleMaxOffset, paddleMaxOffset);
  secondPaddle.position.z = THREE.MathUtils.clamp(secondPaddle.position.z, -paddleMaxOffset, paddleMaxOffset);
};

let ballIsOut = false;

const startGameTimer = (initialVelocity: number, timer: number, setTimer: React.Dispatch<React.SetStateAction<number>>) => {
  if (timer <= 0) {
    ballVelocity.x = initialVelocity;
    console.log(ballVelocity);
    setTimer(0);
    setTimeout(() => {
      setTimer(-1);
    }, 1000);
    return
  }

  setTimer(timer);

  setTimeout(() => {
    startGameTimer(initialVelocity, timer - 1, setTimer);
  }, 1000);
}

const ResetRound = (ball: THREE.Object3D, firstPaddle: THREE.Object3D, secondPaddle: THREE.Object3D, setTimer: React.Dispatch<React.SetStateAction<number>>) => {
  const nextThrowDir = ball.position.x >= 0 ? 1 : -1;
  ballIsOut = false;
  ball.position.set(0, 1.2, 0);
  firstPaddle.position.z = 0;
  secondPaddle.position.z = 0;
  ballVelocity.x = 0;
  ballVelocity.z = 0;

  startGameTimer(nextThrowDir * ballInitialVelocity, timerBetweenRounds, setTimer);
}

const declareWinner = (scores: number[], setWinner: React.Dispatch<React.SetStateAction<string>>, setShowPanel: React.Dispatch<React.SetStateAction<boolean>>) => {
  if (scores[0] >= 11) {
    setWinner("Left Player");
  } else {
    setWinner("Right Player");
  }
  setShowPanel(true);
}

const ballCollision = (ball: THREE.Object3D<THREE.Object3DEventMap>, scene: THREE.Scene, data: Data) => {
  const { setScores, setTimer, setWinner, setShowPanel } = data;

  const firstPaddle = scene.getObjectByName("firstPaddle");
  const secondPaddle = scene.getObjectByName("secondPaddle");

  // Check if ball reached the boundries
  if (Math.abs(ball.position.x) > 1.3 - 0.1) {

    if (ballIsOut)
      return;

    // Check if it didn't hit the first paddle
    if (ball.position.x < 0 && Math.abs(ball.position.z - firstPaddle.position.z) > paddleColliderWidth) {
      ballIsOut = true;
      setTimeout(() => {
        ResetRound(ball, firstPaddle, secondPaddle, setTimer);
        setScores((prev) => {
          const newArr = [prev[0], prev[1] + 1];
          if (newArr[1] >= 11) {
            GameState.gamePaused = true;
            declareWinner(newArr, setWinner, setShowPanel);
          }
          return newArr;
        });
      }, 2000);
      return;
    }

    // Check if it didn't hit the second paddle
    if (ball.position.x > 0 && Math.abs(ball.position.z - secondPaddle.position.z) > paddleColliderWidth) {
      ballIsOut = true;
      setTimeout(() => {
        ResetRound(ball, firstPaddle, secondPaddle, setTimer);
        setScores((prev) => {
          const newArr = [prev[0] + 1, prev[1]];
          if (newArr[0] >= 11) {
            GameState.gamePaused = true;
            declareWinner(newArr, setWinner, setShowPanel);
          }
          return newArr;
        });
      }, 2000);
      return;
    }

    ballVelocity.x = -ballVelocity.x;

    // Velocity increase overtime
    ballVelocity.x += Math.sign(ballVelocity.x) * 0.001;

    let stepsCountX = 2 * 1.3 / Math.abs(ballVelocity.x);
    let offsetToRightCorner = 0.8 - ball.position.z;
    let offsetToLeftCorner = -0.8 - ball.position.z;

    let min = Math.min(offsetToRightCorner, offsetToLeftCorner);
    let max = Math.max(offsetToRightCorner, offsetToLeftCorner);

    // const copy = new THREE.Vector3(0, 0, offsetToLeftCorner);
    
    // const arrHelperLeft = new THREE.ArrowHelper(copy, new THREE.Vector3(0, 0, 0), copy.length(), 0xff0000);
    // copy.z = offsetToRightCorner;
    // const arrHelperRight = new THREE.ArrowHelper(copy, new THREE.Vector3(0, 0, 0), copy.length(), 0x00ff00);

    // ball.add(arrHelperLeft);
    // ball.add(arrHelperRight);

    // setTimeout(() => {
    //   // Remove the arrow helper
    //   ball.remove(arrHelperLeft);
    //   ball.remove(arrHelperRight);

    // }, 500)


    // ball.add();

    // console.log("min", min, ", max", max);

    const randZ = (min + Math.random() * (max - min));
    // console.log(randZ)
    // const arrVec = new THREE.Vector3(ballVelocity.x * stepsCountX, 0, randZ)
    // const randZHelper = new THREE.ArrowHelper(arrVec, new THREE.Vector3(0, 0, 0), arrVec.length(), 0x0000ff);

    // ball.add(randZHelper);

    // setTimeout(() => {
    //   // Remove the arrow helper
    //   ball.remove(randZHelper);

    // }, 500)

    ballVelocity.z = randZ / stepsCountX;

  }

};

const ballMovement = (ball: THREE.Object3D<THREE.Object3DEventMap>) => {
  // console.log("ballVelocity", ballVelocity);
  ball.position.x += ballVelocity.x;
  ball.position.z += ballVelocity.z;

  // Just pure animation no gameplay lol
  ball.position.y = 0.8 + bouncingFunc(ball.position.x);
}

const bouncingFunc = (x: number): number => {
  let h = 0.4;
  let bouncePoint = 0.8;
  let sign = ballVelocity.x > 0 ? 1 : -1;

  if (sign * x < bouncePoint - 1.3) {
    return h - (h / (bouncePoint * bouncePoint)) * (x - (- sign * 1.3)) * (x - (- sign * 1.3));
  } else {
    bouncePoint += 2 * (1.3 - bouncePoint);
    return h - (h / (bouncePoint * bouncePoint)) * (x - sign * 1.3) * (x - sign * 1.3);
  }
};

const update = (data: Data) => {

  if (GameState.gamePaused) {
    return;
  }

  const { scene, cameraLeft, cameraRight } = data;

  const firstPaddle = scene.getObjectByName("firstPaddle");
  const secondPaddle = scene.getObjectByName("secondPaddle");
  const ball = scene.getObjectByName("ball");

  if (ball && firstPaddle && secondPaddle && cameraLeft && cameraRight) {

    // Paddle animation
    firstPaddle.rotation.x = Math.PI/2 + (firstPaddle.position.z / paddleMaxOffset) * Math.PI/4;
    secondPaddle.rotation.x = Math.PI/2 + (secondPaddle.position.z / paddleMaxOffset) * Math.PI/4;

    firstPaddle.rotation.y = -Math.abs(firstPaddle.position.z / paddleMaxOffset) * Math.PI/8;
    secondPaddle.rotation.y = Math.abs(secondPaddle.position.z / paddleMaxOffset) * Math.PI/8;

    // Camera animation
    cameraLeft.position.z = (firstPaddle.position.z / paddleMaxOffset) * 0.1;
    cameraRight.position.z = (secondPaddle.position.z / paddleMaxOffset) * 0.1;
    cameraLeft.lookAt(0, 1, 0);
    cameraRight.lookAt(0, 1, 0);

    playerMovement(firstPaddle, secondPaddle);
    ballMovement(ball);
    ballCollision(ball, scene, data);
  }
}

const setupCameras = (cameraLeft: THREE.PerspectiveCamera, cameraRight: THREE.PerspectiveCamera,
  far: number,
  rise: number
) => {
    cameraLeft.position.x = -far;
    cameraLeft.position.y = rise;

    cameraRight.position.x = far;
    cameraRight.position.y = rise;
}

const installKeyListeners = () => {
    window.addEventListener('keydown', (e) => {
      if (e.key === "ArrowLeft") {
        playerRightAxis = -1;
      } else if (e.key === "ArrowRight") {
        playerRightAxis = 1;
      }

      if (e.key === "a") {
        playerLeftAxis = -1;
      } else if (e.key === "d") {
        playerLeftAxis = 1;
      }
    });


    window.addEventListener('keyup', (e) => {
      if (e.key === "ArrowLeft" && playerRightAxis === -1) {
        playerRightAxis = 0;
      }

      if (e.key === "ArrowRight" && playerRightAxis === 1) {
        playerRightAxis = 0;
      }

      if (e.key === "a" && playerLeftAxis === -1) {
        playerLeftAxis = 0;
      }

      if (e.key === "d" && playerLeftAxis === 1) {
        playerLeftAxis = 0;
      }
    });
};

const restartGame = (data: Data) => {
  const { setScores, setTimer, setWinner, setShowPanel } = data;
  setScores([0, 0]);
  setTimer(-1);
  setWinner("");
  setShowPanel(false);

  ResetRound(data.scene.getObjectByName("ball"), data.scene.getObjectByName("firstPaddle"), data.scene.getObjectByName("secondPaddle"), setTimer);
  GameState.gamePaused = false;
}

function LocalGame({}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>();
  const [timer, setTimer] = useState(-1);

  const [scores, setScores] = useState([0, 0]);

  const [winner, setWinner] = useState("");

  const [showPanel, setShowPanel] = useState(false);

  const [data, setData] = useState<Data>();

  useEffect(() => {
    const { composer, cameraLeft, cameraRight, scene, renderer, renderPixelatedPass } = setupThreeCanvas(canvasRef);

    fixResponsive(renderer, cameraLeft, cameraRight, canvasRef);
    loadModels(scene);
    setupCameras(cameraLeft, cameraRight, 2.2, 2);

    installKeyListeners();

    let dataTemp = ({
      scene,
      cameraLeft,
      cameraRight,
      renderer,
      composer,
      canvasRef,
      renderPass: renderPixelatedPass,
      setScores,
      setTimer,
      setWinner,
      setShowPanel
    });

    setData(dataTemp);

    animate(dataTemp);
  }, [])

  return (
    <>
      <div className={`fixed mt-5 w-full flex justify-center text-4xl text-background`}>
        <div className='flex justify-center border-b-4 border-foreground bg-black'>
          <div style={{backgroundColor: leftPlayerColor + "AA"}} className={`h-16 w-16 flex justify-center items-center shadow-toplight`}>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scores[0]}</div>
          </div>
          <div className='bg-foreground w-1'></div>
          <div style={{backgroundColor: rightPlayerColor}} className={`h-16 w-16 flex justify-center items-center shadow-toplight`}>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scores[1]}</div>
          </div>
        </div>
      </div>
      <div className='fixed w-screen h-screen flex justify-center items-center'>
        <div>
          <div style={{textShadow: `0px 4px 0px #FFFFFF50`}} className='text-background text-5xl'>
            {timer < 0 ? "" : timer === 0 ? "Go!" : timer}
          </div>
        </div>
      </div>
      <div className='fixed w-screen h-screen flex justify-center items-center'>
        {showPanel && 
          <div className='shadow-toplightPx border-b-[5px] border-black/50 w-80 h-96 bg-blue text-foreground text-4xl flex flex-col gap-10 justify-center items-center'>
            <div className='flex flex-col justify-around items-center'>
              <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{winner}</div>
              <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>Wins !</div>
            </div>
            <button style={{textShadow: `0px 2px 0px #FFFFFF50`}} className='text-2xl' onClick={() => restartGame(data)}>Play again</button>
          </div>
        }
      </div>
      <canvas className='w-screen h-screen' ref={canvasRef}></canvas>
    </>
  )
}

export default LocalGame