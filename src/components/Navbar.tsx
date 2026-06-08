// import React, { useContext, useState, useEffect } from 'react';
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { AuthContext } from '../context/AuthContext';
// import { User, LogOut, Menu, X } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';

// export default function Navbar() {
//   const { user, logout } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [isOpen, setIsOpen] = useState(false);
//   const [scrolled, setScrolled] = useState(false);

//   useEffect(() => {
//     const handleScroll = () => {
//       setScrolled(window.scrollY > 20);
//     };
//     window.addEventListener('scroll', handleScroll);
//     return () => window.removeEventListener('scroll', handleScroll);
//   }, []);

//   const handleLogout = () => {
//     logout();
//     navigate('/');
//   };

//   const baseLinks = [
//     { name: 'Dashboard', path: '/dashboard' },
//     { name: 'New Resume', path: '/resume/builder' },
//     { name: 'ATS Scan', path: '/ats-scan' },
//     { name: 'Job Tracker', path: '/jobs' },
//     { name: 'Cover Letter', path: '/cover-letter' }
//   ];

//   const navLinks = user?.role === 'admin'
//     ? [...baseLinks, { name: 'Admin', path: '/admin' }]
//     : baseLinks;

//   const NavItem = ({ name, path }: { name: string, path: string }) => {
//     const isActive = location.pathname.startsWith(path);
//     return (
//       <Link to={path} className="relative px-3 py-2 font-medium text-sm group">
//         <span className={isActive ? 'text-white' : 'text-gray-300 group-hover:text-white transition-colors'}>{name}</span>
//         {isActive && (
//           <motion.div
//             layoutId="nav-indicator"
//             className="absolute bottom-0 left-0 w-full h-0.5 bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]"
//             initial={false}
//             transition={{ type: 'spring', stiffness: 500, damping: 30 }}
//           />
//         )}
//         <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white/30 transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100" />
//       </Link>
//     );
//   };

//   return (
//     <motion.nav
//       className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${scrolled ? 'glass-card' : 'bg-transparent border-transparent'}`}
//       initial={{ y: -100 }}
//       animate={{ y: 0 }}
//       transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
//     >
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         <div className="flex items-center justify-between h-16">
//           <div className="flex items-center">
//             <Link to="/" className="flex items-center gap-3 font-bold text-xl hover:scale-105 transition-transform duration-300">
//               {/* <div className="w-8 h-8 bg-[#3b82f6] rounded-lg flex items-center justify-center font-bold text-white text-sm shadow-[0_0_15px_rgba(59,130,246,0.5)]">AI</div>
//               <h1 className="text-xl font-bold tracking-tight text-white">ATS Align</h1> */}
//               <div className="relative w-8 h-8 flex-shrink-0">
//                 <div className="w-8 h-8 bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.5)] flex items-center justify-center">
//                   <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
//                     <rect x="2" y="1" width="10" height="14" rx="1.5" fill="white" fillOpacity="0.25" stroke="white" strokeOpacity="0.6" strokeWidth="0.8" />
//                     <rect x="4" y="4" width="6" height="1" rx="0.5" fill="white" fillOpacity="0.9" />
//                     <rect x="4" y="6.5" width="5" height="0.8" rx="0.4" fill="white" fillOpacity="0.6" />
//                     <rect x="4" y="8.5" width="4" height="0.8" rx="0.4" fill="white" fillOpacity="0.6" />
//                     <circle cx="14" cy="7" r="3.5" fill="#0f172a" fillOpacity="0.7" stroke="#f59e0b" strokeWidth="1" />
//                     <path d="M14 4.5L14.5 6.8L16.8 7L14.5 7.2L14 9.5L13.5 7.2L11.2 7L13.5 6.8Z" fill="#f59e0b" />
//                     <circle cx="13" cy="14" r="3" fill="#10b981" />
//                     <path d="M11.5 14L12.8 15.3L15 12.8" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
//                   </svg>
//                 </div>
//               </div>
//               <div className="flex flex-col leading-tight">
//                 <h1 className="text-base font-black tracking-tight text-white leading-none">ATS Align</h1>
//                 <span className="text-[9px] font-bold tracking-[0.15em] text-[#8b5cf6] uppercase leading-none">AI Career Suite</span>
//               </div>
//             </Link>
//           </div>

//           <div className="hidden md:flex items-center space-x-1">
//             {user ? (
//               <>
//                 {navLinks.map(link => <NavItem key={link.path} {...link} />)}

