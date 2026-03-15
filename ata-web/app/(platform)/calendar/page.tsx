"use client";

import { useQuery } from "@tanstack/react-query";
import { getSessions } from "@/lib/api";
import { CalendarView } from "@/components/CalendarView";

export default function CalendarPage() {
  const { data: sessions, isLoading } = useQuery({
    queryKey: ["sessions"],
    queryFn: getSessions,
  });

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Your Schedule</h1>
      {isLoading ? (
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl" />
          ))}
        </div>
      ) : (
        <CalendarView sessions={sessions || []} />
      )}
    </div>
  );
}
