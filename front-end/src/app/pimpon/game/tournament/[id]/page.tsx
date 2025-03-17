"use client"
import { apiWebSocket } from '@/app/utils/actions/apiActions';
import { useProfile } from '@/store/profileStore';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react'
import Countdown, { CountdownRendererFn } from "react-countdown";

type Props = {}

type BracketObject = {
  id: number,
  state: "Waiting" | "Ready" | "Playing" | "Finished",
  depth_level: number,
  winner: string | null,
  player_1: string | null,
  player_2: string | null,
  player_1_id: number | null,
  player_2_id: number | null,
  player_1_ready: boolean,
  player_2_ready: boolean,
  timeout_time: string | null,
  game: number | null,
  parent_bracket: number
}

type BracketRowProps = {
  name: string | null,
  score?: string,
  bracket?: BracketObject
}

function BracketRow({name, score = "-", bracket}: BracketRowProps) {

  if (name === null) {
    name = "TBD"
  }
  if (name.length > 9) {
    name = name.slice(0, 9) + '...'
  }

  const getRowStyle = () :{bg: string, text: string} =>  {
    if (bracket === undefined) {
      return {bg: "bg-white", text: "text-black"}
    }

    if (bracket.state === "Finished") {
      return bracket.winner === name ? { bg: "bg-green", text: "text-black" } : { bg: "bg-red", text: "text-black" }
    }
    if (bracket.state === "Playing") {
      return { bg: "bg-blue", text: "text-white" }
    }

    if (bracket.state === "Ready") {
      const isPLayer1 = name === bracket.player_1;
      if (isPLayer1) {
        return bracket.player_1_ready ? { bg: "bg-lime-500", text: "text-black" } : { bg: "bg-yellow", text: "text-black" }
      } else {
        return bracket.player_2_ready ? { bg: "bg-lime-500", text: "text-black" } : { bg: "bg-yellow", text: "text-black" }
      }
    }

    if (bracket.state === "Waiting" && name !== "TBD") {
      return {bg: "bg-gray-500", text: "text-gray-500"}
    }

    return {bg: "bg-gray-900", text: "text-gray-500"}
  }


  const rowStyle = getRowStyle()

  return (
    <div className={`bg-black flex border-t-[2px] box-border`}>
      <div className={`${rowStyle.text} ${rowStyle.bg} w-full overflow-hidden px-1`}>{name}</div>
      <div className='w-8 text-center'>{score}</div>
    </div>
  )
}
const renderer: CountdownRendererFn = ({ hours, minutes, seconds, completed }) => {
  if (completed) {
    // Render a complete state
    return <span className='text-xs'>Timeouting...</span>;
  } else {
    // Render a countdown
    return (
      <span className='text-xs'>
        timeout in {hours * 60 * 60 + minutes * 60 + seconds} s
      </span>
    );
  }
};

function Bracket({bracket}: {bracket: BracketObject}) {

  const player1 = bracket.player_1 === null ? "TBD" : bracket.player_1
  const player2 = bracket.player_2 === null ? "TBD" : bracket.player_2
  const score1 = bracket.state !== "Finished" ? "-" : bracket.winner === bracket.player_1 ? "W" : "L"
  const score2 = bracket.state !== "Finished" ? "-" : bracket.winner === bracket.player_2 ? "W" : "L"

  if (bracket.timeout_time) {
    console.log("timeout_time", bracket.timeout_time)
  }

  return (
    <div className='flex flex-col w-32 gap-1'>
      { bracket.state === "Ready" && bracket.timeout_time &&
      // <div className='text-sm'>{bracket.timeout_time}</div>
      // <CountDOwn date={new Date(bracket.timeout_time)} />
      <Countdown date={Date.parse(bracket.timeout_time)}  renderer={renderer}/>
      }
      <BracketRow name={player1} score={score1} bracket={bracket} />
      <BracketRow name={player2} score={score2} bracket={bracket} />
    </div>
  )
}
type ActionButtonState = "ready" | "wait" | "none"

type ActionButtonProps = {
  action: ActionButtonState,
  socketRef: React.MutableRefObject<WebSocket | null>
}

