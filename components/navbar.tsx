'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Menu, UserPlus, Home, LayoutDashboard, Info, Sun, Moon, Bookmark, LogOut, UserCircle, Sparkles } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useAuth } from '@/app/contexts/AuthContext'; 
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'; 
import { Avatar, AvatarFallback } from '@/components/ui/avatar'; 
import { useState, useEffect } from 'react';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const router = useRouter(); 
  const { user, loading, logout } = useAuth(); 

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = async () => {
    try {
      await logout(); 
      router.push('/auth'); 
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (loading) {
    return null;
  }

  return (
    <nav className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white py-4 px-8 fixed w-full z-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/" className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">
          Moviora
        </Link>

        <div className="flex items-center space-x-6">
          {/* Theme toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="hidden md:flex items-center space-x-2"
          >
            {mounted && (
              theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span className="sr-only md:not-sr-only">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span className="sr-only md:not-sr-only">Dark Mode</span>
                </>
              )
            )}
          </Button>

          {/* Desktop menu */}
          <div className="hidden md:flex space-x-6 items-center">
            <NavLink href="/" icon={<Home className="w-4 h-4 mr-2" />} isActive={pathname === '/'}>
              Home
            </NavLink>
            <NavLink href="/about" icon={<Info className="w-4 h-4 mr-2" />} isActive={pathname === '/about'}>
              About
            </NavLink>
            {user && (
              <>
                <NavLink href="/dashboard" icon={<LayoutDashboard className="w-4 h-4 mr-2" />} isActive={pathname === '/dashboard'}>
                  Dashboard
                </NavLink>
                <NavLink href="/watchlist" icon={<Bookmark className="w-4 h-4 mr-2" />} isActive={pathname === '/watchlist'}>
                  Watchlist
                </NavLink>
              </>
            )}
          </div>

          {/* Profile Dropdown */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-12 w-12 rounded-full">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      <UserCircle className="h-10 w-10" />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center">
                    <UserCircle className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white">
              <Link href="/auth">
                <UserPlus className="w-4 h-4 mr-2" />
                Sign In / Up
              </Link>
            </Button>
          )}

          {/* Mobile menu button */}
          <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden mt-4 space-y-4 flex flex-col items-center">
          <NavLink href="/" icon={<Home className="w-4 h-4 mr-2" />} isActive={pathname === '/'}>
            Home
          </NavLink>
          <NavLink href="/about" icon={<Info className="w-4 h-4 mr-2" />} isActive={pathname === '/about'}>
            About
          </NavLink>
          {user && (
            <>
              <NavLink href="/dashboard" icon={<LayoutDashboard className="w-4 h-4 mr-2" />} isActive={pathname === '/dashboard'}>
                Dashboard
              </NavLink>
              <NavLink href="/watchlist" icon={<Bookmark className="w-4 h-4 mr-2" />} isActive={pathname === '/watchlist'}>
                Watchlist
              </NavLink>
              {/* Profile Dropdown for Mobile */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>
                        <UserCircle className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="center" forceMount>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center">
                      <UserCircle className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="flex items-center">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
          {!user && (
            <Button asChild className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white w-full">
              <Link href="/auth">
                <UserPlus className="w-4 h-4 mr-2" />
                Sign In / Up
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={toggleTheme}
            className="flex items-center space-x-2 w-full justify-center"
          >
            {mounted && (
              theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Dark Mode</span>
                </>
              )
            )}
          </Button>
        </div>
      )}
    </nav>
  );
}

function NavLink({ href, children, icon, isActive }: { href: string; children: React.ReactNode; icon?: React.ReactNode; isActive: boolean }) {
  return (
    <Link
      href={href}
      className={`hover:text-red-500 transition-colors flex items-center ${
        isActive ? 'text-red-500 font-semibold' : ''
      }`}
    >
      {icon}
      {children}
    </Link>
  );
}
