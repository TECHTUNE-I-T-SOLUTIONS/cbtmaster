import logoImg from '@/assets/images/logo.png';
import { Link } from 'react-router-dom';

export const Footer = () => {

    return (
      <div className="flex flex-col items-center py-12 border-t text-center text-muted-foreground">
        <Link to="/" className="flex items-center gap-2 font-bold text-primary">
          <img src={logoImg} alt="CBT Master Logo" className="h-8 w-auto object-contain" />
          <span className="text-xl tracking-tight">CBT Master</span>
        </Link>
        <div className="mt-4 flex flex-wrap justify-center gap-6 text-sm">
            <Link to="/about" className="hover:text-primary transition-colors cursor-pointer">About</Link>
            <Link to="/contact" className="hover:text-primary transition-colors cursor-pointer">Contact</Link>
            <Link to="/pricing" className="hover:text-primary transition-colors cursor-pointer">Pricing</Link>
        </div>
         <p>© {new Date().getFullYear()} CBT Master. All rights reserved.</p>
      </div>
    );
};
