"use client"
import { useRouter, useSearchParams } from 'next/navigation'
import React, { Suspense, useEffect, useState } from 'react'

type Props = {}

type Status = "none" | "in Queue..." | "joining..."

type GameMode = "normal" | "ranked" | "tournament"

function ChooseGameType() {
  const [status, setStatus] = useState<Status>("none");
  const [playersLeft, setPlayersLeft] = useState<number>(0);
  const [socket, setSocket] = useState<WebSocket>();
  const user_id = useSearchParams().get("user_id");
  const router = useRouter();

  useEffect(() => {
    if (!socket)
        return

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data)
      console.log(data)
      if (data.status == "Waiting") {
        setStatus("in Queue...");
        if (data.players_left) {
          setPlayersLeft(data.players_left);
        }
      } else if (data.status == "matched") {
        setStatus("joining...");
        router.push(data.url + "?user_id=" + user_id);
      }
    }

    socket.onclose = () => {
      setStatus("none");
      console.log("Disconnected from websocket");
    }

    return () => {
      if (socket)
        socket.close();
    }
  }, [socket])

  const joinQueue = (gameMode: GameMode) => {
    setSocket(new WebSocket("ws://" + window.location.hostname + ":8000/ws/matchmaking/" + gameMode + "?user_id=" + user_id));
  }

  return (
    <div className='flex flex-col gap-4 justify-center items-center w-screen h-screen'>
      <div className='text-3xl'>Status: {status}</div>
      {playersLeft !== 0 && <div className='text-3xl'>Players Left: {playersLeft}</div>}
      <button onClick={() => joinQueue("normal")} className='bg-white p-4 border-b-black hover:border-b-black/50 border-4 text-3xl text-black'>Play normal</button>
      <button onClick={() => joinQueue("tournament")} className='bg-white p-4 border-b-black hover:border-b-black/50 border-4 text-3xl text-black'>Play tournament</button>
      <button onClick={() => joinQueue("ranked")} className='bg-white p-4 border-b-black hover:border-b-black/50 border-4 text-3xl text-black'>Play ranked</button>
    </div>
  )
}

function GameLobby({}: Props) {

  return (
    <Suspense>
      <ChooseGameType/>
    </Suspense>
  )
}

export default GameLobby