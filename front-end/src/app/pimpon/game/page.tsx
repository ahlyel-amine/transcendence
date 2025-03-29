"use client"
import { apiWebSocket } from '@/app/utils/actions/apiActions'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

type Props = {}

type Status = "none" | "in Queue..." | "joining..."

type GameMode = "normal" | "ranked" | "tournament"


function ChooseGameType() {
  const [status, setStatus] = useState<Status>("none");
  const [playersLeft, setPlayersLeft] = useState<number>(0);
  const [socket, setSocket] = useState<WebSocket>();
  const [clicked, setClicked] = useState(false)
  const router = useRouter();

  useEffect(() => {
    if (!socket)
        return

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data)
      console.log(data)
      if (data.status == "waiting") {
        setStatus("in Queue...");
        if (data.players_left) {
          setPlayersLeft(data.players_left);
        }
      } else if (data.status == "matched") {
        setStatus("joining...");
        router.push(data.url);
      }
    }

    socket.onclose = () => {
      setStatus("none");
      setClicked(false);
      console.log("Disconnected from websocket");
    }
    
    socket.onerror = () => {
      setStatus("none");
      setClicked(false);
      console.log("Error connecting to websocket");
    }

    return () => {
      if (socket)
        socket.close();
    }
  }, [socket])

  const joinQueue = (gameMode: GameMode) => {
    setClicked(true)
    console.log("Joining queue for " + gameMode);
    setSocket(apiWebSocket("game", "matchmaking", gameMode));
  }

  function QueueButton({gameMode}: {gameMode: GameMode}) {
    return (
      <button disabled={status !== "none" || clicked} onClick={() => joinQueue(gameMode)} className='bg-white p-4 disabled:bg-slate-400 disabled:border-b-black/50 border-b-black hover:border-b-black/50 border-4 text-3xl text-black'>
        Play {gameMode}
      </button>
    )
  }

  return (
    <div className='flex flex-col gap-4 justify-center items-center w-screen h-screen'>
      <div className='text-3xl'>Status: {status}</div>
      {playersLeft !== 0 && <div className='text-3xl'>Players Left: {playersLeft}</div>}
      <QueueButton gameMode="normal"/>
      <QueueButton gameMode="tournament"/>
      <QueueButton gameMode="ranked"/>
      <div>----</div>
      <button onClick={() => router.push("/pimpon/game/local")} className='bg-white p-4 disabled:bg-slate-400 disabled:border-b-black/50 border-b-black hover:border-b-black/50 border-4 text-3xl text-black'>
        Play Local
      </button>
    </div>
  )
}

function GameLobby({}: Props) {

  return (
    <ChooseGameType/>
  )
}

export default GameLobby