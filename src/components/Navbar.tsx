import React, { useState, useEffect, useRef } from "react";
import { Search, Bell, User, LogOut, X, Menu, Home, Tv, Film, Flame, List, Baby, Ticket, CalendarDays } from "lucide-react";
import { useLocation } from "react-router-dom";
import Dock from "./ui/Dock";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { auth } from "@/lib/firebase";

interface NavbarProps {
  onSearch: (query: string) => void;
}

export default function Navbar({ onSearch }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();

  const getBreadcrumb = () => {
    switch (location.pathname) {
      case '/': return 'Home';
      case '/tv-shows': return 'TV Shows';
      case '/movies': return 'Movies';
      case '/new-popular': return 'New & Popular';
      case '/my-list': return 'My List';
      case '/kids': return 'Kids';
      case '/booking': return 'Book Tickets';
      case '/my-bookings': return 'My Tickets';
      default: return '';
    }
  };
  const breadcrumb = getBreadcrumb();

  const dockItems = [
    { icon: <Home size={20} />, label: 'Home', onClick: () => window.location.href = '/' },
    { icon: <Tv size={20} />, label: 'TV Shows', onClick: () => window.location.href = '/tv-shows' },
    { icon: <Film size={20} />, label: 'Movies', onClick: () => window.location.href = '/movies' },
    { icon: <Flame size={20} />, label: 'New & Popular', onClick: () => window.location.href = '/new-popular' },
    { icon: <List size={20} />, label: 'My List', onClick: () => window.location.href = '/my-list' },
    { icon: <Baby size={20} />, label: 'Kids', onClick: () => window.location.href = '/kids' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchToggle = () => {
    if (isSearchOpen && searchQuery === "") {
      setIsSearchOpen(false);
    } else {
      setIsSearchOpen(true);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
  };

  const clearSearch = () => {
    setSearchQuery("");
    onSearch("");
    setIsSearchOpen(false);
  };

  const handleSignOut = async () => {
    await auth.signOut();
    window.dispatchEvent(new CustomEvent("logout"));
  };

  return (
    <nav
      className={cn(
        "fixed top-0 z-50 flex h-[68px] w-full items-center justify-between px-[4%] transition-all duration-500",
        isScrolled ? "bg-netflix-black" : "bg-gradient-to-b from-black/70 via-black/30 to-transparent"
      )}
    >
      <div className="flex items-center gap-4 md:gap-10">
        <div className="flex items-center gap-2">
          <button 
            className="lg:hidden text-gray-200 hover:text-white mr-1"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <div 
            className="cursor-pointer text-[20px] md:text-[28px] font-[800] tracking-[-1px] text-netflix-red"
            onClick={() => window.location.href = '/'}
          >
            ZoroFlix
          </div>
          {breadcrumb && (
            <div className="lg:hidden ml-2 px-2 py-1 bg-zinc-900 rounded-md text-[10px] md:text-sm font-bold text-zinc-300 whitespace-nowrap">
              {breadcrumb}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4 text-gray-200">
        <button 
          onClick={() => window.location.href = '/my-bookings'}
          className="flex items-center gap-1 md:gap-2 bg-zinc-800 text-white px-2 py-1.5 md:px-3 md:py-1.5 rounded border border-zinc-700 hover:bg-zinc-700 transition-colors text-[10px] md:text-sm font-bold whitespace-nowrap"
        >
          <CalendarDays className="h-3 w-3 md:h-4 md:w-4" />
          <span className="hidden sm:inline">My Tickets</span>
        </button>
        <button 
          onClick={() => window.location.href = '/booking'}
          className="flex items-center gap-1 md:gap-2 bg-netflix-red/20 text-netflix-red px-2 py-1.5 md:px-3 md:py-1.5 rounded border border-netflix-red/30 hover:bg-netflix-red hover:text-black transition-colors text-[10px] md:text-sm font-bold whitespace-nowrap"
        >
          <Ticket className="h-3 w-3 md:h-4 md:w-4" />
          <span className="hidden sm:inline">Book Tickets</span>
        </button>
        <div className={cn(
          "flex items-center gap-2 border border-transparent px-2 py-1 transition-all duration-300",
          isSearchOpen && "border-white bg-black/60"
        )}>
          <Search 
            className="h-5 w-5 cursor-pointer transition hover:text-gray-400" 
            onClick={handleSearchToggle}
          />
          {isSearchOpen && (
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Titles, people, genres"
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-[200px] bg-transparent text-sm text-white placeholder:text-zinc-500 outline-none lg:w-[250px]"
            />
          )}
          {isSearchOpen && searchQuery && (
            <X 
              className="h-4 w-4 cursor-pointer text-zinc-400 hover:text-white" 
              onClick={clearSearch}
            />
          )}
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger render={<button className="flex cursor-pointer items-center gap-2 outline-none" />}>
            <div className="h-8 w-8 overflow-hidden rounded">
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png"
                alt="Avatar"
                referrerPolicy="no-referrer"
              />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 border-none bg-black/90 text-white">
            <DropdownMenuItem className="cursor-pointer focus:bg-white/10 focus:text-white">
              <User className="mr-2 h-4 w-4" />
              <span>Account</span>
            </DropdownMenuItem>
            <DropdownMenuItem 
              className="cursor-pointer text-red-500 focus:bg-red-500/10 focus:text-red-500"
              onClick={handleSignOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign out of Netflix</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile Menu Dropdown */}
      <div className={cn(
        "absolute top-[68px] left-0 w-full bg-black/95 border-t border-zinc-800 transition-all duration-300 lg:hidden overflow-hidden origin-top",
        isMobileMenuOpen ? "max-h-[300px] opacity-100" : "max-h-0 opacity-0"
      )}>
        <ul className="flex flex-col text-sm font-light text-gray-300">
          <li className="px-6 py-4 border-b border-zinc-800/50 cursor-pointer hover:bg-zinc-900 transition" onClick={() => window.location.href = '/'}>Home</li>
          <li className="px-6 py-4 border-b border-zinc-800/50 cursor-pointer hover:bg-zinc-900 transition" onClick={() => window.location.href = '/tv-shows'}>TV Shows</li>
          <li className="px-6 py-4 border-b border-zinc-800/50 cursor-pointer hover:bg-zinc-900 transition" onClick={() => window.location.href = '/movies'}>Movies</li>
          <li className="px-6 py-4 border-b border-zinc-800/50 cursor-pointer hover:bg-zinc-900 transition" onClick={() => window.location.href = '/new-popular'}>New & Popular</li>
          <li className="px-6 py-4 border-b border-zinc-800/50 cursor-pointer hover:bg-zinc-900 transition" onClick={() => window.location.href = '/my-list'}>My List</li>
          <li className="px-6 py-4 cursor-pointer hover:bg-zinc-900 transition" onClick={() => window.location.href = '/kids'}>Kids</li>
        </ul>
      </div>

      {/* Mac-style Dock Navbar for Desktop */}
      <Dock items={dockItems} />
    </nav>
  );
}
