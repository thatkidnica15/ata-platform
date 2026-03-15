"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: "🏠" },
  { href: "/swipe", label: "Swipe", icon: "🍒" },
  { href: "/learning", label: "Learn", icon: "📚" },
  { href: "/calendar", label: "Calendar", icon: "📅" },
  { href: "/profile", label: "Profile", icon: "👤" },
];

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen pb-20">
      <header className="sticky top-0 z-50 bg-cream/80 backdrop-blur-sm border-b border-black/5">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold">
            at<span className="text-terracotta">ā</span>
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6">{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 bg-cream border-t border-black/5">
        <div className="max-w-lg mx-auto flex">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center py-3 text-xs transition-colors ${
                pathname === item.href
                  ? "text-terracotta"
                  : "text-warm-grey hover:text-charcoal"
              }`}
            >
              <span className="text-lg mb-0.5">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
