"use client"
// import { geistSans } from '@/app/layout';
import React, { RefObject, useEffect, useRef, useState } from 'react'
import * as THREE from "three";
import { EffectComposer, GLTFLoader, OutputPass, RenderPixelatedPass } from 'three/examples/jsm/Addons.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

// Constants
const config = {
  paddleMaxOffset: 0.8,
  paddleSpeed: 1.2,
  speedMultiplier: 0.01,
  ballInitialVelocity: 1.8,
  paddleColliderWidth: 0.16,
  leftPlayerColor: "#50ff80",
  rightPlayerColor: "#8050ff",
  timerBetweenRounds: 3,
  winningCondition: 11
}

// Variables
let playerLeftAxis: number = 0;
let playerRightAxis: number = 0;

const GameState = {
  gamePaused: false
};

// We not using y its just there lol
let ballVelocity: THREE.Vector3 = new THREE.Vector3(config.ballInitialVelocity, 0, 0);

type Data = {
  scene: THREE.Scene,
  objects: {
    firstPaddle?: THREE.Object3D<THREE.Object3DEventMap>
    secondPaddle?: THREE.Object3D<THREE.Object3DEventMap>
    ball?: THREE.Object3D<THREE.Object3DEventMap>
  },
  cameraLeft: THREE.PerspectiveCamera,
  cameraRight: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  composer: EffectComposer,
  canvasRef: RefObject<HTMLCanvasElement>,
  renderPass: RenderPixelatedPass,
  setScores: React.Dispatch<React.SetStateAction<number[]>>,
  setTimer: React.Dispatch<React.SetStateAction<number>>,
  setWinner: React.Dispatch<React.SetStateAction<string>>,
  setShowPanel: React.Dispatch<React.SetStateAction<boolean>>,
  clock: THREE.Clock
}

type Props = {}

const loadModels = async (data: Data) => {
    const { scene } = data;
    const loader = new GLTFLoader();
    const tableScene = await loader.loadAsync("/models/Table.glb");

    tableScene.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    scene.add(tableScene.scene);

    const rackettaScene = await loader.loadAsync("/models/Racketta.glb");

    rackettaScene.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const firstPaddle = rackettaScene.scene;
    firstPaddle.scale.set(0.1, 0.1, 0.1);
    firstPaddle.position.set(-1.3, 1.1, 0);
    firstPaddle.rotateZ(Math.PI / 2);
    firstPaddle.rotateY(-Math.PI / 2);
    firstPaddle.name = "firstPaddle";

    scene.add(firstPaddle);

    const secondPaddle = firstPaddle.clone(true)
    secondPaddle.position.set(1.3, 1.1, 0);
    secondPaddle.name = "secondPaddle";
    scene.add(secondPaddle);

    data.objects.firstPaddle = firstPaddle;
    data.objects.secondPaddle = secondPaddle;
}

