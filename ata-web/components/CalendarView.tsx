"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import type { Session } from "@/lib/types";

const SKILL_EMOJIS: Record<string, string> = {
  technology: "💻",
  "creative-arts": "🎨",
  music: "🎵",
  languages: "🌍",
  business: "💼",
  culinary: "🍳",
  fitness: "💪",
  academics: "📚",
  crafts: "🛠️",
  gaming: "🎮",
  lifestyle: "🌟",
  sustainability: "🌿",
};

const STATUS_COLORS = {
  confirmed: "border-l-[#5B7B5E] bg-[#5B7B5E]/5",
  pending: "border-l-[#C4A97D] bg-[#C4A97D]/5",
  canceled: "border-l-terracotta bg-terracotta/5",
  in_progress: "border-l-charcoal bg-charcoal/5",
  completed: "border-l-warm-grey bg-warm-grey/5",
};

interface CalendarViewProps {
  sessions: Session[];
}

export function CalendarView({ sessions }: CalendarViewProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());

  const currentMonth = selectedDate.getMonth();
  const currentYear = selectedDate.getFullYear();

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, Session[]>();
    sessions.forEach((s) => {
      const key = new Date(s.scheduled_at).toDateString();
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });
    return map;
  }, [sessions]);

  const selectedDateSessions =
    sessionsByDate.get(selectedDate.toDateString()) || [];

  function navigateMonth(delta: number) {
    setSelectedDate(
      new Date(currentYear, currentMonth + delta, 1)
    );
  }

  return (
    <div className="space-y-6">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigateMonth(-1)}
          className="p-2 hover:bg-black/5 rounded-xl"
        >
          &larr;
        </button>
        <h2 className="font-bold">
          {selectedDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <button
          onClick={() => navigateMonth(1)}
          className="p-2 hover:bg-black/5 rounded-xl"
        >
          &rarr;
        </button>
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="text-xs text-gray-400 py-2">
            {d}
          </div>
        ))}
        {/* Empty cells before first day */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const date = new Date(currentYear, currentMonth, day);
          const daySessions = sessionsByDate.get(date.toDateString());
          const isSelected =
            selectedDate.toDateString() === date.toDateString();
          const isToday =
            new Date().toDateString() === date.toDateString();

          return (
            <button
              key={day}
              onClick={() => setSelectedDate(date)}
              className={`relative p-2 rounded-xl text-sm transition-all duration-500 ${
                isSelected
                  ? "bg-charcoal text-cream"
                  : isToday
                    ? "bg-black/5 font-bold"
                    : "hover:bg-black/[0.03]"
              }`}
            >
              {day}
              {daySessions && (
                <div className="flex justify-center gap-0.5 mt-0.5">
                  {daySessions.slice(0, 3).map((s) => (
                    <div
                      key={s.id}
                      className={`w-1 h-1 rounded-full ${
                        s.status === "confirmed"
                          ? "bg-[#5B7B5E]"
                          : s.status === "pending"
                            ? "bg-[#C4A97D]"
                            : "bg-terracotta"
                      } ${isSelected ? "!bg-cream" : ""}`}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected day sessions */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDate.toDateString()}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="space-y-3"
        >
          <h3 className="font-medium text-sm text-gray-400">
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h3>
          {selectedDateSessions.length > 0 ? (
            selectedDateSessions.map((session) => (
              <Link
                key={session.id}
                href={`/session/${session.id}`}
                className={`block p-4 rounded-xl border-l-4 ${STATUS_COLORS[session.status]}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {SKILL_EMOJIS[session.skill] || "📝"}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium">{session.skill}</p>
                    <p className="text-sm text-gray-400">
                      {new Date(session.scheduled_at).toLocaleTimeString(
                        "en-US",
                        { hour: "numeric", minute: "2-digit" }
                      )}{" "}
                      &middot; {session.duration_minutes}min
                    </p>
                  </div>
                  <span className="text-xs capitalize text-gray-400">
                    {session.status}
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-gray-300 text-sm text-center py-4">
              No sessions this day
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
