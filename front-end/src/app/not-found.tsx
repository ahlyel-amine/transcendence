'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HomeIcon } from '@/components/icons/Icons';
import Button from '@/components/buttons/Button';
import { useState, useEffect } from 'react';

export default function NotFound() {
  const router = useRouter();
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [gameActive, setGameActive] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(5);

  // Handle 404 text click for hidden animation
  const handleErrorCodeClick = () => {
    setScore(0);
    setShowEasterEgg(true);
    setGameActive(true);
  };

  const handleGameClick = () => {
    if (gameActive) {
      setScore(score + 1);
      
    }
    if(score == 6)
    {
      window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ', '_blank');
    }
  };

  useEffect(() => {
    if (!gameActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameActive(false);
          setShowEasterEgg(false);
          return 5;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameActive]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative">
      {/* Simple pixelated border decoration */}
      <div className="absolute top-0 left-0 right-0 h-8 bg-thunder"></div>
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-thunder"></div>
      <div className="absolute left-0 top-0 bottom-0 w-8 bg-thunder"></div>
      <div className="absolute right-0 top-0 bottom-0 w-8 bg-thunder"></div>
      
      {/* Simple pixelated corners */}
      <div className="absolute top-8 left-8 h-8 w-8 bg-orange"></div>
      <div className="absolute top-8 right-8 h-8 w-8 bg-orange"></div>
      <div className="absolute bottom-8 left-8 h-8 w-8 bg-orange"></div>
      <div className="absolute bottom-8 right-8 h-8 w-8 bg-orange"></div>

      {/* Diagonal pixelated lines */}
      <div className="absolute h-4 w-20 bg-green rotate-45 opacity-60 top-1/4 left-1/4"></div>
      <div className="absolute h-4 w-20 bg-wine -rotate-45 opacity-60 bottom-1/4 right-1/4"></div>

      <div className="z-10 max-w-xl w-full bg-background border-4 border-thunder p-8 relative">
        {/* Error code */}
        <div className="flex justify-center mb-6">
          <div 
            className="text-orange text-9xl font-bold tracking-wide pixel-font cursor-pointer" 
            style={{ 
              textShadow: '4px 4px 0px var(--wine), 8px 8px 0px rgba(0,0,0,0.1)',
              imageRendering: 'pixelated'
            }}
            onClick={handleErrorCodeClick}
          >
            404
          </div>
        </div>

        {/* Easter egg message and mini-game */}
        {showEasterEgg && (
          <div className="text-center mb-6">
            <div className="text-3xl text-yellow mb-2">
              You found a secret! Click as fast as you can!
            </div>
            <div className="text-2xl text-orange mb-4">
              Time left: {timeLeft}s | Score: {score}
            </div>
            <button 
              onClick={handleGameClick}
              className={`w-20 h-20 bg-wine hover:bg-orange transition-colors rounded-full mx-auto block ${gameActive ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              disabled={!gameActive}
            >
              CLICK!
            </button>
          </div>
        )}

        {/* Message */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-wine mb-4">PAGE NOT FOUND</h2>
          <p className="text-xl text-Juan mb-2">The page you're looking for doesn't exist.</p>
          <p className="text-lg text-gray">Maybe it's hiding in another dimension?</p>
        </div>

        {/* Simplified pixel decoration */}
        <div className="flex justify-center mb-8">
          <div className="w-full max-w-xs h-4 bg-thunder"></div>
        </div>

        {/* Actions with simpler hover effects */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            name="Go Back"
            onClick={() => router.back()}
            className="bg-green text-white border-2 border-thunder px-8 py-3 hover:bg-blue transition-colors"
          />
          
          <Link 
            href="/pimpon" 
            className="flex items-center bg-orange text-white border-2 border-thunder px-8 py-3 hover:bg-yellow hover:text-foreground transition-colors"
          >
            <HomeIcon className="mr-2" height={20} width={20} color="white" />
            Back to Home
          </Link>
        </div>
      </div>

      {/* Minimal styles */}
      <style jsx global>{`
        .pixel-font {
          image-rendering: pixelated;
        }
      `}</style>
    </div>
  );
}