const setupThreeCanvas = (canvasRef: RefObject<HTMLCanvasElement>) => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xFFB700);

    const clientWidth = canvasRef.current?.clientWidth;
    const clientHeight = canvasRef.current?.clientHeight;

    if (!clientWidth || !clientHeight) {
      console.error("Couldn't find canvas dimensions");
      return;
    }

    const cameraLeft = new THREE.PerspectiveCamera(
      75,
      (clientWidth / 2) / (clientHeight),
      0.1,
      50
    );
    const cameraRight = new THREE.PerspectiveCamera(
      75,
      (clientWidth / 2) / (clientHeight),
      0.1,
      50
    );
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      canvas: canvasRef.current
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.setSize(clientWidth / 2, clientHeight, false);// 
    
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

    const pointLight = new THREE.PointLight( config.leftPlayerColor, 15);
    pointLight.castShadow = true;
    pointLight.shadow.bias = -0.0001;
    pointLight.position.set(1, 2, 0);
    scene.add(pointLight);
    // const helper = new THREE.PointLightHelper( pointLight );
    // scene.add(helper);

    const pointLight2 = new THREE.PointLight( config.rightPlayerColor, 15);
    pointLight2.castShadow = true;
    pointLight2.shadow.bias = -0.0001;
    pointLight2.position.set(-1, 2, 0);
    scene.add(pointLight2);

    // Debug GUI
    const gui = new GUI();

    gui.add(GameState, 'gamePaused').name('Pause Game');

    const configGroup = gui.addFolder('Config');

    // configGroup.add(config, 'paddleMaxOffset', 0.1, 1);
    configGroup.add(config, 'paddleSpeed', 1, 2);
    configGroup.add(config, 'ballInitialVelocity', 1, 2);
    // configGroup.add(config, 'paddleColliderWidth', 0.01, 0.2);
    configGroup.addColor(config, 'leftPlayerColor').onChange((val) => {
      pointLight.color.set(val);
    });

    configGroup.addColor(config, 'rightPlayerColor').onChange((val) => {
      pointLight2.color.set(val);
    });
    configGroup.add(config, 'timerBetweenRounds', 1, 10,1);


    const lightGroup = gui.addFolder('Light');

    lightGroup.add(pointLight.position, 'x', -2, 2).onChange((val) => {
      pointLight2.position.x = -val;
    });
    lightGroup.add(pointLight.position, 'y', -2, 2).onChange((val) => {
      pointLight2.position.y = val;
    });
    lightGroup.add(pointLight.position, 'z', -2, 2).onChange((val) => {
      pointLight2.position.z = val;
    });
    // lightGroup.add(pointLight.shadow.mapSize, 'width', 0, 1024);
    // lightGroup.add(pointLight.shadow.mapSize, 'height', 0, 1024);
    // lightGroup.add(pointLight.shadow, 'bas', -0.005, 0);

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xAAAAAA,
        emissive: 0xFFFFFF,
        emissiveIntensity: 0.25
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



    const helper1 = new THREE.PointLightHelper( pointLight, 0.1 );
    const helper2 = new THREE.PointLightHelper( pointLight2, 0.1 );
    scene.add(helper1,helper2);

    // directional.rotateX(Math.PI / 2);


    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 1, scene, cameraLeft );

    gui.add(renderPixelatedPass, 'pixelSize', 1, 16, 1).name('Pixel Size').onChange((val) => {
      renderPixelatedPass.setPixelSize(val);
    });

    const saveBool = {value: false};
    gui.add(saveBool, 'value').name('Save Data').onChange((val) => {
      if (val) {
        const newConf = gui.save();
        const newConfStr = JSON.stringify(newConf);

        // download json
        const a = document.createElement('a');
        const file = new Blob([newConfStr], {type: 'application/json'});
        a.href = URL.createObjectURL(file);
        a.download = 'config.json';
        a.click();
        a.remove();

        saveBool.value = false;
      }
    })

    renderPixelatedPass.normalEdgeStrength = 0;
    renderPixelatedPass.depthEdgeStrength = 0;
    composer.addPass( renderPixelatedPass );
    const outputPass = new OutputPass();
    composer.addPass( outputPass );
    
    return {composer, scene, cameraLeft, cameraRight, renderer, renderPixelatedPass};
}

const fixResponsive = (renderer: THREE.WebGLRenderer, cameraLeft: THREE.PerspectiveCamera, cameraRight: THREE.PerspectiveCamera, canvasRef: RefObject<HTMLCanvasElement>) => {
    window.addEventListener('resize', (e) => {
      if (!canvasRef.current?.clientWidth || !canvasRef.current?.clientHeight) {
        return;
      }

      // Update camera aspect ratio and projection matrix
      cameraLeft.aspect = (canvasRef.current?.clientWidth / 2) / (canvasRef.current?.clientHeight);
      cameraLeft.updateProjectionMatrix();
      cameraRight.aspect = (canvasRef.current?.clientWidth / 2) / (canvasRef.current?.clientHeight);
      cameraRight.updateProjectionMatrix();

      // Update renderer size
      renderer.setSize(canvasRef.current?.clientWidth / 2, canvasRef.current?.clientHeight, false);
    });
}

const animate = (data: Data) => {
  const { cameraLeft, cameraRight, composer, renderPass, canvasRef, clock } = data;

  const deltaTime = clock.getDelta();

  const clientWidth = canvasRef.current?.clientWidth;
  const clientHeight = canvasRef.current?.clientHeight;

  if (!clientWidth || !clientHeight) {
    console.error("Couldn't find canvas dimensions");
    return;
  }

  // Render Left half of screen
  renderPass.camera = cameraLeft;
  composer.renderer.setViewport(0, 0, clientWidth / 4, clientHeight);
  composer.renderer.setScissor(0, 0, clientWidth / 4, clientHeight);
  composer.renderer.setScissorTest(true);
  composer.render();


  // Render Right half of screen
  renderPass.camera = cameraRight;
  composer.renderer.setViewport(clientWidth / 4, 0, clientWidth / 4, clientHeight);
  composer.renderer.setScissor(clientWidth / 4, 0, clientWidth / 4, clientHeight);
  composer.renderer.setScissorTest(true);
  composer.render();

  update(data, deltaTime);

  requestAnimationFrame(() => {
    animate(data);
  });
}


