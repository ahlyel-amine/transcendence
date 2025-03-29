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
  player_1_username: string | null,
  player_2_username: string | null,
  player_1_ready: boolean,
  player_2_ready: boolean,
  timeout_time: string | null,
  game: number | null,
  parent_bracket: number
}

type BracketRowProps = {
  text: string | null,
  username?: string,
  score?: string,
  bracket?: BracketObject
}

function BracketRow({text, username, score = "-", bracket}: BracketRowProps) {

  if (text === null) {
    text = "TBD"
  }
  if (text.length > 9) {
    text = text.slice(0, 9) + '...'
  }

  const getRowStyle = () :{bg: string, text: string} =>  {
    if (bracket === undefined) {
      return {bg: "bg-white", text: "text-black"}
    }

    if (bracket.state === "Finished") {
      return bracket.winner === text ? { bg: "bg-green", text: "text-black" } : { bg: "bg-red", text: "text-black" }
    }
    if (bracket.state === "Playing") {
      return { bg: "bg-blue", text: "text-white" }
    }

    if (bracket.state === "Ready") {
      const isPLayer1 = text === bracket.player_1;
      if (isPLayer1) {
        return bracket.player_1_ready ? { bg: "bg-lime-500", text: "text-black" } : { bg: "bg-yellow", text: "text-black" }
      } else {
        return bracket.player_2_ready ? { bg: "bg-lime-500", text: "text-black" } : { bg: "bg-yellow", text: "text-black" }
      }
    }

    if (bracket.state === "Waiting" && text !== "TBD") {
      return {bg: "bg-gray", text: "text-gray"}
    }

    return {bg: "bg-gray", text: "text-gray"}
  }

  const rowStyle = getRowStyle()

  return (
    <div className={`bg-black flex border-t-[2px] box-border`}>
      <div className={`${rowStyle.text} ${rowStyle.bg} w-full overflow-hidden px-1`}>{text}</div>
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


  return (
    <div className='flex flex-col w-32 gap-1'>
      { bracket.state === "Ready" && bracket.timeout_time &&
      // <div className='text-sm'>{bracket.timeout_time}</div>
      // <CountDOwn date={new Date(bracket.timeout_time)} />
      <Countdown date={Date.parse(bracket.timeout_time)}  renderer={renderer}/>
      }
      <BracketRow text={player1} username={bracket.player_1_username ?? undefined} score={score1} bracket={bracket} />
      <BracketRow text={player2} username={bracket.player_2_username ?? undefined} score={score2} bracket={bracket} />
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
  error: string | null;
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
        <BracketRow text={winner} score="👑"/>
      </div>
    </>
  )
}

function Tournament({}: Props) {
  const username = useProfile().userProfile?.username;
  const { id } = useParams<{ id: string }>();
  const socketRef = useRef<WebSocket | null>(null); // Use useRef instead of useState
  const [brackets, setBrackets] = useState<BracketObject[] | null>(null);
  const [actionState, setActionState] = useState<ActionButtonState>("none");
  const [error, setError] = useState<string | null>(null);
  const [winner, setWinner] = useState<string>("Winner");
  const router = useRouter();

  function updateActionState(brackets: BracketObject[]) {
    const winnerBracket = brackets.find(bracket => bracket.depth_level === 0 && bracket.state === "Finished")

    if (winnerBracket) {
      setWinner(winnerBracket.winner || "Winner")
      setActionState("none")
      return 
    }

    const isPlaying = brackets.find(bracket => {
      if (bracket.player_1_username !== username && bracket.player_2_username !== username) {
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
      return bracket.player_1_username === username || bracket.player_2_username === username
    })

    const playerLost = brackets.some(bracket => {
      if (bracket.player_1_username !== username && bracket.player_2_username !== username) {
        return false;
      }

      const displayName = bracket.player_1_username === username ? bracket.player_1 : bracket.player_2
      return bracket.state === "Finished" && bracket.winner !== displayName
    })

    if (!playerExists || playerLost) {
      setActionState("none")
      return
    }

    // Search for a bracket that you have to be ready in
    const readyBracket = brackets.find(bracket => {
      if (bracket.state === "Ready") {
        if (bracket.player_1_username === username) {
          return !bracket.player_1_ready
        } else if (bracket.player_2_username === username) {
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
    if (socketRef.current) {
      socketRef.current.close();
    }

    // if id is not a number set error and exit
    if (isNaN(parseInt(id))) {
      setError("Invalid tournament id");
      return;
    }

    const socket = apiWebSocket("game", "joinTournament", id);
    socketRef.current = socket;

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      if (data.type === "brackets_update") {
        data.brackets = data.brackets.sort((a: BracketObject, b: BracketObject) => a.id - b.id);
        setBrackets(data.brackets);
        updateActionState(data.brackets);
      } else if (data.status === "matched") {
        setActionState("wait");
        router.push(data.url);
      } else if (data.status === "error") {
        setError(data.message);
      }
    };

    socket.onclose = () => {
      console.log("Disconnected from WebSocket");
    };

    return () => {
      socket.close();
    };
  }, [id]);

  return (
    <div className='flex w-full h-full flex-col items-center'>
      <div className='fixed bottom-10 right-10'>
        {actionState !== "none" && <ActionButton action={actionState} socketRef={socketRef} />}
      </div>
      <div className="flex h-screen justify-center gap-10 items-center">
        <Brackets error={error} brackets={brackets} winner={winner} />
      </div>
    </div>
  );
}

export default Tournament;
