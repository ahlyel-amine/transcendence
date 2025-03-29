'use client';
import { useRouter } from 'next/navigation';
import Button from '@/components/buttons/Button';
import { useAuth } from '@/store/authStore';

export default function NotAuthorized() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLoginClick = async () => {
    await logout();
    router.push('/login');
  };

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

      <div className="z-10 max-w-xl w-full bg-background border-4 border-thunder p-8 relative">
        {/* Error code */}
        <div className="flex justify-center mb-6">
          <div 
            className="text-orange text-9xl font-bold tracking-wide pixel-font" 
            style={{ 
              textShadow: '4px 4px 0px var(--wine), 8px 8px 0px rgba(0,0,0,0.1)',
              imageRendering: 'pixelated'
            }}
          >
            401
          </div>
        </div>

        {/* Message */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-wine mb-4">UNAUTHORIZED</h2>
          <p className="text-xl text-Juan mb-2">You don't have permission to access this page.</p>
          <p className="text-lg text-gray">Please log in or request access.</p>
        </div>

        {/* Simplified pixel decoration */}
        <div className="flex justify-center mb-8">
          <div className="w-full max-w-xs h-4 bg-thunder"></div>
        </div>

        {/* Actions with simpler hover effects */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {/* <Button
            name="Go Back"
            onClick={() => router.back()}
            className="bg-green text-white border-2 border-thunder px-8 py-3 hover:bg-blue transition-colors"
          /> */}
          
          <Button
            name="Go to Login"
            onClick={handleLoginClick}
            className="bg-orange text-white border-2 border-thunder px-8 py-3 hover:bg-yellow hover:text-foreground transition-colors flex items-center"
          
            
          />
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