"use client";

import { useQuery } from "@tanstack/react-query";
import { getMatches, getSessions } from "@/lib/api";
import Link from "next/link";
import type { Session, Match } from "@/lib/types";

function SessionCard({ session }: { session: Session }) {
  const statusColors = {
    confirmed: "status-confirmed",
    pending: "status-pending",
    canceled: "status-canceled",
    in_progress: "status-confirmed",
    completed: "status-confirmed",
  };

  return (
    <Link
      href={`/session/${session.id}`}
      className="card-border p-4 block hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="font-medium">{session.skill}</p>
          <p className="text-sm text-gray-400">
            with {session.teacher.name}
          </p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded-full border ${statusColors[session.status]}`}
        >
          {session.status}
        </span>
      </div>
      <p className="text-sm text-gray-500 mt-2">
        {new Date(session.scheduled_at).toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })}
      </p>
    </Link>
  );
}

function MatchCard({ match }: { match: Match }) {
  return (
    <div className="flex flex-col items-center gap-1 w-16">
      <div className="w-14 h-14 rounded-full bg-charcoal flex items-center justify-center text-cream text-lg font-bold">
        {match.user2.name[0]}
      </div>
      <p className="text-xs text-center truncate w-full">{match.user2.name}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { data: sessions } = useQuery({
    queryKey: ["sessions"],
    queryFn: getSessions,
  });

  const { data: matches } = useQuery({
    queryKey: ["matches"],
    queryFn: getMatches,
  });

  const upcoming = sessions
    ?.filter((s) => s.status === "confirmed" || s.status === "pending")
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">New Matches</h2>
          <Link href="/swipe" className="text-sm text-terracotta">
            Find more
          </Link>
        </div>
        {matches && matches.length > 0 ? (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <div className="card-border p-8 text-center">
            <p className="text-editorial-subhead mb-4">No Matches Yet</p>
            <p className="text-warm-grey text-sm">
              Start swiping to find your skill match
            </p>
            <Link href="/swipe" className="btn-primary inline-block mt-4">
              Start Swiping
            </Link>
          </div>
        )}
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold">Upcoming Sessions</h2>
          <Link href="/calendar" className="text-sm text-terracotta">
            View all
          </Link>
        </div>
        {upcoming && upcoming.length > 0 ? (
          <div className="space-y-3">
            {upcoming.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        ) : (
          <div className="card-border p-8 text-center">
            <p className="text-editorial-subhead mb-4">No Sessions</p>
            <p className="text-warm-grey text-sm">No upcoming sessions</p>
          </div>
        )}
      </section>
    </div>
  );
}