//                 <div className="relative group ml-6 flex items-center gap-2 pl-6 border-l border-white/10">
//                   <div className="w-9 h-9 rounded-full bg-[#1e293b] border border-white/20 flex items-center justify-center overflow-hidden shadow-inner">
//                     {user.picture ? (
//                       <img src={user.picture} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
//                     ) : (
//                       <User size={16} className="text-gray-400" />
//                     )}
//                   </div>
//                   <span className="font-semibold text-sm text-gray-200">{user.name}</span>
//                   <div className="absolute right-0 top-12 w-48 glass-card rounded-xl shadow-2xl py-2 opacity-0 translate-y-2 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-50">
//                     <Link to="/profile" className="flex items-center px-4 py-2 hover:bg-white/10 gap-3 text-sm text-gray-200 transition-colors"><User size={16} /> Profile</Link>
//                     <div className="h-px bg-white/10 my-1"></div>
//                     <button onClick={handleLogout} className="w-full flex items-center px-4 py-2 hover:bg-red-500/10 gap-3 text-sm text-red-400 transition-colors"><LogOut size={16} /> Logout</button>
//                   </div>
//                 </div>
//               </>
//             ) : (
//               <div className="flex items-center gap-4">
//                 <Link to="/login" className="px-4 py-2 rounded-lg font-medium text-sm text-gray-300 hover:text-white transition-colors">Login</Link>
//                 <Link to="/register" className="relative group overflow-hidden bg-[#3b82f6] text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-all hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]">
//                   <span className="relative z-10">Sign Up</span>
//                   <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
//                 </Link>
//               </div>
//             )}
//           </div>

//           {/* Mobile menu button */}
//           <div className="md:hidden flex items-center">
//             <button onClick={() => setIsOpen(!isOpen)} className="text-gray-300 hover:text-white transition-colors focus:outline-none">
//               {isOpen ? <X size={24} /> : <Menu size={24} />}
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Mobile Menu */}
//       <AnimatePresence>
//         {isOpen && (
//           <motion.div
//             initial={{ opacity: 0, x: '100%' }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: '100%' }}
//             transition={{ type: 'spring', damping: 25, stiffness: 200 }}
//             className="md:hidden fixed top-16 right-0 bottom-0 w-64 glass-card border-l border-white/10 p-6 flex flex-col gap-4 shadow-2xl"
//           >
//             {user ? (
//               <div className="flex flex-col gap-3">
//                 <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
//                   <div className="w-10 h-10 rounded-full bg-[#1e293b] overflow-hidden flex items-center justify-center">
//                     {user.picture ? <img src={user.picture} alt="" className="w-full h-full object-cover" /> : <User size={18} />}
//                   </div>
//                   <div className="font-semibold">{user.name}</div>
//                 </div>
//                 {navLinks.map((link, i) => (
//                   <motion.div key={link.path} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
//                     <Link to={link.path} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg font-medium text-gray-300 hover:bg-white/10 hover:text-white transition">{link.name}</Link>
//                   </motion.div>
//                 ))}
//                 <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
//                   <Link to="/profile" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg font-medium text-gray-300 hover:bg-white/10 hover:text-white transition">Profile</Link>
//                 </motion.div>
//                 <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
//                   <button onClick={() => { handleLogout(); setIsOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg font-medium text-red-400 hover:bg-red-500/10 transition mt-4 pt-4 border-t border-white/10">Logout</button>
//                 </motion.div>
//               </div>
//             ) : (
//               <div className="flex flex-col gap-4 mt-4">
//                 <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
//                   <Link to="/login" onClick={() => setIsOpen(false)} className="block text-center px-4 py-2 rounded-lg font-medium text-white bg-white/5 hover:bg-white/10 transition border border-white/10">Login</Link>
//                 </motion.div>
//                 <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
//                   <Link to="/register" onClick={() => setIsOpen(false)} className="block text-center px-4 py-2 rounded-lg font-bold text-white bg-[#3b82f6] shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-[#3b82f6]">Sign Up</Link>
//                 </motion.div>
//               </div>
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.nav>
//   );
// }




