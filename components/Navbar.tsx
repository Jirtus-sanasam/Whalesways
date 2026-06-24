'use client';

import Link from 'next/link';
import { MessageCircle } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-[#0B2C8A]">
      <div className="backdrop-blur-lg bg-white/5 border-b border-white/10">
        <div className="container mx-auto px-4 py-5 flex items-center justify-between">

          {/* LEFT: Logo + Nav Links */}
          <div className="flex items-center gap-10">
            
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-bold text-white tracking-wide">
                whalesways.
              </span>
            </Link>

            {/* Nav Links */}
            <nav className="flex items-center gap-6">
              {[
                { name: 'Home', href: '/' },
                { name: 'Screener', href: '/screener' },
                { name: 'News', href: '/News' },
                { name: 'Sentiment', href: '/sentiment' },
                { name: 'Watchlist', href: '/watchlist' },
              ].map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-white/80 hover:text-white transition font-medium"

                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* RIGHT: Auth Buttons */}
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-white/80 hover:text-white transition font-medium"
            >
              Login
            </Link>

            <Link
              href="/signup"
               className="px-4 py-2 rounded-lg 
  bg-white/10 text-white font-semibold
  backdrop-blur-md border border-white/20
  hover:bg-white hover:text-[#020344]
  transition duration-200"
            >
              Sign Up
            </Link>
          </div>

        </div>
      </div>
    </header>
  );
}
