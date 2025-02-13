"use client"
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import React, { act, useEffect, useRef, useState } from 'react'

type Props = {}

type BracketObject = {
  id: number,
  state: "waiting" | "ready" | "playing" | "finished",
  depth_level: number,
  winner: string | null,
  player_1: string | null,
  player_2: string | null,
  player_1_id: number | null,
  player_2_id: number | null,
  player_1_ready: boolean,
  player_2_ready: boolean,
  game: number | null,
  parent_bracket: number
}


type BracketRowProps = {
  name: string | null,
  score?: string,
  bracket: BracketObject
}

function BracketRow({name, score = "-", bracket}: BracketRowProps) {

  if (name === null) {
    name = "TBD"
  }
  if (name.length > 9) {
    name = name.slice(0, 9) + '...'
  }

  const getRowStyle = () :{bg: string, text: string} =>  {
    if (bracket === null) {
      return {bg: "bg-white", text: "text-black"}
    }

    if (bracket.state === "finished") {
      return bracket.winner === name ? { bg: "bg-green", text: "text-black" } : { bg: "bg-red", text: "text-black" }
    }
    if (bracket.state === "playing") {
      return { bg: "bg-blue", text: "text-white" }
    }

    if (bracket.state === "ready") {
      const isPLayer1 = name === bracket.player_1;
      if (isPLayer1) {
        return bracket.player_1_ready ? { bg: "bg-lime-500", text: "text-black" } : { bg: "bg-yellow", text: "text-black" }
      } else {
        return bracket.player_2_ready ? { bg: "bg-lime-500", text: "text-black" } : { bg: "bg-yellow", text: "text-black" }
      }
    }

    if (bracket.state === "waiting" && name !== "TBD") {
      return {bg: "bg-gray-800", text: "text-gray-500"}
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

function Bracket({bracket}: {bracket: BracketObject}) {

  const player1 = bracket.player_1 === null ? "TBD" : bracket.player_1
  const player2 = bracket.player_2 === null ? "TBD" : bracket.player_2
  const score1 = bracket.state !== "finished" ? "-" : bracket.winner === bracket.player_1 ? "W" : "L"
  const score2 = bracket.state !== "finished" ? "-" : bracket.winner === bracket.player_2 ? "W" : "L"

  return (
    <div className='flex flex-col w-32 gap-1'>
      {/* <div className='text-sm'>{bracket.state}</div> */}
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
        socketRef.current?.send(JSON.stringify({action: "ready"}));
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
}

function Brackets({brackets, winner}: BracketsProps) {
  if (!brackets) {
    return <div>Loading...</div>
  }

  const semi_finals = brackets.filter(bracket => bracket.depth_level === 1)
  const finals = brackets.filter(bracket => bracket.depth_level === 0)

  // const testBracket: BracketObject = {
  //   id: 0,
  //   state: "playing",
  //   depth_level: 0,
  //   winner: "test1",
  //   player_1: "test1",
  //   player_2: "test2",
  //   player_1_ready: true,
  //   player_2_ready: true,
  //   game: 0,
  //   parent_bracket: 0,
  // };

  return (
    <>
      <div className='flex flex-col gap-16'>
        {semi_finals.map(bracket => <Bracket key={bracket.id} bracket={bracket}/>)}
      </div>
      <div>
        {finals.map(bracket => <Bracket key={bracket.id} bracket={bracket}/>)}
      </div>
      <div>
        <BracketRow name={winner} score="👑" bracket={null}/>
      </div>
    </>
  )
}

function Tournament({}: Props) {
  const user_id = useSearchParams().get("user_id");
  const { id } = useParams<{ id: string }>();
  const socketRef = useRef<WebSocket | null>(null); // Use useRef instead of useState
  const [brackets, setBrackets] = useState<BracketObject[] | null>(null);
  const [actionState, setActionState] = useState<ActionButtonState>("none");
  const [winner, setWinner] = useState<string>("Winner");
  const router = useRouter();

  function updateActionState(brackets: BracketObject[]) {

    const winnerBracket = brackets.find(bracket => bracket.depth_level === 0 && bracket.state === "finished")

    if (winnerBracket) {
      setWinner(winnerBracket.winner || "Winner")
      setActionState("none")
      return 
    }

    const isPlaying = brackets.find(bracket => {
      if (bracket.player_1_id !== parseInt(user_id) && bracket.player_2_id !== parseInt(user_id)) {
        return false;
      }
      return bracket.state === "playing"
    })

    if (isPlaying) {
        setActionState("wait");
        if (isPlaying.game)
          router.push("/game/remote/" + isPlaying.game + "?user_id=" + user_id);
    }

    // if player doesn't exist in any bracket or already lost setState to none
    const playerExists = brackets.some(bracket => {
      return bracket.player_1_id === parseInt(user_id) || bracket.player_2_id === parseInt(user_id)
    })

    const playerLost = brackets.some(bracket => {
      if (bracket.player_1_id !== parseInt(user_id) && bracket.player_2_id !== parseInt(user_id)) {
        return false;
      }

      const displayName = bracket.player_1_id === parseInt(user_id) ? bracket.player_1 : bracket.player_2


      return bracket.state === "finished" && bracket.winner !== displayName
    })

    if (!playerExists || playerLost) {
      setActionState("none")
      return
    }

    // Search for a bracket that you have to be ready in
    const readyBracket = brackets.find(bracket => {
      if (bracket.state === "ready") {
        if (bracket.player_1_id === parseInt(user_id)) {
          return !bracket.player_1_ready
        } else if (bracket.player_2_id === parseInt(user_id)) {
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

    const socket = new WebSocket(`ws://${window.location.hostname}:8000/ws/tournament/${id}?user_id=${user_id}`);
    socketRef.current = socket;

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data);
      console.log(data);
      if (data.type === "brackets_update") {
        data.brackets = data.brackets.sort((a: BracketObject, b: BracketObject) => a.id - b.id);
        setBrackets(data.brackets);
        updateActionState(data.brackets);
      } else if (data.status === "matched") {
        setActionState("wait");
        router.push(data.url + "?user_id=" + user_id);
      }
    };

    socket.onclose = () => {
      console.log("Disconnected from WebSocket");
    };

    return () => {
      socket.close();
    };
  }, [id, user_id]); // Dependencies ensure this effect only runs when `id` or `user_id` changes

  return (
    <>
      <div className='fixed bottom-10 right-10'>
        {actionState !== "none" && <ActionButton action={actionState} socketRef={socketRef} />}
      </div>
      <div className="flex h-screen justify-center gap-10 items-center">
        <Brackets brackets={brackets} winner={winner} />
      </div>
    </>
  );
}

export default Tournament;
