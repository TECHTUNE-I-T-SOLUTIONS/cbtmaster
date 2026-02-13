import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { LucideMenu, LucideX, LucideSun, LucideMoon } from 'lucide-react';
import { useState, useEffect } from 'react';
import logoImg from '@/assets/images/logo.png';

export const Navbar = () => {
  const { isAuthenticated, user, theme, toggleTheme } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-primary">
          <img src={logoImg} alt="CBT Master Logo" className="h-8 w-auto object-contain" />
          <span className="text-xl tracking-tight">CBT Master</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/contact" className="text-sm font-medium hover:text-primary transition-colors">Contact</Link>
          <Link to="/pricing" className="text-sm font-medium hover:text-primary transition-colors">Pricing</Link>
          <Link to="/about" className="text-sm font-medium hover:text-primary transition-colors">About</Link>
          
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <LucideSun className="h-5 w-5 text-amber-100" /> : <LucideMoon className="h-5 w-5 text-indigo-900" />}
          </button>

          {isAuthenticated ? (
            <Button asChild>
              <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link>
            </Button>
          ) : (
            <div className="flex items-center gap-4">
              <Button variant="ghost" asChild>
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link to="/signup">Get Started</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-4 md:hidden">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-muted transition-colors text-muted-foreground"
          >
            {theme === 'dark' ? <LucideSun className="h-5 w-5 text-amber-500" /> : <LucideMoon className="h-5 w-5 text-indigo-500" />}
          </button>
          <button onClick={() => setIsOpen(!isOpen)}>
            {isOpen ? <LucideX /> : <LucideMenu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b bg-background p-4 flex flex-col gap-4 animate-in slide-in-from-top-4">
          <Link to="/contact" className="text-sm font-medium">Contact</Link>
          <Link to="/pricing" className="text-sm font-medium">Pricing</Link>
          <Link to="/about" className="text-sm font-medium">About</Link>
          <hr />
          {isAuthenticated ? (
            <Link to="/dashboard" className="text-sm font-medium">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium">Login</Link>
              <Link to="/signup" className="text-sm font-medium">Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};
