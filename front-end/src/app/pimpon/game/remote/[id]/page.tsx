"use client"

import { apiGet, apiWebSocket } from '@/app/utils/actions/apiActions';
import { ButtonCard } from '@/components/buttons/Iconbutton';
import { CupIcon } from '@/components/icons/Icons';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { RefObject, useEffect, useRef, useState } from 'react'
import * as THREE from "three";
import { EffectComposer, GLTFLoader, OutputPass, RenderPixelatedPass } from 'three/examples/jsm/Addons.js';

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
  canvasRef: RefObject<HTMLCanvasElement>,
  renderPass: RenderPixelatedPass,
  setScoresData: React.Dispatch<React.SetStateAction<ScoreUpdateData>>,
  setTimer: React.Dispatch<React.SetStateAction<number>>,
  setWinner: React.Dispatch<React.SetStateAction<string>>,
  setShowPanel: React.Dispatch<React.SetStateAction<boolean>>,
}

type PlayerColors = {
  player1: string,
  player2: string
}

// #region Backend Types
type GameOverData = {
  you_won: boolean,
  game_type: "Unranked" | "Ranked" | "Tournament",
  added_xp?: number,
  tournament_url?: string
}
type GameStateData = {
  paddles: {
    player1: {z: number},
    player2: {z: number}
  },
  ball_velocity: {x: number, z: number},
  ball_position: {x: number, z: number}
}
type ScoreUpdateData = {
  scores: {
    player1: number,
    player2: number
  },
  player_names: {
    player1: string,
    player2: string
  }
}
// #endregion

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

const setupThreeCanvas = (canvasRef: RefObject<HTMLCanvasElement>) => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xFFB700);
    const clientWidth = canvasRef.current?.clientWidth;
    const clientHeight = canvasRef.current?.clientHeight;

    if (!clientWidth || !clientHeight) {
      console.error("Couldn't find canvas dimensions");
      return;
    }

    const camera = new THREE.PerspectiveCamera(
      75,
      clientWidth / clientHeight,
      0.1,
      50
    );
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      canvas: canvasRef.current
    });

    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.setSize(clientWidth, clientHeight, false);

    // Light
    const ambient = new THREE.AmbientLight( 0xffffff, 3 );
    scene.add(ambient);

    const pointLightRight = new THREE.PointLight( config.rightPlayerColor, 15);
    pointLightRight.name = "pointLightRight";
    pointLightRight.castShadow = true;
    pointLightRight.shadow.bias = -0.0001;
    pointLightRight.position.set(1, 2, 0);
    scene.add(pointLightRight);

    const pointLightLeft = new THREE.PointLight( config.leftPlayerColor, 15);
    pointLightLeft.name = "pointLightLeft";
    pointLightLeft.castShadow = true;
    pointLightLeft.shadow.bias = -0.0001;
    pointLightLeft.position.set(-1, 2, 0);
    scene.add(pointLightLeft);


    // configGroup.addColor(config, 'leftPlayerColor').onChange((val) => {
    //   pointLightLeft.color.set(val);
    // });

    // configGroup.addColor(config, 'rightPlayerColor').onChange((val) => {
    //   pointLightRight.color.set(val);
    // });


    // const lightGroup = gui.addFolder('Light');

    // lightGroup.add(pointLightRight.position, 'x', -2, 2).onChange((val) => {
    //   pointLightLeft.position.x = -val;
    // });
    // lightGroup.add(pointLightRight.position, 'y', -2, 2).onChange((val) => {
    //   pointLightLeft.position.y = val;
    // });
    // lightGroup.add(pointLightRight.position, 'z', -2, 2).onChange((val) => {
    //   pointLightLeft.position.z = val;
    // });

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

    // const ballGroup = gui.addFolder('Ball');

    // ball controls
    // ballGroup.add(ball.position, 'x', -2, 2);
    // ballGroup.add(ball.position, 'y', -2, 2);
    // ballGroup.add(ball.position, 'z', -2, 2);
    // ballGroup.add(ball.geometry.parameters, 'radius', 0.01, 0.1).onChange((radius) => {
    //   ball.geometry.dispose();
    //   ball.geometry = new THREE.SphereGeometry(radius, 12, 12);
    // });

    // for (let x = -1.3; x <= 1.3; x += .05) {
    //   let heh = new THREE.Mesh(
    //     new THREE.SphereGeometry(0.03, 12, 12),
    //     new THREE.MeshStandardMaterial({ color: 0xAAAAAA })
    //   );
    //   heh.position.set(x, 0.8 + bouncingFunc(x), 0);
    //   scene.add(heh);
    // }



    // const helper1 = new THREE.PointLightHelper( pointLightRight, 0.1 );
    // const helper2 = new THREE.PointLightHelper( pointLightLeft, 0.1 );
    // scene.add(helper1,helper2);

    // directional.rotateX(Math.PI / 2);


    // Pixel Effect
    const composer = new EffectComposer( renderer );
    const renderPixelatedPass = new RenderPixelatedPass( 1, scene, camera );

    // gui.add(renderPixelatedPass, 'pixelSize', 1, 16, 1).name('Pixel Size').onChange((val) => {
    //   renderPixelatedPass.setPixelSize(val);
    // });

    renderPixelatedPass.normalEdgeStrength = 0;
    renderPixelatedPass.depthEdgeStrength = 0;
    composer.addPass( renderPixelatedPass );
    const outputPass = new OutputPass();
    composer.addPass( outputPass );
    
    return {composer, scene, camera, renderer, renderPixelatedPass};
}

