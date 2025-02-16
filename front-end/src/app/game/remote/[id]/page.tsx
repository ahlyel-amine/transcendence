"use client"
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import React, { MutableRefObject, useEffect, useRef, useState } from 'react'
import * as THREE from "three";
import { EffectComposer, GLTFLoader, OutputPass, RenderPixelatedPass } from 'three/examples/jsm/Addons.js';
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js';

// Constants

const config = {
  paddleMaxOffset: 0.8,
  paddleSpeed: 1.2,
  ballInitialVelocity: 1.8,
  paddleColliderWidth: 0.16,
  leftPlayerColor: "#50ff80",
  rightPlayerColor: "#8050ff",
  timerBetweenRounds: 3
}

// Variables
let playerAxis: number = 0;

let gui: GUI = null;

const GameState = {
  gamePaused: false,
  localScore: [0, 0]
};

// We not using y its just there lol
let ballVelocity: THREE.Vector3 = new THREE.Vector3(config.ballInitialVelocity, 0, 0);

type Data = {
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  composer: EffectComposer,
  canvasRef: MutableRefObject<HTMLCanvasElement>,
  renderPass: RenderPixelatedPass,
  setScores: React.Dispatch<React.SetStateAction<number[]>>,
  setTimer: React.Dispatch<React.SetStateAction<number>>,
  setWinner: React.Dispatch<React.SetStateAction<string>>,
  setShowPanel: React.Dispatch<React.SetStateAction<boolean>>,
  clock: THREE.Clock
}

type Props = {}

const loadModels = async (scene: THREE.Scene) => {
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

}

const setupThreeCanvas = (canvasRef: MutableRefObject<HTMLCanvasElement>) => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xFFB700);
    const camera = new THREE.PerspectiveCamera(
      75,
      (canvasRef.current?.clientWidth) / (canvasRef.current?.clientHeight),
      0.1,
      50
    );
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      canvas: canvasRef.current
    });

    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.setSize(canvasRef.current?.clientWidth, canvasRef.current?.clientHeight, false);

    // Light
    const ambient = new THREE.AmbientLight( 0xffffff, 3 );
    scene.add(ambient);

    const pointLightRight = new THREE.PointLight( config.rightPlayerColor, 15);
    pointLightRight.castShadow = true;
    pointLightRight.shadow.bias = -0.0001;
    pointLightRight.position.set(1, 2, 0);
    scene.add(pointLightRight);

    const pointLightLeft = new THREE.PointLight( config.leftPlayerColor, 15);
    pointLightLeft.castShadow = true;
    pointLightLeft.shadow.bias = -0.0001;
    pointLightLeft.position.set(-1, 2, 0);
    scene.add(pointLightLeft);

    // Debug GUI
    gui = new GUI();

    gui.add(GameState, 'gamePaused').name('Pause Game');

    const configGroup = gui.addFolder('Config');

    // configGroup.add(config, 'paddleMaxOffset', 0.1, 1);
    configGroup.add(config, 'paddleSpeed', 1, 2);
    configGroup.add(config, 'ballInitialVelocity', 1, 2);
    // configGroup.add(config, 'paddleColliderWidth', 0.01, 0.2);
    configGroup.addColor(config, 'leftPlayerColor').onChange((val) => {
      pointLightLeft.color.set(val);
    });

    configGroup.addColor(config, 'rightPlayerColor').onChange((val) => {
      pointLightRight.color.set(val);
    });
    configGroup.add(config, 'timerBetweenRounds', 1, 10,1);


    const lightGroup = gui.addFolder('Light');

    lightGroup.add(pointLightRight.position, 'x', -2, 2).onChange((val) => {
      pointLightLeft.position.x = -val;
    });
    lightGroup.add(pointLightRight.position, 'y', -2, 2).onChange((val) => {
      pointLightLeft.position.y = val;
    });
    lightGroup.add(pointLightRight.position, 'z', -2, 2).onChange((val) => {
      pointLightLeft.position.z = val;
    });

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



    const helper1 = new THREE.PointLightHelper( pointLightRight, 0.1 );
    const helper2 = new THREE.PointLightHelper( pointLightLeft, 0.1 );
    scene.add(helper1,helper2);

    // directional.rotateX(Math.PI / 2);


    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 1, scene, camera );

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
    
    return {composer, scene, camera, renderer, renderPixelatedPass};
}

const fixResponsive = (renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, canvasRef: MutableRefObject<HTMLCanvasElement>) => {
    window.addEventListener('resize', (_) => {
      // Update camera aspect ratio and projection matrix
      camera.aspect = (canvasRef.current?.clientWidth) / (canvasRef.current?.clientHeight);
      camera.updateProjectionMatrix();

      // Update renderer size
      renderer.setSize(canvasRef.current?.clientWidth, canvasRef.current?.clientHeight, false);
    });
}