import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { User, LogOut, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, loading, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const baseLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'New Resume', path: '/resume/builder' },
    { name: 'ATS Scan', path: '/ats-scan' },
    { name: 'Job Tracker', path: '/jobs' },
    { name: 'Cover Letter', path: '/cover-letter' }
  ];

  const navLinks = user?.role === 'admin'
    ? [...baseLinks, { name: 'Admin', path: '/admin' }]
    : baseLinks;

  const NavItem = ({ name, path }: { name: string; path: string }) => {
    const isActive = location.pathname.startsWith(path);
    return (
      <Link to={path} className="relative px-3 py-2 font-medium text-sm group">
        <span className={isActive ? 'text-white' : 'text-gray-300 group-hover:text-white transition-colors'}>
          {name}
        </span>
        {isActive && (
          <motion.div
            layoutId="nav-indicator"
            className="absolute bottom-0 left-0 w-full h-0.5 bg-[#3b82f6] shadow-[0_0_8px_#3b82f6]"
            initial={false}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        )}
        <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white/30 transition-all duration-300 group-hover:w-full opacity-0 group-hover:opacity-100" />
      </Link>
    );
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 w-full z-40 transition-all duration-300 ${
        scrolled ? 'glass-card' : 'bg-transparent border-transparent'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 hover:scale-105 transition-transform duration-300">
            <div className="relative w-8 h-8 flex-shrink-0">
              <div className="w-8 h-8 bg-gradient-to-br from-[#3b82f6] to-[#8b5cf6] rounded-lg shadow-[0_0_15px_rgba(59,130,246,0.5)] flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="1" width="10" height="14" rx="1.5" fill="white" fillOpacity="0.25" stroke="white" strokeOpacity="0.6" strokeWidth="0.8"/>
                  <rect x="4" y="4" width="6" height="1" rx="0.5" fill="white" fillOpacity="0.9"/>
                  <rect x="4" y="6.5" width="5" height="0.8" rx="0.4" fill="white" fillOpacity="0.6"/>
                  <rect x="4" y="8.5" width="4" height="0.8" rx="0.4" fill="white" fillOpacity="0.6"/>
                  <circle cx="14" cy="7" r="3.5" fill="#0f172a" fillOpacity="0.7" stroke="#f59e0b" strokeWidth="1"/>
                  <path d="M14 4.5L14.5 6.8L16.8 7L14.5 7.2L14 9.5L13.5 7.2L11.2 7L13.5 6.8Z" fill="#f59e0b"/>
                  <circle cx="13" cy="14" r="3" fill="#10b981"/>
                  <path d="M11.5 14L12.8 15.3L15 12.8" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <div className="flex flex-col leading-tight">
              <h1 className="text-base font-black tracking-tight text-white leading-none">
                ATS<span className="text-[#3b82f6]">·</span>Align
              </h1>
              <span className="text-[9px] font-bold tracking-[0.15em] text-[#8b5cf6] uppercase leading-none">
                AI Career Suite
              </span>
            </div>
          </Link>

          {/* Desktop Nav — only render after auth is resolved */}
          <div className="hidden md:flex items-center space-x-1">
            {/* While loading, show nothing to avoid flash of wrong links */}
            {loading ? (
              <div className="w-6 h-6 border-2 border-[#3b82f6] border-t-transparent rounded-full animate-spin" />
            ) : user ? (
              <>
                {navLinks.map(link => <NavItem key={link.path} {...link} />)}

                <div className="relative group ml-6 flex items-center gap-2 pl-6 border-l border-white/10">
                  <div className="w-9 h-9 rounded-full bg-[#1e293b] border border-white/20 flex items-center justify-center overflow-hidden shadow-inner">
                    {user.picture ? (
                      <img src={user.picture} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <User size={16} className="text-gray-400" />
                    )}
                  </div>
                  <span className="font-semibold text-sm text-gray-200">{user.name}</span>
                  <div className="absolute right-0 top-12 w-48 glass-card rounded-xl shadow-2xl py-2 opacity-0 translate-y-2 invisible group-hover:opacity-100 group-hover:translate-y-0 group-hover:visible transition-all duration-300 z-50">
                    <Link to="/profile" className="flex items-center px-4 py-2 hover:bg-white/10 gap-3 text-sm text-gray-200 transition-colors">
                      <User size={16} /> Profile
                    </Link>
                    <div className="h-px bg-white/10 my-1" />
                    <button onClick={handleLogout} className="w-full flex items-center px-4 py-2 hover:bg-red-500/10 gap-3 text-sm text-red-400 transition-colors">
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Logged out — show only Login / Sign Up */
              <div className="flex items-center gap-4">
                <Link to="/login" className="px-4 py-2 rounded-lg font-medium text-sm text-gray-300 hover:text-white transition-colors">
                  Login
                </Link>
                <Link to="/register" className="relative group overflow-hidden bg-[#3b82f6] text-white px-5 py-2.5 rounded-lg font-bold text-sm transition-all hover:shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                  <span className="relative z-10">Sign Up</span>
                  <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            {!loading && (
              <button onClick={() => setIsOpen(!isOpen)} className="text-gray-300 hover:text-white transition-colors focus:outline-none">
                {isOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="md:hidden fixed top-16 right-0 bottom-0 w-64 glass-card border-l border-white/10 p-6 flex flex-col gap-4 shadow-2xl"
          >
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
                  <div className="w-10 h-10 rounded-full bg-[#1e293b] overflow-hidden flex items-center justify-center">
                    {user.picture
                      ? <img src={user.picture} alt="" className="w-full h-full object-cover" />
                      : <User size={18} />}
                  </div>
                  <div className="font-semibold">{user.name}</div>
                </div>
                {navLinks.map((link, i) => (
                  <motion.div key={link.path} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                    <Link to={link.path} onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg font-medium text-gray-300 hover:bg-white/10 hover:text-white transition">
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-lg font-medium text-gray-300 hover:bg-white/10 hover:text-white transition">
                    Profile
                  </Link>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
                  <button onClick={() => { handleLogout(); setIsOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg font-medium text-red-400 hover:bg-red-500/10 transition mt-4 pt-4 border-t border-white/10">
                    Logout
                  </button>
                </motion.div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 mt-4">
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="block text-center px-4 py-2 rounded-lg font-medium text-white bg-white/5 hover:bg-white/10 transition border border-white/10">
                    Login
                  </Link>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="block text-center px-4 py-2 rounded-lg font-bold text-white bg-[#3b82f6] shadow-[0_0_15px_rgba(59,130,246,0.3)] border border-[#3b82f6]">
                    Sign Up
                  </Link>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}