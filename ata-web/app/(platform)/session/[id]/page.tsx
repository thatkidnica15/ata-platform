"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getSessionRoom } from "@/lib/api";
import { VideoRoom } from "@/components/VideoRoom";

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();

  const { data: room, isLoading } = useQuery({
    queryKey: ["session-room", id],
    queryFn: () => getSessionRoom(id),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="animate-pulse text-4xl mb-4">📹</div>
          <p className="text-gray-400">Preparing your session...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-4">🔒</p>
        <h2 className="font-bold text-lg">Session not available</h2>
        <p className="text-gray-400 mt-1">
          This session hasn&apos;t started yet or has ended.
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50">
      <VideoRoom roomUrl={room.room_url} token={room.token} />
    </div>
  );
}