function ActionButton({action, socketRef}: ActionButtonProps) {

  let onAction: () => void;

  switch (action) {
    case "none":
      return <></>;
    case "ready":
      onAction = () => {
        socketRef.current?.send(JSON.stringify({action: "Ready"}));
      }
      break;
    case "wait":
      onAction = () => {}
      break;
  }

  return (
    <button onClick={onAction} disabled={action === "wait"} className={`bg-white p-2 border-b-black hover:border-b-black/50 border-2 text-2xl text-black`}>
      {action}
    </button>
  )

}

type BracketsProps = {
  brackets: BracketObject[] | null;
  winner: string;
  error?: string;
}

function Brackets({brackets, winner, error}: BracketsProps) {
  if (error) {
    return <div>{error}</div>
  }

  if (!brackets) {
    return <div>Loading...</div>
  }

  const semi_finals = brackets.filter(bracket => bracket.depth_level === 1)
  const finals = brackets.filter(bracket => bracket.depth_level === 0)

  return (
    <>
      <div className='flex flex-col gap-16'>
        {semi_finals.map(bracket => <Bracket key={bracket.id} bracket={bracket}/>)}
      </div>
      <div>
        {finals.map(bracket => <Bracket key={bracket.id} bracket={bracket}/>)}
      </div>
      <div>
        <BracketRow name={winner} score="👑"/>
      </div>
    </>
  )
}

function Tournament({}: Props) {
  const user_id = useProfile().userProfile?.user;
  const { id } = useParams<{ id: string }>();
  const socketRef = useRef<WebSocket | null>(null); // Use useRef instead of useState
  const [brackets, setBrackets] = useState<BracketObject[] | null>(null);
  const [actionState, setActionState] = useState<ActionButtonState>("none");
  const [winner, setWinner] = useState<string>("Winner");
  const [error, setError] = useState<string | undefined>(undefined);
  const router = useRouter();

  function updateActionState(brackets: BracketObject[]) {
    const winnerBracket = brackets.find(bracket => bracket.depth_level === 0 && bracket.state === "Finished")

    if (winnerBracket) {
      setWinner(winnerBracket.winner || "Winner")
      setActionState("none")
      return 
    }

    const isPlaying = brackets.find(bracket => {
      if (bracket.player_1_id !== user_id && bracket.player_2_id !== user_id) {
        return false;
      }
      return bracket.state === "Playing"
    })

    if (isPlaying) {
        setActionState("wait");
        if (isPlaying.game)
          router.push("/pimpon/game/remote/" + isPlaying.game);
    }

    // if player doesn't exist in any bracket or already lost setState to none
    const playerExists = brackets.some(bracket => {
      return bracket.player_1_id === user_id || bracket.player_2_id === user_id
    })

    const playerLost = brackets.some(bracket => {
      if (bracket.player_1_id !== user_id && bracket.player_2_id !== user_id) {
        return false;
      }

      const displayName = bracket.player_1_id === user_id ? bracket.player_1 : bracket.player_2
      return bracket.state === "Finished" && bracket.winner !== displayName
    })

    if (!playerExists || playerLost) {
      setActionState("none")
      return
    }

    // Search for a bracket that you have to be ready in
    const readyBracket = brackets.find(bracket => {
      if (bracket.state === "Ready") {
        if (bracket.player_1_id === user_id) {
          return !bracket.player_1_ready
        } else if (bracket.player_2_id === user_id) {
          return !bracket.player_2_ready
        }
      }
      return false
    })

    if (readyBracket) {
      setActionState("ready")
    } else {
      setActionState("wait")
    }

  }


  useEffect(() => {
    const socket = apiWebSocket("tournament", 'socket', id);

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      console.log(data);
      if (data.type === "brackets_update") {
        data.brackets = data.brackets.sort((a: BracketObject, b: BracketObject) => a.id - b.id);
        setBrackets(data.brackets);
        updateActionState(data.brackets);
      } else if (data.status === "matched") {
        setActionState("wait");
        router.push(data.url);
      }
      else if (data.status === "error") {
        setError(data.message);
      }
    };

    socket.onclose = () => {
      console.log("Disconnected from WebSocket");
    };

    socketRef.current = socket;

    return () => socketRef.current?.close();
  }, [id]);

  return (
    <>
      <div className='fixed bottom-10 right-10'>
        {actionState !== "none" && <ActionButton action={actionState} socketRef={socketRef} />}
      </div>
      <div className="flex h-screen justify-center gap-10 items-center">
        <Brackets brackets={brackets} winner={winner} error={error} />
      </div>
    </>
  );
}

export default Tournament;
