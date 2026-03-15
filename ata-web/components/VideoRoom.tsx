"use client";

import { useEffect, useRef, useState } from "react";

interface VideoRoomProps {
  roomUrl: string;
  token: string;
}

export function VideoRoom({ roomUrl, token }: VideoRoomProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Daily.co iframe-based integration
    // For production, switch to @daily-co/daily-react components
    if (iframeRef.current) {
      setIsConnected(true);
    }
  }, [roomUrl, token]);

  const joinUrl = `${roomUrl}?t=${token}`;

  return (
    <div className="relative w-full h-full">
      {!isConnected && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="text-center text-white">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p>Connecting to session...</p>
          </div>
        </div>
      )}
      <iframe
        ref={iframeRef}
        src={joinUrl}
        className="w-full h-full border-0"
        allow="camera; microphone; fullscreen; display-capture"
        title="Video Session"
      />

      {/* Session controls overlay */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
        <button className="w-12 h-12 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/30 transition">
          🎤
        </button>
        <button className="w-12 h-12 rounded-full bg-white/20 backdrop-blur text-white flex items-center justify-center hover:bg-white/30 transition">
          📹
        </button>
        <button className="w-12 h-12 rounded-full bg-terracotta text-white flex items-center justify-center hover:bg-terracotta/80 transition-all duration-500">
          📞
        </button>
      </div>
    </div>
  );
}