const playerMovement = (firstPaddle: THREE.Object3D<THREE.Object3DEventMap>, secondPaddle: THREE.Object3D<THREE.Object3DEventMap>, deltaTime: number) => {
  const { paddleSpeed, paddleMaxOffset } = config;

  // firstPaddle.position.z += playerLeftAxis * paddleSpeed * deltaTime;
  // secondPaddle.position.z += -playerRightAxis * paddleSpeed * deltaTime;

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
  const { ballInitialVelocity, timerBetweenRounds } = config;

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

//#region  Ball Physics
const ballCollision = (ball: THREE.Object3D<THREE.Object3DEventMap>, scene: THREE.Scene, data: Data) => {
  const { setScores, setTimer, setWinner, setShowPanel } = data;

  const firstPaddle = scene.getObjectByName("firstPaddle");
  const secondPaddle = scene.getObjectByName("secondPaddle");

  // Check if ball reached the boundries
  if (Math.abs(ball.position.x) > 1.3 - 0.1) {

    if (ballIsOut)
      return;

    // Check if it didn't hit the first paddle
    if (ballVelocity.x < 0 && Math.abs(ball.position.z - firstPaddle.position.z) > config.paddleColliderWidth) {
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
    if (ballVelocity.x > 0 && Math.abs(ball.position.z - secondPaddle.position.z) > config.paddleColliderWidth) {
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
    ball.position.x = THREE.MathUtils.clamp(ball.position.x, -(1.3 - 0.1), (1.3 - 0.1));

    // Velocity increase overtime
    ballVelocity.x += Math.sign(ballVelocity.x) * 0.01;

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
//#endregion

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

  const { scene, camera } = data;

  const firstPaddle = scene.getObjectByName("firstPaddle");
  const secondPaddle = scene.getObjectByName("secondPaddle");
  const ball = scene.getObjectByName("ball");

  if (ball && firstPaddle && secondPaddle && camera) {

    // Paddle animation
    firstPaddle.rotation.x = Math.PI/2 + (firstPaddle.position.z / config.paddleMaxOffset) * Math.PI/4;
    secondPaddle.rotation.x = Math.PI/2 + (secondPaddle.position.z / config.paddleMaxOffset) * Math.PI/4;

    firstPaddle.rotation.y = -Math.abs(firstPaddle.position.z / config.paddleMaxOffset) * Math.PI/8;
    secondPaddle.rotation.y = Math.abs(secondPaddle.position.z / config.paddleMaxOffset) * Math.PI/8;

    // Camera animation
    camera.position.z = ((camera.position.x < 0 ? firstPaddle : secondPaddle).position.z / config.paddleMaxOffset) * 0.1;
    // cameraRight.position.z = (secondPaddle.position.z / config.paddleMaxOffset) * 0.1;
    // cameraLeft.lookAt(0, 1, 0);
    camera.lookAt(0, 1, 0);

    // playerMovement(firstPaddle, secondPaddle, deltaTime);
    // ballMovement(ball, deltaTime);
    // ballCollision(ball, scene, data);
  }
}

const setupCameras = (camera: THREE.PerspectiveCamera,
  far: number,
  rise: number
) => {
  camera.position.x = far;
  camera.position.y = rise;
}


const restartGame = (data: Data) => {
  const { setScores, setTimer, setWinner, setShowPanel } = data;
  setScores([0, 0]);
  setTimer(-1);
  setWinner("");
  setShowPanel(false);
  GameState.gamePaused = false;

  ResetRound(data.scene.getObjectByName("ball"), data.scene.getObjectByName("firstPaddle"), data.scene.getObjectByName("secondPaddle"), setTimer);
}

function RemoteGame({}: Props) {
  const { id } = useParams<{id: string}>();
  const user_id = useSearchParams().get("user_id");

  const [connected, setConnected] = useState(false);
  const socketRef = useRef<WebSocket>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [timer, setTimer] = useState(-1);
  const [scores, setScores] = useState([0, 0]);
  const [winner, setWinner] = useState("");
  const [gameOverInfo, setGameOverInfo] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [data, setData] = useState<Data>();
  const [loading, setLoading] = useState(true);
  const [backUrl, setBackUrl] = useState<string>("/game?user_id=" + user_id);
  const animationFrameId = useRef<number>(null);


  function onGameOver(game_over_data) {
    let win_str: string = "";

    win_str += game_over_data.you_won ? "You Won!" : "You Lost!";

    switch (game_over_data.game_type) {
      case "Unranked":
        if (game_over_data.you_won)
          setGameOverInfo("You gained " + game_over_data.added_xp + " XP");
          // TODO: maybe add level up message ?
        break;
      case "Ranked":
        if (game_over_data.you_won)
          setGameOverInfo("You gained " + game_over_data.added_xp + " XP");
        break;
      case "Tournament":
        if (game_over_data.tournament_url)
          setBackUrl(game_over_data.tournament_url + "?user_id=" + user_id);
        break;
    }

    setWinner(win_str);
    setShowPanel(true);
  }

  function onGameUpdate(game_state, game_data: Data) {
    const ball = game_data.scene.getObjectByName("ball");
    const firstPaddle = game_data.scene.getObjectByName("firstPaddle");
    const secondPaddle = game_data.scene.getObjectByName("secondPaddle");

    firstPaddle.position.z = game_state.paddles['player1'].z;
    secondPaddle.position.z = game_state.paddles['player2'].z;

    ballVelocity.x = game_state.ball_velocity.x;
    ballVelocity.z = game_state.ball_velocity.z;

    ball.position.x = game_state.ball_position.x;
    ball.position.y = 0.8 + bouncingFunc(game_state.ball_position.x);
    ball.position.z = game_state.ball_position.z;
  }

  function onScoreUpdate(scores: [number, number]) {
    setScores([scores['player1'], scores['player2']]);
  }

  function onWhoami(youare: 'player1' | 'player2', game_data: Data) {
    const mult = youare === 'player1' ? -1 : 1;
    setupCameras(game_data.camera, mult * 2.2, 2);
  }

  function onTimerUpdate(timer: number) {
    setTimer(timer);
  }

  function setupWebSocket(ws: WebSocket, game_data: Data) {
    console.log("Setting up websocket");

    ws.onopen = () => {
      setConnected(true);
      console.log("Connected to websocket");
    }

    ws.onmessage = (msg) => {
      const response = JSON.parse(msg.data);
      // console.log(response);

      switch (response.type) {
        case 'game_update':
          onGameUpdate(response.game_state, game_data);
          break;
        case 'score_update':
          onScoreUpdate(response.scores);
          break;
        case 'whoami':
          onWhoami(response.youare, game_data);
          break;
        case 'timer_update':
          onTimerUpdate(response.timer);
          break;
        case 'game_over':
          onGameOver(response);
          break;
      }


      const status = response.status;
      if (status != undefined) {
        if (status === "error") {
          // console.error(response.message);
          setWinner(response.message);
          setShowPanel(true);
        }
      }
    }

    ws.onclose = () => {
      setConnected(false);
      console.log("Disconnected from websocket");
    }

    ws.onerror = (err) => {
      console.error("WebSocket Error: ", err);
    }
  }

  useEffect(() => {
    const { composer, camera, scene, renderer, renderPixelatedPass } = setupThreeCanvas(canvasRef);
    fixResponsive(renderer, camera, canvasRef);
    setupCameras(camera, 0, 3.5);

    const dataTemp = {
      scene,
      camera,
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

    loadModels(scene).then(() => {
      setLoading(false);
      setData(dataTemp);

      if (socketRef.current !== null) {
        return
      }

      socketRef.current = new WebSocket(`ws://${window.location.hostname}:8000/ws/game/${id}?user_id=${user_id}`);
      setupWebSocket(socketRef.current, dataTemp);
      installKeyListeners();

      clock.start();
      animate(dataTemp);
    });

    return () => {
      // Cleanup WebSocket
      console.log("Cleanup...");

      if (socketRef.current) {
        socketRef.current.close();
      }

      // Cleanup GUI
      if (gui) {
        gui.destroy();
      }

      // Cleanup Three.js resources
      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          child.material.dispose();
        }
      });
      renderer.dispose();
      composer.dispose();

      // Stop animation loop
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }

      // Remove event listeners
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', player: 'player1', axis: -1 }));
      playerAxis = -1;
    } else if (e.key === "ArrowRight") {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', player: 'player1', axis: 1 }));
      playerAxis = 1;
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft" && playerAxis === -1) {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', player: 'player1', axis: 0 }));
      playerAxis = 0;
    }

    if (e.key === "ArrowRight" && playerAxis === 1) {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', player: 'player1', axis: 0 }));
      playerAxis = 0;
    }
  };

  const installKeyListeners = () => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  };

  const animate = (data: Data) => {
    const { composer, clock } = data;
    const deltaTime = clock.getDelta();
    composer.render();
    update(data, deltaTime);
    animationFrameId.current = requestAnimationFrame(() => animate(data));
  };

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
        <div className='h-1/2'>
          <div style={{textShadow: `0px 4px 0px #FFFFFF50`}} className='text-background text-5xl'>
            {timer < 0 ? "" : timer === 0 ? "Go!" : timer}
          </div>
        </div>
        <div className='h-1/2'>
        </div>
      </div>

      {/* Finish Panel */}
      <div className='fixed w-screen h-screen flex justify-center items-center'>
        {showPanel && 
          <div className='shadow-toplightPx border-b-[5px] border-black/50 w-80 h-96 bg-blue text-foreground text-4xl flex flex-col gap-5 justify-center items-center'>
            <div className='flex flex-col justify-around items-center'>
              <div className='text-center' style={{textShadow: `0px 3px 0px #FFFFFF50`}}>{winner}</div>
            </div>
            { gameOverInfo.length >= 0 &&
              <div className='flex flex-col justify-around items-center text-2xl'>
                <div className='text-center' style={{textShadow: `0px 3px 0px #FFFFFF50`}}>{gameOverInfo}</div>
              </div>
            }
            <Link href={backUrl}>
              <button style={{textShadow: `0px 2px 0px #FFFFFF50`}} className='border-b-[2px] border-[#FFFFFF50] bg-background shadow-toplightPx h-20 w-20 text-2xl'>Back</button>
            </Link>
          </div>
        }
      </div>
      <canvas className='w-screen h-screen' ref={canvasRef}></canvas>
    </>
  );
}

export default RemoteGame;
