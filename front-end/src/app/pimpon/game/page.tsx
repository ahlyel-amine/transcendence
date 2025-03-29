"use client"
import { apiWebSocket } from '@/app/utils/actions/apiActions'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { Card } from '@/components/shared/Card'

type Props = {}

type Status = "none" | "in Queue..." | "joining..."

type GameMode = "normal" | "ranked" | "tournament" | "local"

function ChooseGameType() {
  const [status, setStatus] = useState<Status>("none");
  const [playersLeft, setPlayersLeft] = useState<number>(0);
  const [socket, setSocket] = useState<WebSocket>();
  const [activeMode, setActiveMode] = useState<GameMode | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!socket)
      return

    socket.onmessage = (msg) => {
      const data = JSON.parse(msg.data)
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
      setActiveMode(null);
      console.log("Disconnected from websocket");
    }
    
    socket.onerror = () => {
      setStatus("none");
      setActiveMode(null);
      console.log("Error connecting to websocket");
    }

    return () => {
      if (socket)
      {
        socket.close();
        console.log("Socket closed",socket);
      }
    }
  }, [socket, router])

  const joinQueue = (gameMode: GameMode) => {
    if (gameMode === "local") {
      router.push("/pimpon/game/local");
      return;
    }
    
    setActiveMode(gameMode);
    console.log("Joining queue for " + gameMode);
    setSocket(apiWebSocket("game", "matchmaking", gameMode));
  }
  
  const cancelQueue = () => {
    if (socket) {
      socket.close();
      setPlayersLeft(0);
      setActiveMode(null);
      setStatus("none");
    }
  }

  const gameModes = [
    {
      id: "normal" as GameMode,
      title: "Casual",
      description: "Play a friendly match with no stakes",
      color: "bg-green",
      icon: "🎮"
    },
    {
      id: "tournament" as GameMode,
      title: "Tournament",
      description: "Join a tournament and compete for glory",
      color: "bg-wine",
      icon: "🏆"
    },
    {
      id: "ranked" as GameMode,
      title: "Ranked",
      description: "Test your skills and climb the leaderboard",
      color: "bg-wisteria",
      icon: "📊"
    },
    {
      id: "local" as GameMode,
      title: "Local",
      description: "Play against a friend on the same device",
      color: "bg-blue",
      icon: "👥"
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-background p-6 mx-auto">
    <div className="max-w-6xl flex flex-col justify-center items-center">
      {(status !== "none") && (
        <Card  top className="mb-8 p-6 w-full  max-w-md bg-yellow shadow-toplight">
          <div className="flex flex-col items-center text-center">
            <h3 className="text-3xl mb-2 text-background font-bold">{status}</h3>
            {playersLeft > 0 && (
              <p className="text-xl text-background mb-4">Players needed: {playersLeft}</p>
            )}
            <div className="w-full bg-background rounded-full h-2 mb-4">
              <div className="animate-pulse bg-green h-2 rounded-full w-full"></div>
            </div>
            <button 
              onClick={cancelQueue}
              className="px-8 py-3 bg-red hover:bg-opacity-90 text-white text-xl rounded shadow-toplight border-b-4 border-red-800 hover:border-b-2 hover:mt-0.5 transition-all"
            >
              Cancel
            </button>
          </div>
        </Card>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
        {gameModes.map((mode) => (
          <Card 
            key={mode.id}
            top
            className={`${mode.color} h-64 p-6 transition-all ${
              activeMode && activeMode !== mode.id ? "opacity-50 pointer-events-none" : ""
            } ${activeMode === mode.id ? "ring-4 ring-white" : ""}`}
          >
            <div className="flex flex-col h-full justify-between">
              <div>
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-3">{mode.icon}</span>
                  <h3 className="text-3xl font-bold text-background">{mode.title}</h3>
                </div>
                <p className="text-background/80 text-lg">{mode.description}</p>
              </div>
              <button 
                onClick={() => joinQueue(mode.id)}
                disabled={activeMode !== null && activeMode !== mode.id}
                className="mt-4 py-4 px-6 bg-background hover:bg-opacity-90 text-2xl font-semibold border-b-4 border-[#282828] hover:border-b-2 hover:mt-[1.125rem] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-toplight"
              >
                {mode.id === activeMode ? "In Queue..." : `Play ${mode.title}`}
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
    </div>
  )
}

function GameLobby({}: Props) {
  return (
    <ChooseGameType/>
  )
}

export default GameLobby