const playerMovement = (firstPaddle: THREE.Object3D<THREE.Object3DEventMap>, secondPaddle: THREE.Object3D<THREE.Object3DEventMap>, deltaTime: number) => {
  const { paddleSpeed, paddleMaxOffset } = config;

  firstPaddle.position.z += playerLeftAxis * paddleSpeed * deltaTime;
  secondPaddle.position.z += -playerRightAxis * paddleSpeed * deltaTime;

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

const ResetRound = (data: Data, setTimer: React.Dispatch<React.SetStateAction<number>>) => {
  const { ball, firstPaddle, secondPaddle } = data.objects;
  const { ballInitialVelocity, timerBetweenRounds } = config;

  if (!ball || !firstPaddle || !secondPaddle) {
    console.error("Couldn't find paddles or ball");
    return;
  }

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
  if (scores[0] >= config.winningCondition) {
    setWinner("Left Player");
  } else {
    setWinner("Right Player");
  }
  setShowPanel(true);
}

const ballCollision = (ball: THREE.Object3D<THREE.Object3DEventMap>, scene: THREE.Scene, data: Data) => {
  const { setScores, setTimer, setWinner, setShowPanel } = data;

  const { firstPaddle, secondPaddle } = data.objects;
  if (!firstPaddle || !secondPaddle) {
    console.error("Couldn't find paddles");
    return;
  }

  // Check if ball reached the boundries
  if (Math.abs(ball.position.x) > 1.3 - 0.1) {

    if (ballIsOut)
      return;

    // Check if it didn't hit the first paddle
    if (ballVelocity.x < 0 && Math.abs(ball.position.z - firstPaddle.position.z) > config.paddleColliderWidth) {
      ballIsOut = true;
      setTimeout(() => {
        ResetRound(data, setTimer);
        setScores((prev) => {
          const newArr = [prev[0], prev[1] + 1];
          if (newArr[1] >= config.winningCondition) {
            GameState.gamePaused = true;
            declareWinner(newArr, setWinner, setShowPanel);
          }
          return newArr;
        });
      }, 2000);
      return;
    }

    // Check if it didn't hit the second paddle
    if (ballVelocity.x > 0 && Math.abs(ball.position.z - secondPaddle.position.z) > config.paddleColliderWidth) {
      ballIsOut = true;
      setTimeout(() => {
        ResetRound(data, setTimer);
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
    ball.position.x = THREE.MathUtils.clamp(ball.position.x, -(1.3 - 0.1), (1.3 - 0.1));

    // Velocity increase overtime
    ballVelocity.x += Math.sign(ballVelocity.x) * Math.abs(ballVelocity.x) * config.speedMultiplier;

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

const ballMovement = (ball: THREE.Object3D<THREE.Object3DEventMap>, deltaTime: number) => {
  ball.position.x += ballVelocity.x * deltaTime;
  ball.position.z += ballVelocity.z * deltaTime;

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

const update = (data: Data, deltaTime: number) => {

  if (GameState.gamePaused) {
    return;
  }

  const { scene, cameraLeft, cameraRight } = data;

  const firstPaddle = scene.getObjectByName("firstPaddle");
  const secondPaddle = scene.getObjectByName("secondPaddle");
  const ball = scene.getObjectByName("ball");

  if (ball && firstPaddle && secondPaddle && cameraLeft && cameraRight) {

    // Paddle animation
    firstPaddle.rotation.x = Math.PI/2 + (firstPaddle.position.z / config.paddleMaxOffset) * Math.PI/4;
    secondPaddle.rotation.x = Math.PI/2 + (secondPaddle.position.z / config.paddleMaxOffset) * Math.PI/4;

    firstPaddle.rotation.y = -Math.abs(firstPaddle.position.z / config.paddleMaxOffset) * Math.PI/8;
    secondPaddle.rotation.y = Math.abs(secondPaddle.position.z / config.paddleMaxOffset) * Math.PI/8;

    // Camera animation
    cameraLeft.position.z = (firstPaddle.position.z / config.paddleMaxOffset) * 0.1;
    cameraRight.position.z = (secondPaddle.position.z / config.paddleMaxOffset) * 0.1;
    cameraLeft.lookAt(0, 1, 0);
    cameraRight.lookAt(0, 1, 0);

    playerMovement(firstPaddle, secondPaddle, deltaTime);
    ballMovement(ball, deltaTime);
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
  GameState.gamePaused = false;
  ResetRound(data, setTimer);
}

function LocalGame({}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [timer, setTimer] = useState(-1);

  const [scores, setScores] = useState([0, 0]);

  const [winner, setWinner] = useState("");

  const [showPanel, setShowPanel] = useState(false);

  // const [data, setData] = useState<Data>();
  const data = useRef<Data | null>(null)

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!canvasRef) {
      console.error("Couldn't find canvas");
      return () => {};
    }

    const canvasSetup = setupThreeCanvas(canvasRef)
    if (!canvasSetup) {
      console.error("Couldn't setup canvas");
      return () => {};
    }
    const { composer, cameraLeft, cameraRight, scene, renderer, renderPixelatedPass } = canvasSetup;

    fixResponsive(renderer, cameraLeft, cameraRight, canvasRef);

    setupCameras(cameraLeft, cameraRight, 2.2, 2);

    installKeyListeners();

    data.current = {
      scene,
      objects: {ball: scene.getObjectByName("ball")},
      cameraLeft,
      cameraRight,
      renderer,
      composer,
      canvasRef,
      renderPass: renderPixelatedPass,
      setScores,
      setTimer,
      setWinner,
      setShowPanel,
      clock: new THREE.Clock()
    };

    const clock = new THREE.Clock();


    loadModels(data.current).then(() => {
      if (!data.current)
        return ;

      setLoading(false);
      ResetRound(data.current, setTimer);
      clock.start();
      animate(data.current);
    });

    return () => {
      console.log("Cleanup...");

      // Cleanup Three.js resources
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
      renderer.dispose();
      composer.dispose();

      // TODO: Stop animation loop
      // if (animationFrameId.current) {
      //   cancelAnimationFrame(animationFrameId.current);
      // }

      // TODO: Remove event listeners
      // window.removeEventListener('keydown', handleKeyDown);
      // window.removeEventListener('keyup', handleKeyUp);
    };
  }, [])

  return (
    <>
      {/* Loading Screen */}
      {loading && 
        <div className='fixed w-screen h-screen flex justify-center items-center bg-yellow'>
          <div style={{textShadow: `0px 4px 0px #FFFFFF50`}} className='text-5xl text-background'>Loading...</div>
        </div>
      }

      {/* Score */}
      <div className={`fixed mt-5 w-full flex justify-center text-4xl text-background`}>
        <div className='flex justify-center border-b-4 border-foreground bg-black'>
          <div style={{backgroundColor: config.leftPlayerColor + "AA"}} className={`h-16 w-16 flex justify-center items-center shadow-toplight`}>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scores[0]}</div>
          </div>
          <div className='bg-foreground w-1'></div>
          <div style={{backgroundColor: config.rightPlayerColor}} className={`h-16 w-16 flex justify-center items-center shadow-toplight`}>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scores[1]}</div>
          </div>
        </div>
      </div>

      {/* Round Timer */}
      <div className='fixed w-screen h-screen flex justify-center items-center'>
        <div>
          <div style={{textShadow: `0px 4px 0px #FFFFFF50`}} className='text-background text-5xl'>
            {timer < 0 ? "" : timer === 0 ? "Go!" : timer}
          </div>
        </div>
      </div>

      {/* Finish Panel */}
      <div className='fixed w-screen h-screen flex justify-center items-center'>
        {showPanel && 
          <div className='shadow-toplightPx border-b-[5px] border-black/50 w-80 h-96 bg-blue text-foreground text-4xl flex flex-col gap-10 justify-center items-center'>
            <div className='flex flex-col justify-around items-center'>
              <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{winner}</div>
              <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>Wins !</div>
            </div>
            <button style={{textShadow: `0px 2px 0px #FFFFFF50`}} className='text-2xl' onClick={() => data.current && restartGame(data.current)}>
              Play again
            </button>
          </div>
        }
      </div>
      <canvas className='w-screen h-screen' ref={canvasRef}></canvas>
    </>
  )
}

export default LocalGame