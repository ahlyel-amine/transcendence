"use client";
import React, { useEffect, useState } from 'react';

const LoadingFlag = () => {
  const [showFlag, setShowFlag] = useState(false);

  useEffect(() => {
    setShowFlag(true);
    const timer = setTimeout(() => setShowFlag(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const renderLoadingElements = () => {
    const elements = [];
    for (let i = 0; i < 5; i++) {
      elements.push(
        <div
          key={i}
          className={`w-8 h-8  m-1 animate-play ${i % 2 === 0 ? 'bg-red animate-ping' : 'bg-yellow'}`}
          style={{ animationDelay: `${i * 0.2}s` }}
        ></div>
      );
    }
    return elements;
  };

  return (
    <>
      {showFlag && (
        <div className='h-full w-full bg-background z-50 fixed top-0 left-0 flex items-center justify-center'>
          <div className='flex'>
            {renderLoadingElements()}
          </div>
        </div>
      )}
    </>
  );
};

export default LoadingFlag;