const fixResponsive = (renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, canvasRef: RefObject<HTMLCanvasElement>) => {
    window.addEventListener('resize', (_) => {
      if (!canvasRef.current?.clientWidth || !canvasRef.current?.clientHeight) {
        return;
      }

      // Update camera aspect ratio and projection matrix
      camera.aspect = (canvasRef.current?.clientWidth) / (canvasRef.current?.clientHeight);
      camera.updateProjectionMatrix();

      // Update renderer size
      renderer.setSize(canvasRef.current?.clientWidth, canvasRef.current?.clientHeight, false);
    });
}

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


const declareWinner = (scores: number[], setWinner: React.Dispatch<React.SetStateAction<string>>, setShowPanel: React.Dispatch<React.SetStateAction<boolean>>) => {
  if (scores[0] >= 11) {
    setWinner("Left Player");
  } else {
    setWinner("Right Player");
  }
  setShowPanel(true);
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

function RemoteGame({}: Props) {
  const { id } = useParams<{id: string}>();

  const [connected, setConnected] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [timer, setTimer] = useState(-1);
  const [scoreData, setScoresData] = useState<ScoreUpdateData>({
    scores: {
      player1: 0,
      player2: 0
    },
    player_names: {
      player1: "--",
      player2: "--"
    }
  });
  const [winner, setWinner] = useState("");
  const [gameOverInfo, setGameOverInfo] = useState("");
  const [showPanel, setShowPanel] = useState(false);
  const [data, setData] = useState<Data>();
  const [loading, setLoading] = useState(true);
  const [backUrl, setBackUrl] = useState<string>("/pimpon/game");
  const animationFrameId = useRef<number | null>();
  const [playerColors, setPlayerColors] = useState<PlayerColors>({
    player1: config.leftPlayerColor,
    player2: config.rightPlayerColor
  });


  function onGameOver(game_over_data: GameOverData) {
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
          setBackUrl(game_over_data.tournament_url);
        break;
    }

    setWinner(win_str);
    setShowPanel(true);
  }

  function onGameUpdate(game_state: GameStateData, game_data: Data) {
    const ball = game_data.scene.getObjectByName("ball");
    const firstPaddle = game_data.scene.getObjectByName("firstPaddle");
    const secondPaddle = game_data.scene.getObjectByName("secondPaddle");
    
    if (!ball || !firstPaddle || !secondPaddle) {
      console.error("Game objects not found");
      return;
    }

    firstPaddle.position.z = game_state.paddles['player1'].z;
    secondPaddle.position.z = game_state.paddles['player2'].z;

    ballVelocity.x = game_state.ball_velocity.x;
    ballVelocity.z = game_state.ball_velocity.z;

    ball.position.x = game_state.ball_position.x;
    ball.position.y = 0.8 + bouncingFunc(game_state.ball_position.x);
    ball.position.z = game_state.ball_position.z;
  }

  function onScoreUpdate(score_data: ScoreUpdateData) {
    setScoresData(score_data);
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

      switch (response.type) {
        case 'game_update':
          onGameUpdate(response.game_state, game_data);
          break;
        case 'score_update':
          onScoreUpdate(response);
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
    const canvasSetup = setupThreeCanvas(canvasRef)
    if (!canvasSetup) {
      console.error("Couldn't setup canvas");
      return () => {};
    }
    const { composer, camera, scene, renderer, renderPixelatedPass } = canvasSetup;
    fixResponsive(renderer, camera, canvasRef);
    setupCameras(camera, 0, 3.5);



    const dataTemp = {
      scene,
      camera,
      renderer,
      composer,
      canvasRef,
      renderPass: renderPixelatedPass,
      setScoresData,
      setTimer,
      setWinner,
      setShowPanel,
    };

    // if id is not a number set error and exit
    if (isNaN(parseInt(id))) {
      setGameOverInfo("Invalid Game id");
      setShowPanel(true);
      return;
    }


    loadModels(scene).then(() => {
      setLoading(false);
      setData(dataTemp);

      

      apiGet("gameSettings", "getGameSettings").then((settings) => {
        console.log(settings);

        const pointLeft = (dataTemp.scene.getObjectByName("pointLightLeft") as THREE.PointLight)
        pointLeft.color.set(settings.player1_color);
        pointLeft.position.set(-settings.lightOffsets.x, settings.lightOffsets.y, settings.lightOffsets.z);

        const pointRight = (dataTemp.scene.getObjectByName("pointLightRight") as THREE.PointLight)
        pointRight.color.set(settings.player2_color);
        pointRight.position.set(settings.lightOffsets.x, settings.lightOffsets.y, settings.lightOffsets.z);

        (dataTemp.renderPass as RenderPixelatedPass).setPixelSize(settings.pixel_size);
        setPlayerColors({
          player1: settings.player1_color,
          player2: settings.player2_color
        });
      })

      if (socketRef.current !== null) {
        return
      }
      socketRef.current = apiWebSocket("game", "joinGame", id);
      setupWebSocket(socketRef.current, dataTemp);
      installKeyListeners();
      animate(dataTemp);
    });

    return () => {
      // Cleanup WebSocket
      console.log("Cleanup...");

      if (socketRef.current) {
        socketRef.current.close();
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
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN)
      return;
    
    if (e.key === "ArrowLeft") {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', axis: -1 }));
      playerAxis = -1;
    } else if (e.key === "ArrowRight") {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', axis: 1 }));
      playerAxis = 1;
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN)
      return;

    if (e.key === "ArrowLeft" && playerAxis === -1) {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', axis: 0 }));
      playerAxis = 0;
    }

    if (e.key === "ArrowRight" && playerAxis === 1) {
      socketRef.current.send(JSON.stringify({ action: 'move_paddle', axis: 0 }));
      playerAxis = 0;
    }
  };

  const installKeyListeners = () => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  };

  const animate = (data: Data) => {
    const { composer } = data;
    composer.render();
    update(data);
    animationFrameId.current = requestAnimationFrame(() => animate(data));
  };

  const router = useRouter();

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
          <div style={{backgroundColor: playerColors.player1 + "CC"}} className='flex justify-center items-center w-48'>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scoreData.player_names.player1}</div>
          </div>

          <div style={{backgroundColor: playerColors.player1 + "AA"}} className={`h-16 w-16 flex justify-center items-center shadow-toplight`}>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scoreData.scores.player1}</div>
          </div>

          <div className='bg-foreground w-1'></div>

          <div style={{backgroundColor: playerColors.player2 + "AA"}} className={`h-16 w-16 flex justify-center items-center shadow-toplight`}>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scoreData.scores.player2}</div>
          </div>

          <div style={{backgroundColor: playerColors.player2 + "CC"}} className='flex justify-center items-center w-48'>
            <div style={{textShadow: `0px 4px 0px #FFFFFF50`}}>{scoreData.player_names.player2}</div>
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
