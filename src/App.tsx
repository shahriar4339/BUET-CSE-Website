import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate, 
  Link, 
  useLocation,
  useNavigate 
} from "react-router-dom";
import React, { useState, useEffect, createContext, useContext } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bell, 
  Calendar, 
  BookOpen, 
  Trophy, 
  LayoutDashboard, 
  LogOut, 
  User, 
  FileText,
  Clock,
  ExternalLink,
  ChevronRight,
  Plus,
  Upload,
  LogIn,
  Users,
  Check,
  X,
  ShieldAlert,
  MessageSquare,
  Send,
  Camera,
  MoreVertical,
  Reply,
  Smile,
  Pencil,
  Trash2,
  CornerUpLeft,
  SmilePlus,
  MapPin,
  Music,
  Paperclip,
  Download,
  File,
  Image as ImageIcon,
  Mic,
  Square,
  Bot,
  Zap,
  ArrowRight
} from "lucide-react";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signOut, 
  User as FirebaseUser 
} from "firebase/auth";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  addDoc, 
  updateDoc,
  deleteDoc,
  serverTimestamp, 
  query, 
  orderBy 
} from "firebase/firestore";
import { auth, db, googleProvider, storage } from "./lib/firebase";
import { 
  ref, 
  uploadBytesResumable, 
  getDownloadURL 
} from "firebase/storage";
import EmojiPicker, { Theme, EmojiClickData } from 'emoji-picker-react';
import AIAssistant from "./components/AIAssistant";
import Logo from "./components/Logo";

// --- Types & Constants ---

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Context & Auth ---
const AuthContext = createContext<any>(null);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isCR, setIsCR] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        setUser(firebaseUser);
        if (firebaseUser) {
          const adminCheck = firebaseUser.email === "shahriar.sls.imsl@gmail.com";
          setIsAdmin(adminCheck);
          
          // Sync profile from Firestore
          const docRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfile(data);
            setIsCR(adminCheck || data.role === "cr");
          } else {
            setIsCR(adminCheck);
          }
        } else {
          setProfile(null);
          setIsAdmin(false);
          setIsCR(false);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const logout = () => signOut(auth);

  const updateProfile = async (data: any) => {
    if (!user) return;
    const docRef = doc(db, "users", user.uid);
    await setDoc(docRef, {
      ...data,
      email: user.email,
      uid: user.uid,
      updatedAt: serverTimestamp()
    }, { merge: true });
    setProfile((prev: any) => ({ ...prev, ...data }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-dark flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple mx-auto flex items-center justify-center font-bold text-2xl shadow-xl animate-pulse">
            25
          </div>
          <p className="text-white/40 text-xs uppercase tracking-widest font-bold">Initializing Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, profile, isAdmin, isCR, loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return useContext(AuthContext);
}

// --- Components ---

function NavItem({ to, icon: Icon, label, active, onClick }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Link
        to={to}
        onClick={onClick}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative overflow-hidden group ${
          active 
            ? "text-brand-blue" 
            : "text-white/50 hover:text-white"
        }`}
      >
        {active && (
          <motion.div 
            layoutId="navActiveBg"
            className="absolute inset-0 bg-brand-blue/10 rounded-xl -z-0"
          />
        )}
        <div className={`absolute inset-0 bg-brand-purple/0 group-hover:bg-brand-purple/5 transition-colors -z-10`} />
        
        <Icon size={20} className={`relative z-10 transition-transform group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(157,80,187,0.5)] ${active ? "stroke-[2.5px]" : "stroke-[2px]"}`} />
        <span className={`relative z-10 font-bold text-sm transition-all ${active ? "translate-x-1" : ""}`}>{label}</span>
        
        {active && (
          <motion.div 
            layoutId="activeNavIndicator"
            className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-blue hidden md:block relative z-10 shadow-[0_0_8px_rgba(0,210,255,0.8)]"
          />
        )}
      </Link>
    </motion.div>
  );
}

function MobileNav() {
  const location = useLocation();
  const { user, profile, isAdmin } = useAuth();
  
  const navItems = [
    { to: "/", icon: LayoutDashboard, label: "Home" },
    { to: "/messages", icon: MessageSquare, label: "Chat" },
    { to: "/schedule", icon: Clock, label: "Routine" },
    { to: "/ai", icon: Bot, label: "AI Bot" },
    { to: "/academic", icon: BookOpen, label: "Studies" },
    { to: "/fest", icon: Trophy, label: "Events" },
    { to: "/members", icon: Users, label: "Members" },
    { to: "/profile", icon: User, label: "Profile" }
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] px-3 pb-4 pt-1 pointer-events-none">
      <div className="relative pointer-events-auto">
        <div className="glass-accent rounded-2xl border border-white/10 shadow-2xl flex items-center gap-2 py-2 px-1 backdrop-blur-3xl overflow-x-auto scrollbar-hide snap-x scroll-smooth">
          {navItems.map((item) => {
            if (item.to === "/members" && !isAdmin) return null;
            
            const isActive = location.pathname === item.to;
            return (
              <motion.div
                key={item.to}
                whileTap={{ scale: 0.9 }}
                className="shrink-0 snap-start"
              >
                <Link 
                  to={item.to}
                  className={`flex flex-col items-center gap-1 transition-all min-w-[72px] group ${isActive ? "text-brand-blue" : "text-white/40"}`}
                >
                  <div className={`p-2 rounded-xl transition-all relative ${isActive ? "bg-brand-blue/10 scale-110 shadow-lg shadow-brand-blue/5" : "bg-transparent"}`}>
                    <item.icon size={20} className={`transition-transform group-hover:scale-110 ${isActive ? "stroke-[2.5px]" : "stroke-[2px]"} group-hover:drop-shadow-[0_0_8px_rgba(0,210,255,0.4)]`} />
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-widest ${isActive ? "opacity-100" : "opacity-40"}`}>{item.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
        
        {/* Scroll Indicators */}
        <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#0a0a0a]/40 to-transparent pointer-events-none rounded-l-2xl" />
        <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#0a0a0a]/40 to-transparent pointer-events-none rounded-r-2xl" />
      </div>
    </div>
  );
}

function VisualBackground() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" />
      
      {/* Massive Floating Light Orbs */}
      <motion.div 
        animate={{ 
          x: [0, 200, -100, 0], 
          y: [0, -150, 100, 0],
          scale: [1, 1.4, 0.8, 1],
          opacity: [0.15, 0.25, 0.15]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-20%] left-[-20%] w-[80vw] h-[80vw] bg-brand-blue/20 rounded-full blur-[150px]"
      />
      <motion.div 
        animate={{ 
          x: [0, -200, 150, 0], 
          y: [0, 150, -120, 0],
          scale: [1, 0.7, 1.3, 1],
          opacity: [0.15, 0.25, 0.15]
        }}
        transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-20%] right-[-20%] w-[90vw] h-[90vw] bg-brand-purple/20 rounded-full blur-[180px]"
      />
      <motion.div 
        animate={{ 
          x: [-150, 150, 0, -150], 
          y: [150, -100, 150, 150],
          scale: [0.6, 1.3, 0.9, 0.6],
          opacity: [0.1, 0.2, 0.1]
        }}
        transition={{ duration: 30, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[20%] left-[20%] w-[70vw] h-[70vw] bg-accent-green/20 rounded-full blur-[160px]"
      />
    </div>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile, isAdmin, isCR, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-[#050505] text-slate-100 overflow-hidden relative">
      <VisualBackground />
      {/* Sidebar - Desktop Only */}
      <aside className="hidden lg:flex w-64 glass border-r border-white/5 p-6 flex-col fixed h-full z-50">
        <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer group" onClick={() => navigate("/")}>
          <Logo className="w-14 h-14" />
          <div>
            <h1 className="font-black tracking-tight text-lg leading-none uppercase">BUET CSE</h1>
            <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mt-1">Batch 25 Hub</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === "/"} />
          <NavItem to="/notices" icon={Bell} label="Notices" active={location.pathname === "/notices"} />
          <NavItem to="/schedule" icon={Clock} label="Schedule" active={location.pathname === "/schedule"} />
          <NavItem to="/ai" icon={Bot} label="AI Assistant" active={location.pathname === "/ai"} />
          <NavItem to="/academic" icon={BookOpen} label="Academic Hub" active={location.pathname === "/academic"} />
          <NavItem to="/messages" icon={MessageSquare} label="Message Hub" active={location.pathname === "/messages"} />
          <NavItem to="/fest" icon={Trophy} label="Fest Board" active={location.pathname === "/fest"} />
          <NavItem to="/results" icon={FileText} label="Results" active={location.pathname === "/results"} />
          {isAdmin && <NavItem to="/members" icon={Users} label="Members" active={location.pathname === "/members"} />}
        </nav>

        <div className="mt-auto space-y-4">
          <button 
            onClick={() => navigate("/profile")}
            className="w-full text-left p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 group hover:bg-white/10 transition-all cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 shrink-0 shadow-lg">
              {profile?.photoURL || user.photoURL ? (
                <img src={profile?.photoURL || user.photoURL} alt={user.displayName || ""} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full bg-brand-purple/20 flex items-center justify-center text-brand-purple italic font-bold">
                  {user.displayName?.[0] || <User size={20} />}
                </div>
              )}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="font-bold truncate text-sm flex items-center gap-2">
                {user.displayName?.split(' ')[0]}
                {isAdmin ? (
                  <span title="Batch Administrator" className="text-[7px] bg-accent-green text-black px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse">Admin</span>
                ) : isCR ? (
                  <span title="Class Representative" className="text-[7px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter">CR</span>
                ) : (
                  <span className="text-[7px] bg-sky-500 text-white px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter">Student</span>
                )}
              </p>
              <p className="text-[10px] text-white/30 truncate font-mono tracking-tighter">{profile?.studentId || "202505XX"}</p>
            </div>
          </button>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 glass border-b border-white/5 shrink-0 z-40">
          <Link to="/" className="flex items-center gap-2">
            <Logo className="w-10 h-10" />
            <h1 className="font-black text-xs tracking-tighter uppercase">BUET CSE</h1>
          </Link>
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/notices")} className="p-2 text-white/40"><Bell size={18} /></button>
            <button 
              onClick={() => navigate("/profile")}
              className="w-8 h-8 rounded-lg overflow-hidden border border-white/10"
            >
              {profile?.photoURL || user.photoURL ? (
                <img src={profile?.photoURL || user.photoURL} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full bg-brand-purple/20 flex items-center justify-center text-[10px] text-brand-purple font-bold">
                  {user.displayName?.[0]}
                </div>
              )}
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto scrollbar-hide relative pb-24 lg:pb-0 z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 1.02, filter: "blur(10px)" }}
              transition={{ 
                duration: 0.4, 
                ease: [0.23, 1, 0.32, 1]
              }}
              className="p-4 md:p-8 max-w-7xl mx-auto w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        <MobileNav />
      </main>
    </div>
  );
}

// --- Views ---

function LoginView() {
  const { login, user } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  if (user) return <Navigate to="/" replace />;

  const handleLoginAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    // Community access credential
    const BATCH_SECRET = "batch25hub"; 
    if (password === BATCH_SECRET) {
      login();
    } else {
      setError("Unauthorized Hub Access Key");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-bg-dark">
      <VisualBackground />
      
      {/* Massive Side Falling Orbs - EXTREME EDITION */}
      <motion.div 
        initial={{ y: -1500, x: -600, opacity: 0, scale: 0.2 }}
        animate={{ 
          y: [-1500, 0, -300, 0], 
          x: [-600, -450, -500, -450],
          opacity: [0, 1, 1, 1],
          scale: [0.2, 2.5, 2.2, 2.5],
          filter: ["blur(100px)", "blur(80px)", "blur(100px)", "blur(80px)"]
        }}
        transition={{ 
          duration: 1.8, 
          times: [0, 0.6, 0.8, 1],
          ease: "easeOut"
        }}
        className="absolute top-1/4 left-0 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-brand-blue via-brand-purple/40 to-transparent z-0"
      />
      
      <motion.div 
        initial={{ y: -1800, x: 600, opacity: 0, scale: 0.2 }}
        animate={{ 
          y: [-1800, 100, -100, 100], 
          x: [600, 450, 500, 450],
          opacity: [0, 0.8, 0.8, 0.8],
          scale: [0.2, 2.2, 2, 2.2],
          filter: ["blur(120px)", "blur(100px)", "blur(120px)", "blur(100px)"]
        }}
        transition={{ 
          duration: 2.2, 
          delay: 0.4,
          times: [0, 0.6, 0.8, 1],
          ease: "easeOut"
        }}
        className="absolute top-1/3 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-brand-purple via-accent-green/30 to-transparent z-0"
      />

      <div className="w-full max-w-md relative z-10">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0, y: 100 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.6,
            duration: 0.8,
            ease: [0.23, 1, 0.32, 1]
          }}
          className="glass-card p-10 rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.8)] relative overflow-hidden ring-1 ring-white/10"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-brand-blue/10 blur-[100px] -mr-24 -mt-24" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-purple/10 blur-[100px] -ml-24 -mb-24" />

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="text-center mb-10"
          >
            <div className="mx-auto flex justify-center mb-6">
              <Logo className="w-40 h-40" />
            </div>
            <h2 className="text-4xl font-black tracking-tighter leading-none mb-2">HUB PORTAL</h2>
            <p className="text-white/30 font-black uppercase text-[10px] tracking-[0.3em]">Credentials Required</p>
          </motion.div>

          <motion.form 
            onSubmit={handleLoginAttempt}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-white/30 ml-2">Secure Passkey</label>
              <div className="relative group">
                <input 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className={`w-full bg-white/5 border ${error ? 'border-red-500/50' : 'border-white/10 group-hover:border-brand-blue/50'} rounded-2xl px-6 py-4 outline-none transition-all font-bold tracking-[0.8em] text-center text-xl focus:border-brand-blue shadow-inner`}
                />
                <div className="absolute inset-0 rounded-2xl bg-brand-blue/0 group-focus-within:bg-brand-blue/[0.02] pointer-events-none transition-colors" />
              </div>
              {error && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-red-500 text-[9px] font-black uppercase text-center mt-3 tracking-widest bg-red-500/10 py-2 rounded-lg border border-red-500/20"
                >
                  {error}
                </motion.p>
              )}
            </div>

            <button 
              type="submit"
              className="w-full flex items-center justify-center gap-4 bg-white text-black py-5 rounded-[2rem] font-black shadow-[0_20px_40px_-5px_rgba(0,0,0,0.4)] hover:bg-white hover:scale-[1.03] hover:shadow-[0_0_30px_rgba(0,210,255,0.3)] active:scale-[0.97] text-xs uppercase tracking-[0.2em] transition-all"
            >
              <LogIn size={18} />
              Authorize & Enter
            </button>
            <p className="text-[9px] text-center text-white/20 uppercase font-black tracking-widest leading-relaxed">
              Batch community access code required. <br />
              <span className="text-brand-blue/40 italic font-medium">Hint: batch25hub</span>
            </p>
          </motion.form>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
            className="text-center text-[10px] text-white/10 mt-10 uppercase tracking-[0.4em] font-black"
          >
            Authorized Personnel Only
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}

function ProfileSetupView() {
  const { user, profile, updateProfile } = useAuth();
  const [studentId, setStudentId] = useState("");
  const [name, setName] = useState(user?.displayName || "");
  const [photoURL, setPhotoURL] = useState(user?.photoURL || "");
  const [uploading, setUploading] = useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20000000) { // 20MB
      alert("Image is too large. Please choose an image smaller than 20MB.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoURL(reader.result as string);
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const presets = [
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid || '1'}`,
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Anya",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ 
      name, 
      studentId, 
      photoURL,
      role: user?.email === "shahriar.sls.imsl@gmail.com" ? "admin" : "student"
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <VisualBackground />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, filter: "blur(20px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        className="max-w-md w-full p-10 glass-card rounded-[3rem] relative z-10 mx-4"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/10 blur-[60px] -mr-16 -mt-16" />
        
        <h2 className="text-3xl font-black mb-2 tracking-tighter leading-none">AGENT IDENTITY</h2>
        <p className="text-white/30 mb-10 border-b border-white/5 pb-6 text-xs uppercase font-black tracking-widest">
          Verify your credentials in the Hub.
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col items-center gap-6">
            <div className="relative group">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                onClick={() => fileInputRef.current?.click()}
                className="w-40 h-40 rounded-3xl overflow-hidden border-2 border-brand-blue/30 bg-white/5 relative shadow-2xl cursor-pointer transition-colors hover:border-brand-blue"
              >
                {photoURL ? (
                  <>
                    <img 
                      src={photoURL} 
                      alt="Avatar" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer" 
                    />
                    <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                      <Camera size={32} className="text-white mb-2" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Update Feed</span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/20">
                    <Camera size={40} />
                    <span className="text-[10px] font-black uppercase mt-3 tracking-widest text-center px-4">Upload Identity Photo</span>
                  </div>
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-black/80 flex items-center justify-center backdrop-blur-md">
                    <div className="w-8 h-8 border-3 border-brand-blue border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </motion.div>
              
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-2 p-2 glass rounded-2xl border border-white/10 shadow-xl">
                {presets.map((p, i) => (
                  <button 
                    key={i}
                    type="button"
                    onClick={() => setPhotoURL(p)}
                    className={`w-8 h-8 rounded-lg overflow-hidden border-2 transition-all ${photoURL === p ? 'border-brand-blue scale-110 shadow-[0_0_10px_rgba(0,210,255,0.5)]' : 'border-transparent opacity-40 hover:opacity-100'}`}
                  >
                    <img src={p} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div className="space-y-6 pt-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black tracking-[0.2em] text-white/30 uppercase ml-1">Full Designation</label>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-brand-blue transition-all font-bold tracking-tight text-white/90 placeholder:text-white/10"
                placeholder="Your Full Name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black tracking-[0.2em] text-white/30 uppercase ml-1">Student ID / Serial</label>
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-brand-blue transition-all font-mono text-sm tracking-widest text-brand-blue placeholder:text-white/10"
                placeholder="202505XXX"
                value={studentId}
                onChange={e => setStudentId(e.target.value)}
                required
              />
            </div>
          </div>

          <button className="w-full bg-white text-black font-black py-5 rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(255,255,255,0.1)] hover:scale-[1.02] active:scale-[0.98] transition-all uppercase tracking-[0.2em] text-xs hover:bg-brand-blue hover:text-white">
            Initialize Access
          </button>
        </form>
      </motion.div>
    </div>
  );
}

function DashboardView() {
  const navigate = useNavigate();
  const [notices, setNotices] = useState<any[]>([]);
  const [academicItems, setAcademicItems] = useState<any[]>([]);
  const [fests, setFests] = useState<any[]>([]);

  useEffect(() => {
    const qNotices = query(collection(db, "notices"), orderBy("createdAt", "desc"));
    const unsubscribeNotices = onSnapshot(qNotices, (snapshot) => {
      setNotices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qAcademic = collection(db, "academic");
    const unsubscribeAcademic = onSnapshot(qAcademic, (snapshot) => {
      setAcademicItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qFests = collection(db, "fests");
    const unsubscribeFests = onSnapshot(qFests, (snapshot) => {
      setFests(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeNotices();
      unsubscribeAcademic();
      unsubscribeFests();
    };
  }, []);

  return (
    <div className="space-y-10 pb-10">
      {/* Hero Header */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-blue via-brand-purple to-brand-green rounded-3xl blur opacity-10 group-hover:opacity-20 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6 p-2">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-2 py-0.5 rounded-full bg-brand-blue/10 text-brand-blue text-[10px] font-black uppercase tracking-widest border border-brand-blue/20">V2.5.0 STABLE</span>
              <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
              <span className="text-white/20 text-[10px] font-medium uppercase tracking-[0.2em]">Batch 25 Mainframe</span>
            </div>
            <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-none mb-4 text-white">
              CORE <span className="text-transparent bg-clip-text bg-gradient-to-br from-brand-blue to-brand-purple italic">DASHBOARD</span>
            </h2>
            <p className="text-white/40 text-xs md:text-sm max-w-xl font-medium leading-relaxed">
              Welcome back to Central Command. Monitor batch activities, track academic milestones, and stay connected with the CSE 25 ecosystem.
            </p>
          </div>
          <div className="hidden lg:flex flex-col items-end gap-2 text-right">
            <div className="flex items-center gap-3 glass-accent px-4 py-3 rounded-2xl border border-white/10 shadow-2xl">
              <div className="text-right">
                <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Network Status</p>
                <p className="text-sm font-bold text-accent-green">ALL SYSTEMS NOMINAL</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-accent-green/10 flex items-center justify-center border border-accent-green/20">
                <Zap size={20} className="text-accent-green" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-2 gap-4 lg:gap-6 min-h-[600px]">
        {/* Main Feed Card - Message Hub (2x2) */}
        <motion.div 
          whileHover={{ y: -5 }}
          onClick={() => navigate("/messages")}
          className="md:col-span-3 md:row-span-2 glass-card rounded-[2.5rem] p-8 flex flex-col justify-between group cursor-pointer relative overflow-hidden border border-white/5 hover:border-brand-blue/30 transition-all shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/5 blur-[100px] -mr-32 -mt-32 group-hover:bg-brand-blue/10 transition-colors" />
          <div className="flex items-start justify-between relative z-10">
            <div>
              <div className="w-14 h-14 rounded-2xl bg-brand-blue/10 flex items-center justify-center text-brand-blue shadow-lg shadow-brand-blue/10 border border-brand-blue/20 group-hover:bg-brand-blue group-hover:text-black transition-all">
                <MessageSquare size={28} />
              </div>
              <h3 className="text-3xl font-black tracking-tighter mt-6 group-hover:text-brand-blue transition-colors">MESSAGE<br/>HUB</h3>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
              <span className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
              <span className="text-[10px] font-black tracking-[0.2em] text-white/60">LIVE FEED</span>
            </div>
          </div>
          <div className="relative z-10">
            <div className="space-y-3 mb-8 opacity-40 group-hover:opacity-100 transition-opacity">
              <div className="h-1.5 w-3/4 bg-white/10 rounded-full" />
              <div className="h-1.5 w-1/2 bg-white/10 rounded-full" />
            </div>
            <p className="text-white/40 text-[10px] uppercase font-black tracking-[0.3em]">Encrypted Batch Communication</p>
          </div>
        </motion.div>

        {/* Academic Status (3x1) */}
        <motion.div 
          whileHover={{ y: -5 }}
          onClick={() => navigate("/academic")}
          className="md:col-span-3 md:row-span-1 glass-card rounded-[2rem] p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between group cursor-pointer relative overflow-hidden border border-white/5 hover:border-brand-green/30 shadow-xl"
        >
          <div className="absolute -inset-full bg-gradient-to-tr from-brand-green/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
          <div className="relative z-10">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-green/60 mb-2 block">Intel Management</span>
            <h3 className="text-2xl font-black tracking-tighter mb-1">STUDIES HUB</h3>
            <p className="text-white/40 text-xs font-medium">Assignment tracker & archival system</p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-6 relative z-10">
            <div className="text-center">
              <p className="text-2xl font-black text-brand-green">{academicItems.length}</p>
              <p className="text-[8px] uppercase font-black tracking-widest text-white/30">Active Files</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-brand-green/10 flex items-center justify-center text-brand-green border border-brand-green/20 group-hover:bg-brand-green group-hover:text-black transition-all">
              <BookOpen size={24} />
            </div>
          </div>
        </motion.div>

        {/* AI Bot Shortcut (1.5x1) */}
        <motion.div 
          whileHover={{ y: -5 }}
          onClick={() => navigate("/ai")}
          className="md:col-span-1.5 md:row-span-1 glass-card rounded-[2rem] p-6 flex flex-col justify-between group cursor-pointer relative overflow-hidden border border-white/5 hover:border-brand-purple/30 bg-gradient-to-br from-transparent to-brand-purple/10 shadow-lg"
        >
          <div className="flex items-center justify-between text-brand-purple">
            <div className="w-10 h-10 rounded-xl bg-brand-purple/10 flex items-center justify-center border border-brand-purple/20">
              <Bot size={20} />
            </div>
            <Zap size={14} className="opacity-40" />
          </div>
          <div>
            <h4 className="text-lg font-black tracking-tighter">BUET AI</h4>
            <p className="text-white/30 text-[9px] uppercase font-bold tracking-widest mt-0.5">Assist Component</p>
          </div>
        </motion.div>

        {/* Fest Board (1.5x1) */}
        <motion.div 
          whileHover={{ y: -5 }}
          onClick={() => navigate("/fest")}
          className="md:col-span-1.5 md:row-span-1 glass-card rounded-[2rem] p-6 flex flex-col justify-between group cursor-pointer relative overflow-hidden border border-white/5 hover:border-brand-purple/30 shadow-lg"
        >
          <div className="flex items-center justify-between text-brand-purple">
            <div className="w-10 h-10 rounded-xl bg-brand-purple/10 flex items-center justify-center border border-brand-purple/20">
              <Trophy size={20} />
            </div>
            <span className="text-xs font-black">{fests.length}</span>
          </div>
          <div>
            <h4 className="text-lg font-black tracking-tighter">FEST BOARD</h4>
            <p className="text-white/30 text-[9px] uppercase font-bold tracking-widest mt-0.5">Upcoming Events</p>
          </div>
        </motion.div>
      </div>

      {/* Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Latest Notices - Left Sidebar Style (lg:span-4) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between px-2">
            <div>
              <h3 className="font-black text-lg tracking-tighter flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-brand-blue/10 flex items-center justify-center border border-brand-blue/20">
                  <Bell size={18} className="text-brand-blue" />
                </div>
                LATEST NOTICES
              </h3>
            </div>
            <Link to="/notices" className="text-[10px] font-black uppercase tracking-widest text-brand-blue hover:underline">Full Archive</Link>
          </div>
          
          <div className="space-y-3">
            {notices.slice(0, 4).map((notice, idx) => (
              <motion.div 
                key={notice.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                onClick={() => navigate("/notices")}
                className="glass-card p-5 rounded-2xl cursor-pointer group hover:bg-white/5 border border-white/5 hover:border-brand-blue/20 transition-all flex items-center gap-4 shadow-sm"
              >
                <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <p className="text-lg font-black text-white/20 group-hover:text-brand-blue/40">{(idx + 1).toString().padStart(2, '0')}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-white/90 truncate group-hover:text-brand-blue transition-colors uppercase tracking-tight">{notice.title}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/20">
                      {notice.createdAt?.toDate ? notice.createdAt.toDate().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : 'Syncing'}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-white/10" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-brand-blue/60">{notice.authorName?.split(' ')[0] || 'ADMIN'}</span>
                  </div>
                </div>
                <ChevronRight size={14} className="text-white/20 group-hover:text-brand-blue transition-colors group-hover:translate-x-1" />
              </motion.div>
            ))}
            {notices.length === 0 && <div className="text-center py-10 glass rounded-2xl border border-dashed border-white/10 text-white/20 italic text-sm">Waiting for incoming directives...</div>}
          </div>
        </div>

        {/* Schedule / Quick Look (lg:span-8) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-black text-lg tracking-tighter flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center border border-brand-green/20">
                <Clock size={18} className="text-brand-green" />
              </div>
              BATTLE PLAN
            </h3>
            <Link to="/schedule" className="text-[10px] font-black uppercase tracking-widest text-brand-green hover:underline">Full Strategy</Link>
          </div>
          
          <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 bg-gradient-to-br from-transparent via-transparent to-brand-green/5 relative overflow-hidden shadow-2xl min-h-[300px] flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-green/5 blur-[120px] -mr-40 -mt-40 pointer-events-none" />
            
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="px-4 py-1.5 rounded-full bg-brand-green/10 text-brand-green text-[10px] font-black uppercase tracking-widest border border-brand-green/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">EN ROUTE</div>
                <div className="h-px flex-1 bg-white/5" />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                  <h4 className="text-xs font-black tracking-[0.3em] text-white/20 uppercase mb-2">Next Engagement</h4>
                  <h2 className="text-3xl md:text-5xl font-black tracking-tighter leading-none text-white mb-2">NETWORK SECURITY LAB</h2>
                  <p className="text-brand-green font-bold text-sm tracking-tight italic">Tuesdays @ 11:00 AM - 01:00 PM</p>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 glass-accent p-4 rounded-2xl border border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-brand-green border border-white/10 shrink-0">
                      <User size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Professor / Lead</p>
                      <p className="text-sm font-bold truncate">Dr. Mostofa Zamal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 glass-accent p-4 rounded-2xl border border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-brand-green border border-white/10 shrink-0">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <p className="text-[10px] text-white/30 uppercase font-black tracking-widest">Sector / Room</p>
                      <p className="text-sm font-bold">Cyber Lab, 4th Floor</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center -space-x-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-8 h-8 rounded-lg border-2 border-brand-dark bg-brand-blue/20 flex items-center justify-center text-[10px] font-black text-brand-blue">ST</div>
                ))}
                <span className="ml-4 text-[10px] font-black text-white/20 tracking-widest">+{notices.length * 2} ATTENDING</span>
              </div>
              <button 
                onClick={() => navigate("/schedule")}
                className="w-full md:w-auto flex items-center justify-center gap-3 px-8 py-3 bg-brand-green text-black rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand-green/20 hover:scale-105 active:scale-95 transition-all"
              >
                ACCESS RECON <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NoticeBoardView() {
  const { user, isAdmin, isCR } = useAuth();
  const [notices, setNotices] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: "", content: "" });

  useEffect(() => {
    const q = query(collection(db, "notices"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.GET, "notices"));
    return unsubscribe;
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "notices"), {
        ...newNotice,
        authorId: user.uid,
        authorName: user.displayName,
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setNewNotice({ title: "", content: "" });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "notices");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Notice Board</h2>
          <p className="text-white/40">Real-time official announcements</p>
        </div>
        {(isAdmin || isCR) && (
          <button 
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-accent-blue text-white rounded-xl font-bold hover:scale-105 transition-transform shadow-[0_0_15px_rgba(59,130,246,0.2)]"
          >
            <Plus size={20} />
            New Announcement
          </button>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAdd} className="glass p-6 rounded-3xl mb-8 space-y-4 border-brand-blue/30 shadow-2xl shadow-brand-blue/5">
              <input 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-brand-blue transition-colors"
                placeholder="Announcement Title"
                value={newNotice.title}
                onChange={e => setNewNotice({ ...newNotice, title: e.target.value })}
                required
              />
              <textarea 
                className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-3 outline-none focus:border-brand-blue transition-colors min-h-[120px]"
                placeholder="Details of the announcement..."
                value={newNotice.content}
                onChange={e => setNewNotice({ ...newNotice, content: e.target.value })}
                required
              />
              <div className="flex gap-3 justify-end text-sm">
                <button 
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-6 py-2 hover:bg-white/5 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button className="px-6 py-2 bg-brand-blue text-black rounded-xl font-bold transition-transform hover:scale-105">
                  Post
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
          }
        }}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {notices.map((notice: any) => (
          <motion.div 
            layout
            key={notice.id} 
            variants={{ hidden: { opacity: 0, scale: 0.95, y: 20 }, show: { opacity: 1, scale: 1, y: 0 } }}
            whileHover={{ y: -5, boxShadow: "0 10px 40px -10px rgba(0,210,255,0.2)" }}
            className="glass p-6 rounded-3xl border-l-4 border-l-brand-blue transition-all"
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-white/90 leading-tight">{notice.title}</h3>
              <span className="text-[10px] bg-brand-blue/20 text-brand-blue px-2 py-1 rounded-md font-bold uppercase tracking-wider shrink-0">Official</span>
            </div>
            <p className="text-white/60 leading-relaxed mb-6 whitespace-pre-wrap text-sm">{notice.content}</p>
            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <div className="flex items-center gap-2 text-xs text-white/40">
                <User size={14} className="text-brand-blue" />
                <span className="font-medium underline decoration-brand-blue/30 underline-offset-4">{notice.authorName}</span>
              </div>
              <div className="text-[10px] text-white/30 font-medium">
                {notice.createdAt?.toDate ? notice.createdAt.toDate().toLocaleString() : 'Just now'}
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

function ScheduleView() {
  const { isAdmin, isCR } = useAuth();
  const days = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [schedule, setSchedule] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", time: "", room: "", teacher: "" });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "schedule"), (snapshot) => {
      setSchedule(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!selectedDay) return;
      await addDoc(collection(db, "schedule"), {
        ...newItem,
        day: selectedDay
      });
      setShowAdd(false);
      setNewItem({ name: "", time: "", room: "", teacher: "" });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "schedule");
    }
  };

  const filteredSchedule = schedule.filter(s => s.day === selectedDay);

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Class Schedule</h2>
          <p className="text-white/40 text-sm">Live batch routine tracking</p>
        </div>
        {(isAdmin || isCR) && (
          <button 
            onClick={() => setShowAdd(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-accent-green text-black rounded-xl font-bold hover:scale-105 transition-transform shadow-[0_0_15px_rgba(16,185,129,0.2)]"
          >
            <Plus size={20} />
            <span className="md:inline">Add Class</span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAdd} className="glass p-6 rounded-3xl mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Course Name</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-accent-green" placeholder="e.g. Algorithms" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Time Slot</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-accent-green" placeholder="e.g. 10:00 - 11:30" value={newItem.time} onChange={e => setNewItem({...newItem, time: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Room/Link</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-accent-green" placeholder="e.g. Room 302" value={newItem.room} onChange={e => setNewItem({...newItem, room: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Teacher</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-accent-green" placeholder="Teacher Name" value={newItem.teacher} onChange={e => setNewItem({...newItem, teacher: e.target.value})} />
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-3 mt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="px-6 py-2 rounded-xl hover:bg-white/5 transition-colors">Cancel</button>
                <button className="px-8 py-2 bg-accent-green text-black rounded-xl font-bold">Save for {selectedDay}</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-wrap gap-2">
        {days.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-6 py-2.5 rounded-xl font-semibold transition-all ${
              selectedDay === day 
                ? "bg-brand-green text-black shadow-lg shadow-brand-green/20" 
                : "glass text-white/50 hover:text-white"
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredSchedule.length > 0 ? (
          <AnimatePresence mode="popLayout">
            {filteredSchedule.map((item: any, i: number) => (
              <motion.div 
                layout
                initial={{ x: -20, opacity: 0, filter: "blur(5px)" }}
                animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ x: 20, opacity: 0, filter: "blur(5px)" }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                key={item.id} 
                className="glass-card p-6 rounded-[2rem] flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-brand-green/30"
              >
                <div className="flex items-center gap-6">
                  <div className="hidden md:flex w-16 h-16 rounded-2xl bg-brand-green/10 items-center justify-center text-brand-green shadow-[inset_0_0_20px_rgba(16,185,129,0.1)]">
                    <Clock size={28} className="animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold mb-1 group-hover:neon-glow transition-all">{item.name}</h4>
                    <div className="flex items-center gap-3 text-white/40 text-xs font-bold uppercase tracking-widest">
                      <span className="flex items-center gap-1 text-brand-green/80"><Clock size={12} /> {item.time}</span>
                      <span className="w-1 h-1 rounded-full bg-white/20" />
                      <span className="flex items-center gap-1"><MapPin size={12} /> {item.room}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-5 py-2.5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors cursor-default">
                  <User size={16} className="text-brand-green" />
                  <span className="text-sm font-bold tracking-tight">{item.teacher}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-20 text-center glass rounded-[2rem] border-dashed border-white/10 italic text-white/20"
          >
            No classes scheduled for {selectedDay}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function AcademicView() {
  const { isAdmin } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({ title: "", due: "", type: "Assignment", status: "Active" });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "academic"), (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "academic"), {
        ...newItem,
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setNewItem({ title: "", due: "", type: "Assignment", status: "Active" });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "academic");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Academic Hub</h2>
          <p className="text-white/40 text-sm">Track assignments and projects</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setShowAdd(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-accent-green text-black rounded-xl font-bold hover:scale-105 transition-transform shrink-0"
          >
            <Plus size={20} />
            Add Item
          </button>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAdd} className="glass p-5 md:p-6 rounded-2xl md:rounded-3xl mb-8 flex flex-col md:flex-row md:flex-wrap gap-4 items-stretch md:items-end">
              <div className="flex-1 min-w-[200px] space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Title</label>
                <input 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-accent-green"
                  placeholder="Task Name"
                  value={newItem.title}
                  onChange={e => setNewItem({...newItem, title: e.target.value})}
                  required
                />
              </div>
              <div className="md:w-40 space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Due Date</label>
                <input 
                  type="date"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-accent-green"
                  value={newItem.due}
                  onChange={e => setNewItem({...newItem, due: e.target.value})}
                  required
                />
              </div>
              <div className="md:w-40 space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Type</label>
                <select 
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 outline-none focus:border-accent-green"
                  value={newItem.type}
                  onChange={e => setNewItem({...newItem, type: e.target.value})}
                >
                  <option value="Assignment">Assignment</option>
                  <option value="Project">Project</option>
                  <option value="Exam">Exam</option>
                </select>
              </div>
              <div className="flex gap-2 shrink-0">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 md:flex-none px-4 py-2.5 rounded-xl hover:bg-white/5 transition-colors font-semibold">Cancel</button>
                <button className="flex-1 md:flex-none px-6 py-2.5 bg-accent-green text-black rounded-xl font-bold transition-all hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]">Add</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.1, delayChildren: 0.2 }
          }
        }}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {items.map(item => (
          <motion.div 
            key={item.id} 
            variants={{ hidden: { opacity: 0, scale: 0.9, y: 30 }, show: { opacity: 1, scale: 1, y: 0 } }}
            whileHover={{ y: -8, transition: { duration: 0.3 } }}
            className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group"
          >
            <div className={`absolute top-0 right-0 p-6 font-black text-[10px] uppercase tracking-[0.2em] ${item.status === 'Urgent' ? 'text-red-400' : 'text-brand-green'} brightness-125`}>
              {item.status}
            </div>
            <div className="flex items-center gap-4 mb-8">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${item.type === 'Project' ? 'bg-brand-purple/20 text-brand-purple' : 'bg-brand-blue/20 text-brand-blue'}`}>
                {item.type === 'Project' ? <BookOpen size={28} /> : <FileText size={28} />}
              </div>
              <div>
                <h4 className="text-xl font-black group-hover:neon-glow transition-all tracking-tight leading-tight">{item.title}</h4>
                <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.15em] mt-1.5">{item.type}</p>
              </div>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-black tracking-widest text-white/30">Deadline</p>
                  <p className="font-bold text-white/80">{item.due}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase font-black tracking-widest text-white/30">Progress</p>
                  <p className="font-mono text-xs text-brand-blue font-bold">34%</p>
                </div>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: "34%" }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="bg-brand-blue h-full rounded-full shadow-[0_0_15px_#00d2ff]" 
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button className="flex-1 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all text-[10px] font-black uppercase tracking-widest">Resources</button>
                <button className="flex-1 py-3 rounded-2xl bg-brand-blue text-black hover:scale-105 transition-all text-[10px] font-black uppercase tracking-widest shadow-lg shadow-brand-blue/20">Submit</button>
              </div>
            </div>
          </motion.div>
        ))}
        {items.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full py-20 text-center glass rounded-[2.5rem] border-dashed border-white/10 italic text-white/20"
          >
            No active academic tasks found
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function FestBoardView() {
  const { isAdmin, isCR } = useAuth();
  const [fests, setFests] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newFest, setNewFest] = useState({ title: "", date: "", location: "", description: "" });

  useEffect(() => {
    const q = query(collection(db, "fests"), orderBy("date", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedFests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFests(fetchedFests);

      // Auto-seed fests if they don't exist
      if (fetchedFests.length === 0 && (isAdmin || isCR)) {
        const initialFests = [
          {
            title: "Competitive Programming Fest 2026",
            date: "2026-06-15",
            location: "BUET ECE Building",
            description: "A battle of brains! Show your algorithmic prowess in this intense 5-hour contest. Top participants will get exclusive prizes and certificates.",
            createdAt: serverTimestamp()
          },
          {
            title: "CTF Fest 2026",
            date: "2026-08-20",
            location: "Cyber Lab, BUET",
            description: "Capture The Flag: A cybersecurity challenge. Test your skills in cryptography, reverse engineering, and web security. Join the ultimate hacker showdown!",
            createdAt: serverTimestamp()
          }
        ];
        initialFests.forEach(fest => addDoc(collection(db, "fests"), fest));
      }
    });
    return unsubscribe;
  }, [isAdmin, isCR]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "fests"), {
        ...newFest,
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setNewFest({ title: "", date: "", location: "", description: "" });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "fests");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold">Fest Board</h2>
          <p className="text-white/40 text-sm">Events for the community</p>
        </div>
        {(isAdmin || isCR) && (
          <button 
            onClick={() => setShowAdd(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-accent-purple text-white rounded-xl font-bold hover:scale-105 transition-transform"
          >
            <Plus size={20} />
            New Fest
          </button>
        )}
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleAdd} className="glass p-5 md:p-8 rounded-2xl md:rounded-[2.5rem] mb-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase">Fest Title</label>
                  <input 
                    className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-5 py-3 outline-none focus:border-accent-purple"
                    placeholder="e.g. CSE Carnival 2026"
                    value={newFest.title}
                    onChange={e => setNewFest({...newFest, title: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-white/40 uppercase">Event Date</label>
                  <input 
                    type="date"
                    className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-5 py-3 outline-none focus:border-accent-purple"
                    value={newFest.date}
                    onChange={e => setNewFest({...newFest, date: e.target.value})}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Location</label>
                <input 
                  className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-5 py-3 outline-none focus:border-accent-purple"
                  placeholder="e.g. Auditorium Hall"
                  value={newFest.location}
                  onChange={e => setNewFest({...newFest, location: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/40 uppercase">Description</label>
                <textarea 
                  className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-5 py-3 outline-none focus:border-accent-purple min-h-[100px]"
                  placeholder="What's happening?"
                  value={newFest.description}
                  onChange={e => setNewFest({...newFest, description: e.target.value})}
                  required
                />
              </div>
              <div className="flex gap-4 justify-end">
                <button type="button" onClick={() => setShowAdd(false)} className="px-6 md:px-8 py-2 md:py-3 rounded-xl md:rounded-2xl hover:bg-white/5 font-bold">Cancel</button>
                <button className="px-6 md:px-8 py-2 md:py-3 bg-accent-purple text-white rounded-xl md:rounded-2xl font-bold transition-all hover:shadow-[0_0_20px_rgba(139,92,246,0.4)]">Publish</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
          }
        }}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 gap-8"
      >
        {fests.map((fest: any) => (
          <motion.div 
            key={fest.id} 
            variants={{ hidden: { opacity: 0, y: 40, filter: "blur(10px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }}
            whileHover={{ y: -12, transition: { duration: 0.4 } }}
            className="glass-card rounded-[3rem] overflow-hidden group border border-white/5 relative"
          >
            <div className="relative h-72 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-transparent z-10" />
              <img 
                src={
                  fest.title?.toLowerCase().includes('hack') 
                    ? "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1000&auto=format&fit=crop"
                    : (fest.title?.toLowerCase().includes('competitive') || fest.title?.toLowerCase().includes('programming'))
                    ? "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1000&auto=format&fit=crop"
                    : (fest.title?.toLowerCase().includes('ctf') || fest.title?.toLowerCase().includes('cyber'))
                    ? "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1000&auto=format&fit=crop"
                    : "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1000&auto=format&fit=crop"
                } 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100" 
                alt={fest.title} 
              />
              <div className="absolute top-8 left-8 z-20">
                <span className="px-5 py-2 bg-brand-purple text-white rounded-full text-[10px] uppercase font-black tracking-widest shadow-[0_0_20px_rgba(139,92,246,0.5)]">Upcoming Event</span>
              </div>
            </div>
            <div className="p-10 relative z-20 -mt-20">
              <h3 className="text-4xl font-black tracking-tighter mb-4 group-hover:neon-glow transition-all leading-[0.9]">{fest.title}</h3>
              <div className="flex flex-wrap items-center gap-6 mb-8 text-white/40 text-xs font-black uppercase tracking-[0.2em]">
                <div className="flex items-center gap-2 text-brand-purple brightness-150">
                  <Calendar size={14} className="animate-pulse" />
                  {new Date(fest.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  {fest.location}
                </div>
              </div>
              <p className="text-white/60 leading-relaxed line-clamp-3 text-sm mb-10 font-medium">
                {fest.description}
              </p>
              <div className="flex items-center justify-between border-t border-white/5 pt-8">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-[3px] border-[#080808] bg-brand-purple/20 flex items-center justify-center text-[10px] font-black">25</div>
                  ))}
                  <div className="w-10 h-10 rounded-full border-[3px] border-[#080808] bg-white/5 flex items-center justify-center text-[10px] font-black text-white/40">+181</div>
                </div>
                <button className="px-10 py-3.5 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-purple hover:text-white transition-all transform active:scale-95 shadow-2xl">
                  Details
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        {fests.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-full py-32 text-center glass-card rounded-[3rem] border-dashed border-white/10"
          >
             <Trophy size={64} className="mx-auto mb-6 text-white/5" />
             <p className="text-xl font-bold text-white/20">No fests currently scheduled</p>
             <p className="text-sm text-white/10 mt-1 uppercase tracking-widest font-black">Stay connected for updates</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function MembersView() {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, [isAdmin]);

  const toggleCR = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "cr" ? "student" : "cr";
    try {
      await updateDoc(doc(db, "users", userId), { role: newRole });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "users");
    }
  };

  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold">Batch Members</h2>
        <p className="text-white/40 text-sm md:text-base">Manage class representatives and batchmates</p>
      </div>

      {/* Mobile-only Card List */}
      <div className="lg:hidden space-y-4">
        {users.map(user => (
          <div key={user.id} className="glass p-4 rounded-2xl border border-white/5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-brand-blue/10 flex items-center justify-center shrink-0">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
              ) : (
                <User size={20} className="text-brand-blue" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate">{user.name}</p>
              <p className="text-[10px] text-white/40 font-mono">{user.studentId}</p>
              <div className="mt-1">
                {user.email === "shahriar.sls.imsl@gmail.com" ? (
                  <span className="px-2 py-0.5 bg-accent-green text-black rounded text-[8px] font-black uppercase">Admin</span>
                ) : user.role === "cr" ? (
                  <span className="px-2 py-0.5 bg-red-500/20 text-red-500 rounded text-[8px] font-black uppercase">CR</span>
                ) : (
                  <span className="px-2 py-0.5 bg-sky-500/20 text-sky-400 rounded text-[8px] font-black uppercase">Student</span>
                )}
              </div>
            </div>
            {isAdmin && user.email !== "shahriar.sls.imsl@gmail.com" && (
              <button 
                onClick={() => toggleCR(user.id, user.role)}
                className={`p-2 rounded-xl transition-all ${
                  user.role === "cr" ? "bg-red-500/10 text-red-400" : "bg-accent-green/10 text-accent-green"
                }`}
              >
                <MoreVertical size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Desktop-only Table */}
      <div className="hidden lg:block glass rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-white/40">Student</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-white/40">Student ID</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-white/40">Role</th>
                <th className="px-8 py-5 text-xs font-bold uppercase tracking-widest text-white/40 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody 
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: { staggerChildren: 0.05 }
                }
              }}
              initial="hidden"
              animate="show"
              className="divide-y divide-white/5"
            >
              {users.map(user => (
                <motion.tr 
                  variants={{ hidden: { opacity: 0, x: -10 }, show: { opacity: 1, x: 0 } }}
                  key={user.id} 
                  className="hover:bg-white/5 transition-colors group"
                >
                  <td className="px-8 py-5">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden bg-brand-blue/10 flex items-center justify-center text-brand-blue font-bold shadow-inner border border-white/5">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt="" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                    style={{ imageRendering: 'high-quality', objectPosition: 'center' }}
                  />
                ) : (
                  user.name?.[0] || <User size={20} />
                )}
              </div>
              <div>
                <p className="font-bold text-sm tracking-tight">{user.name}</p>
                <p className="text-[10px] text-white/30 font-medium">{user.email}</p>
              </div>
            </div>
                  </td>
                  <td className="px-8 py-5 text-sm font-mono text-white/60 tabular-nums">{user.studentId}</td>
                  <td className="px-8 py-5">
                    {user.email === "shahriar.sls.imsl@gmail.com" ? (
                      <span className="px-3 py-1 bg-accent-green text-black rounded-lg text-[9px] font-black uppercase tracking-tighter shadow-[0_0_12px_rgba(16,185,129,0.5)] animate-pulse">Admin</span>
                    ) : user.role === "cr" ? (
                      <span className="px-3 py-1 bg-red-500/20 text-red-500 rounded-lg text-[9px] font-black uppercase tracking-tighter ring-1 ring-red-500/30">CR</span>
                    ) : (
                      <span className="px-3 py-1 bg-sky-500/20 text-sky-400 rounded-lg text-[9px] font-black uppercase tracking-tighter ring-1 ring-sky-500/30">Student</span>
                    )}
                  </td>
                  <td className="px-8 py-5 text-right">
                    {user.email !== "shahriar.sls.imsl@gmail.com" && (
                      <button 
                        onClick={() => toggleCR(user.id, user.role)}
                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                          user.role === "cr" 
                            ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 shadow-[0_0_15px_rgba(248,113,113,0.1)]" 
                            : "bg-accent-green/10 text-accent-green hover:bg-accent-green/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                        }`}
                      >
                        {user.role === "cr" ? "Revoke CR" : "Promote CR"}
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MessageHubView() {
  const { user, profile, isAdmin, isCR } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [editingMessage, setEditingMessage] = useState<any | null>(null);
  const [replyingTo, setReplyingTo] = useState<any | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const durationRef = React.useRef(0);
  const timerRef = React.useRef<any>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const finalDuration = durationRef.current;
        await uploadVoiceMessage(audioBlob, finalDuration);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      
      setRecordingDuration(0);
      durationRef.current = 0;
      timerRef.current = setInterval(() => {
        setRecordingDuration(prev => {
          const next = prev + 1;
          durationRef.current = next;
          return next;
        });
      }, 1000);
    } catch (err) {
      console.error("Microphone access denied or error:", err);
      alert("Could not start recording. Please ensure microphone access is granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const uploadVoiceMessage = async (blob: Blob, duration: number) => {
    if (blob.size < 100) return; // Ignore tiny/empty recordings

    try {
      setUploadingFile(true);
      const fileName = `voice_${Date.now()}.webm`;
      const fileRef = ref(storage, `chat/voice/${fileName}`);
      const uploadTask = uploadBytesResumable(fileRef, blob);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        },
        (error) => {
          console.error("Voice upload error:", error);
          alert("Failed to upload voice message. Please check your connection.");
          setUploadingFile(false);
          setUploadProgress(0);
        },
        async () => {
          try {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            
            await addDoc(collection(db, "messages"), {
              text: "Voice Message",
              senderId: user.uid,
              senderName: profile?.name || user.displayName || "Anonymous",
              senderPhoto: profile?.photoURL || user.photoURL || null,
              senderRole: isAdmin ? "admin" : isCR ? "cr" : "student",
              createdAt: serverTimestamp(),
              reactions: {},
              attachment: {
                url: downloadURL,
                name: fileName,
                type: 'audio/webm',
                size: blob.size,
                isVoice: true,
                duration: duration
              }
            });
          } catch (err) {
            console.error("Error adding message to Firestore:", err);
            alert("Voice uploaded but failed to send to message hub.");
          } finally {
            setUploadingFile(false);
            setUploadProgress(0);
          }
        }
      );
    } catch (err) {
      console.error("Voice upload catch error:", err);
      setUploadingFile(false);
      setUploadProgress(0);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 100000000) { // 100MB limit
      alert("File is too large. 100MB maximum.");
      return;
    }

    try {
      setUploadingFile(true);
      const fileRef = ref(storage, `chat/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(fileRef, file);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        }, 
        (error) => {
          console.error("Upload error:", error);
          alert("Upload failed. Check your connection.");
          setUploadingFile(false);
        }, 
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          // Send message with file
          const msgData: any = {
            text: file.name,
            senderId: user.uid,
            senderName: profile?.name || user.displayName,
            senderPhoto: profile?.photoURL || user.photoURL,
            senderRole: isAdmin ? "admin" : isCR ? "cr" : "student",
            createdAt: serverTimestamp(),
            reactions: {},
            attachment: {
              url: downloadURL,
              name: file.name,
              type: file.type,
              size: file.size
            }
          };

          if (replyingTo) {
            msgData.replyTo = {
              messageId: replyingTo.id,
              text: replyingTo.text,
              senderName: replyingTo.senderName
            };
          }

          await addDoc(collection(db, "messages"), msgData);
          setReplyingTo(null);
          setUploadingFile(false);
          setUploadProgress(0);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      );
    } catch (err) {
      console.error("File selection error:", err);
      setUploadingFile(false);
    }
  };

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "messages");
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      if (editingMessage) {
        await updateDoc(doc(db, "messages", editingMessage.id), {
          text: newMessage,
          updatedAt: serverTimestamp(),
          isEdited: true
        });
        setEditingMessage(null);
      } else {
        const msgData: any = {
          text: newMessage,
          senderId: user.uid,
          senderName: profile?.name || user.displayName,
          senderPhoto: profile?.photoURL || user.photoURL,
          senderRole: isAdmin ? "admin" : isCR ? "cr" : "student",
          createdAt: serverTimestamp(),
          reactions: {}
        };

        if (replyingTo) {
          msgData.replyTo = {
            messageId: replyingTo.id,
            text: replyingTo.text,
            senderName: replyingTo.senderName
          };
        }

        await addDoc(collection(db, "messages"), msgData);
        setReplyingTo(null);
      }
      setNewMessage("");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "messages");
    }
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    const msg = messages.find(m => m.id === messageId);
    const reactions = { ...(msg.reactions || {}) };
    const currentUsers = reactions[emoji] || [];

    if (currentUsers.includes(user.uid)) {
      reactions[emoji] = currentUsers.filter((id: string) => id !== user.uid);
      if (reactions[emoji].length === 0) delete reactions[emoji];
    } else {
      reactions[emoji] = [...currentUsers, user.uid];
    }

    try {
      await updateDoc(doc(db, "messages", messageId), { reactions });
      setShowReactions(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "messages");
    }
  };

  const deleteMessage = async (messageId: string) => {
    try {
      await deleteDoc(doc(db, "messages", messageId));
      setOptionsConfig(null);
      setDeleteConfirm(null);
    } catch (err: any) {
      console.error("Delete failed:", err);
      if (err.code === 'permission-denied') {
        alert("Permission denied. You can only delete your own messages.");
      } else {
        alert(`Delete failed: ${err.message || 'Unknown error'}`);
      }
      handleFirestoreError(err, OperationType.DELETE, `messages/${messageId}`);
    }
  };

  const [optionsConfig, setOptionsConfig] = useState<{ id: string, direction: 'up' | 'down' } | null>(null);
  const [showReactions, setShowReactions] = useState<string | null>(null);
  const [showFullPicker, setShowFullPicker] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const startEdit = (msg: any) => {
    setEditingMessage(msg);
    setNewMessage(msg.text);
    setReplyingTo(null);
    setOptionsConfig(null);
  };

  const startReply = (msg: any) => {
    setReplyingTo(msg);
    setEditingMessage(null);
    setNewMessage("");
    setOptionsConfig(null);
  };

  const handleMessageClick = (msg: any, e: React.MouseEvent) => {
    if (optionsConfig?.id === msg.id) {
      setOptionsConfig(null);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const chatContainer = e.currentTarget.closest('.messages-container');
    const containerRect = chatContainer?.getBoundingClientRect();
    
    // If message is in top 40% of container, show options below
    let direction: 'up' | 'down' = 'up';
    if (containerRect) {
      const relativeTop = rect.top - containerRect.top;
      if (relativeTop < 200) { // Near the top
        direction = 'down';
      }
    }

    setOptionsConfig({ id: msg.id, direction });
    setDeleteConfirm(null);
  };

  const onEmojiClick = async (messageId: string, emojiData: EmojiClickData) => {
    await handleReaction(messageId, emojiData.emoji);
    setShowFullPicker(null);
  };

  const quickEmojis = ["👍", "❤️", "😂", "😮", "😢", "🔥", "🚀"];

  return (
    <div className="h-[calc(100vh-10rem)] md:h-[calc(100vh-8rem)] flex flex-col glass rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl relative border border-white/5">
      {/* Scroll to Bottom Indicator would be nice, but skipping for brevity */}
      
      <div className="px-4 py-4 md:px-8 md:py-6 border-b border-white/5 bg-white/5 flex items-center justify-between z-10 shrink-0">
        <div>
          <h2 className="text-lg md:text-2xl font-bold flex items-center gap-2">
            Message Hub
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
          </h2>
        </div>
        <div className="flex -space-x-2">
          {/* Active members count logic here if needed */}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 scrollbar-hide bg-black/20 messages-container">
        {messages.map((msg, i) => {
          const isMe = msg.senderId === user.uid;
          const hasReactions = msg.reactions && Object.keys(msg.reactions).length > 0;
          
          return (
            <motion.div 
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              key={msg.id} 
              className={`flex items-end gap-2 md:gap-3 group px-1 ${isMe ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Profile Photo */}
              {!isMe && (
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl overflow-hidden shrink-0 border border-white/10 shadow-lg mb-1">
                  {msg.senderPhoto ? (
                    <img 
                      src={msg.senderPhoto} 
                      alt="" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                      style={{ imageRendering: 'high-quality' }}
                    />
                  ) : (
                    <div className="w-full h-full bg-brand-purple/20 flex items-center justify-center text-[10px] md:text-xs font-bold text-brand-purple italic">
                      {msg.senderName?.[0]}
                    </div>
                  )}
                </div>
              )}

              {/* Message Content */}
              <div className={`max-w-[85%] md:max-w-[60%] flex flex-col ${isMe ? "items-end" : "items-start"} relative`}>
                
                {/* Sender Name & Role */}
                {!isMe && (
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-[10px] font-black text-white/60 tracking-tight">{msg.senderName}</span>
                    {msg.senderRole === "admin" ? (
                      <span className="text-[7px] bg-accent-green text-black px-1.5 py-0.5 rounded-full font-black uppercase">Admin</span>
                    ) : msg.senderRole === "cr" ? (
                      <span className="text-[7px] bg-red-500 text-white px-1.5 py-0.5 rounded-full font-black uppercase">CR</span>
                    ) : null}
                  </div>
                )}

                {/* Reply Preview in Message */}
                {msg.replyTo && (
                  <div className={`mb-[-8px] pb-2 pt-1 px-3 w-full bg-white/5 rounded-t-2xl border-l-2 border-brand-blue/50 flex flex-col gap-0.5 opacity-60 text-[10px] ${isMe ? "items-end" : "items-start"}`}>
                    <span className="font-bold text-brand-blue">{msg.replyTo.senderName}</span>
                    <span className="truncate max-w-full italic">"{msg.replyTo.text}"</span>
                  </div>
                )}

                {/* Message Bubble */}
                  <div className={`relative group/bubble flex items-center gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                    <div 
                      onClick={(e) => handleMessageClick(msg, e)}
                      className={`rounded-2xl text-[13px] md:text-sm leading-relaxed shadow-xl backdrop-blur-md relative cursor-pointer active:scale-[0.98] transition-all overflow-hidden ${
                      isMe 
                        ? "bg-brand-blue/90 text-white rounded-br-none border border-white/10" 
                        : "bg-white/10 text-white rounded-bl-none border border-white/5"
                    }`}>
                      {/* Attachment Rendering */}
                      {msg.attachment && (
                        <div className="mb-2">
                          {msg.attachment.isVoice ? (
                            <div className="flex flex-col gap-2 p-3 bg-black/20 rounded-xl min-w-[200px]">
                              <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-brand-blue/20 text-brand-blue">
                                  <Mic size={16} />
                                </div>
                                <div className="flex-1">
                                  <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-blue/40 w-full animate-pulse" />
                                  </div>
                                </div>
                                <span className="text-[10px] font-mono opacity-50">
                                  {Math.floor(msg.attachment.duration / 60)}:{(msg.attachment.duration % 60).toString().padStart(2, '0')}
                                </span>
                              </div>
                              <audio controls className="w-full h-8 opacity-60">
                                <source src={msg.attachment.url} type="audio/webm" />
                              </audio>
                            </div>
                          ) : msg.attachment.type?.startsWith('image/') ? (
                            <div className="relative max-w-full overflow-hidden rounded-lg">
                              <img 
                                src={msg.attachment.url} 
                                alt={msg.attachment.name}
                                className="max-h-64 w-full object-cover rounded-lg hover:opacity-90 transition-opacity"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          ) : (
                            <div className="flex items-center gap-3 p-3 bg-black/20 rounded-xl border border-white/5 group-hover:bg-black/40 transition-colors">
                              <div className="p-2 rounded-lg bg-brand-blue/10 text-brand-blue">
                                <File size={20} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-bold truncate text-xs">{msg.attachment.name}</p>
                                <p className="text-[10px] opacity-40 uppercase font-black">{(msg.attachment.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                              <a 
                                href={msg.attachment.url} 
                                download={msg.attachment.name}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                              >
                                <Download size={16} />
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="px-4 py-3">
                        {msg.text}
                        <div className={`flex items-center gap-1 mt-1 justify-end opacity-40 text-[9px] font-mono ${isMe ? "text-white" : "text-white/60"}`}>
                          {msg.isEdited && <span>edited</span>}
                          {msg.createdAt?.toDate ? new Date(msg.createdAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                        </div>
                      </div>
                    </div>

                    {/* Options Menu */}
                    <AnimatePresence>
                      {optionsConfig?.id === msg.id && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.9, y: optionsConfig.direction === 'up' ? 10 : -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: optionsConfig.direction === 'up' ? 10 : -10 }}
                          className={`absolute glass rounded-[1.5rem] shadow-2xl overflow-hidden z-40 min-w-[130px] md:min-w-[140px] ${
                            optionsConfig.direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
                          } ${isMe ? "right-0" : "left-0"}`}
                        >
                          <div className="p-1.5 flex flex-col">
                            {deleteConfirm === msg.id ? (
                              <div className="p-2 space-y-2">
                                <p className="text-[10px] text-red-400 font-bold uppercase text-center">Confirm Delete?</p>
                                <div className="flex gap-1">
                                  <button 
                                    onClick={() => deleteMessage(msg.id)}
                                    className="flex-1 py-2 bg-red-500 text-white text-[10px] font-black rounded-lg hover:bg-red-600 transition-colors"
                                  >
                                    YES
                                  </button>
                                  <button 
                                    onClick={() => setDeleteConfirm(null)}
                                    className="flex-1 py-2 bg-white/10 text-white text-[10px] font-black rounded-lg hover:bg-white/20 transition-colors"
                                  >
                                    NO
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <button onClick={() => startReply(msg)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold hover:bg-white/10 rounded-xl transition-colors">
                                  <Reply size={14} className="text-brand-blue" />
                                  <span>Reply</span>
                                </button>
                                
                                <button onClick={() => { setShowReactions(msg.id); setOptionsConfig(null); }} className="flex items-center gap-3 px-3 py-2 text-xs font-bold hover:bg-white/10 rounded-xl transition-colors">
                                  <Smile size={14} className="text-accent-green" />
                                  <span>React</span>
                                </button>

                                {msg.attachment && (
                                  <a 
                                    href={msg.attachment.url} 
                                    download={msg.attachment.name}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-3 px-3 py-2 text-xs font-bold hover:bg-white/10 rounded-xl transition-colors border-t border-white/5 mt-1 pt-2"
                                  >
                                    <Download size={14} className="text-brand-blue" />
                                    <span>Download</span>
                                  </a>
                                )}

                                {isMe && (
                                  <button onClick={() => startEdit(msg)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold hover:bg-white/10 rounded-xl transition-colors">
                                    <Pencil size={14} className="text-brand-purple" />
                                    <span>Edit</span>
                                  </button>
                                )}

                                {(isMe || isAdmin) && (
                                  <button onClick={() => setDeleteConfirm(msg.id)} className="flex items-center gap-3 px-3 py-2 text-xs font-bold hover:bg-red-500/10 text-red-400 rounded-xl transition-colors">
                                    <Trash2 size={14} />
                                    <span>Delete</span>
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                {/* Reaction Display */}
                {hasReactions && (
                  <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? "justify-end" : "justify-start"}`}>
                    {Object.entries(msg.reactions).map(([emoji, usersArr]: [string, any]) => (
                      <button 
                        key={emoji}
                        onClick={() => handleReaction(msg.id, emoji)}
                        className={`px-1.5 py-0.5 rounded-full text-[10px] flex items-center gap-1 transition-all border ${
                          usersArr.includes(user.uid) 
                            ? "bg-brand-blue/20 border-brand-blue/40 text-white" 
                            : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                        }`}
                      >
                        <span>{emoji}</span>
                        <span className="font-bold">{usersArr.length}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Reaction Picker Popover */}
                <AnimatePresence>
                  {(showReactions === msg.id || showFullPicker === msg.id) && (
                    <motion.div 
                      initial={{ 
                        opacity: 0, 
                        scale: 0.9, 
                        y: optionsConfig?.direction === 'down' ? -10 : 10 
                      }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ 
                        opacity: 0, 
                        scale: 0.9, 
                        y: optionsConfig?.direction === 'down' ? -10 : 10 
                      }}
                      className={`absolute z-50 ${
                        optionsConfig?.direction === 'down' ? 'top-full mt-3' : 'bottom-full mb-3'
                      } ${isMe ? "right-0" : "left-0"} ${
                        showFullPicker === msg.id ? 'p-1 glass rounded-[2rem]' : 'p-1 glass rounded-full'
                      } shadow-2xl flex flex-col gap-2 min-w-max origin-center`}
                    >
                      {showFullPicker === msg.id ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="relative overflow-hidden rounded-[1.8rem]"
                        >
                          <EmojiPicker 
                            onEmojiClick={(data) => onEmojiClick(msg.id, data)}
                            theme={Theme.DARK}
                            width={300}
                            height={400}
                            lazyLoadEmojis={true}
                            skinTonesDisabled
                            searchDisabled={false}
                          />
                          <button 
                            onClick={() => setShowFullPicker(null)}
                            className="absolute top-3 right-3 p-2 bg-black/40 hover:bg-black/80 rounded-xl text-white/80 transition-colors z-10 backdrop-blur-md"
                          >
                            <X size={18} />
                          </button>
                        </motion.div>
                      ) : (
                        <div className="flex gap-0.5 items-center px-1">
                          {quickEmojis.map((e, idx) => (
                            <motion.button 
                              key={e} 
                              initial={{ opacity: 0, scale: 0, y: optionsConfig?.direction === 'down' ? -20 : 20 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              transition={{ delay: idx * 0.03, type: "spring", stiffness: 300, damping: 20 }}
                              onClick={() => handleReaction(msg.id, e)}
                              className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full text-2xl hover:scale-150 transition-all duration-200"
                            >
                              {e}
                            </motion.button>
                          ))}
                          <div className="w-[1px] h-6 bg-white/10 mx-1" />
                          <motion.button 
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: quickEmojis.length * 0.03 }}
                            onClick={() => { setShowFullPicker(msg.id); setShowReactions(null); }}
                            className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full text-white/60 hover:text-white"
                          >
                            <SmilePlus size={22} />
                          </motion.button>
                          <motion.button 
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: (quickEmojis.length + 1) * 0.03 }}
                            onClick={() => setShowReactions(null)}
                            className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full text-white/30 hover:text-white"
                          >
                            <X size={18} />
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 md:p-6 bg-white/5 border-t border-white/5 relative z-20 shrink-0">
        
        {/* State Indicators (Reply/Edit) */}
        <AnimatePresence>
          {(replyingTo || editingMessage) && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-3 md:mb-4 glass px-3 py-2 md:px-4 md:py-3 rounded-xl md:rounded-2xl flex items-center justify-between border border-white/10 border-l-4 border-l-brand-blue overflow-hidden"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-1.5 md:p-2 rounded-lg bg-brand-blue/10 text-brand-blue shrink-0">
                  {replyingTo ? <CornerUpLeft size={14} /> : <Pencil size={14} />}
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-brand-blue">
                    {replyingTo ? `Replying to ${replyingTo.senderName}` : "Editing Message"}
                  </p>
                  <p className="text-[10px] md:text-xs text-white/60 truncate italic max-w-full">
                    {replyingTo ? replyingTo.text : editingMessage.text}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => { setReplyingTo(null); setEditingMessage(null); if(editingMessage) setNewMessage(""); }}
                className="p-2 hover:bg-white/10 rounded-xl text-white/40 transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={sendMessage} className="relative group max-w-5xl mx-auto flex items-center gap-2">
          {/* Voice Message Trigger */}
          <div className="relative group/voice">
            <button 
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={uploadingFile}
              className={`p-3 md:p-4 border rounded-xl md:rounded-2xl transition-all flex items-center justify-center ${
                isRecording 
                  ? "bg-red-500/20 border-red-500/40 text-red-400 animate-pulse" 
                  : "bg-white/5 border-white/10 text-white/40 hover:text-brand-purple hover:bg-brand-purple/10 hover:border-brand-purple/30"
              }`}
            >
              {isRecording ? <Square size={20} className="md:w-6 md:h-6" /> : <Mic size={20} className="md:w-6 md:h-6" />}
              {isRecording && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
              )}
            </button>
            {/* Tooltip */}
            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/80 text-[10px] text-white rounded-lg opacity-0 group-hover/voice:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10 font-bold uppercase tracking-widest backdrop-blur-md">
              {isRecording ? `Recording... ${recordingDuration}s` : "Voice Message"}
            </div>
          </div>

          {/* File Upload Trigger */}
          <div className="relative group/attach">
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingFile}
              className="p-3 md:p-4 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl text-white/40 hover:text-brand-blue hover:bg-brand-blue/10 hover:border-brand-blue/30 transition-all disabled:opacity-50"
            >
              {uploadingFile ? (
                <div className="w-5 h-5 md:w-6 md:h-6 border-2 border-brand-blue border-t-transparent rounded-full animate-spin" />
              ) : (
                <Paperclip size={20} className="md:w-6 md:h-6" />
              )}
            </button>
            <input 
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
            />
            {/* Tooltip */}
            <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/80 text-[10px] text-white rounded-lg opacity-0 group-hover/attach:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-white/10 font-bold uppercase tracking-widest backdrop-blur-md">
              Attach File (100MB)
            </div>
          </div>

          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder={editingMessage ? "Apply changes..." : replyingTo ? "Type reply..." : "Write message..."}
              className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl pl-10 md:pl-12 pr-4 py-3 md:py-4 outline-none focus:border-brand-blue focus:bg-white/10 transition-all text-sm md:text-base shadow-xl"
              value={newMessage}
              onChange={e => setNewMessage(e.target.value)}
              disabled={uploadingFile}
            />
            <div className="absolute left-3 md:left-4 top-1/2 -translate-y-1/2 text-white/20">
              <MessageSquare size={16} className="md:w-5 md:h-5" />
            </div>
            
            {/* Upload Progress Bar */}
            {uploadingFile && (
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                className="absolute bottom-0 left-0 h-1 bg-brand-blue rounded-full shadow-[0_0_10px_rgba(0,210,255,0.5)] z-30"
              />
            )}
          </div>
          <button 
            type="submit"
            disabled={!newMessage.trim() || uploadingFile}
            className="p-3 md:px-8 md:py-4 bg-brand-blue text-black rounded-xl md:rounded-2xl shadow-lg hover:shadow-brand-blue/40 disabled:opacity-50 disabled:grayscale transition-all flex items-center justify-center font-bold shrink-0"
          >
            {editingMessage ? <Check size={20} /> : <Send size={20} />}
          </button>
        </form>
      </div>
    </div>
  );
}

function PlaceholderView({ title, description }: any) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-8 bg-white/5 rounded-3xl border border-white/5 border-dashed">
      <div className="w-20 h-20 rounded-3xl bg-brand-purple/10 flex items-center justify-center text-brand-purple mb-6">
        <ExternalLink size={32} />
      </div>
      <h2 className="text-3xl font-bold mb-2">{title}</h2>
      <p className="text-white/40 max-w-md">{description}</p>
    </div>
  );
}

// --- Auth Guard ---
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!profile) return <ProfileSetupView />;
  return <Layout>{children}</Layout>;
}

// --- App Entry ---
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginView />} />
          <Route path="/" element={<ProtectedRoute><DashboardView /></ProtectedRoute>} />
          <Route path="/notices" element={<ProtectedRoute><NoticeBoardView /></ProtectedRoute>} />
          <Route path="/schedule" element={<ProtectedRoute><ScheduleView /></ProtectedRoute>} />
          <Route path="/academic" element={<ProtectedRoute><AcademicView /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><MessageHubView /></ProtectedRoute>} />
          <Route path="/fest" element={<ProtectedRoute><FestBoardView /></ProtectedRoute>} />
          <Route path="/ai" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
          <Route path="/members" element={<ProtectedRoute><MembersView /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfileEditView /></ProtectedRoute>} />
          <Route path="/results" element={<ProtectedRoute><PlaceholderView title="Batch Results" description="Academic performance metrics. Secured access will be provided after result publication." /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function ProfileEditView() {
  const { user, profile, updateProfile } = useAuth();
  const [name, setName] = useState(profile?.name || user?.displayName || "");
  const [studentId, setStudentId] = useState(profile?.studentId || "");
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || user?.photoURL || "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20000000) { // 20MB
      alert("Image is too large. Please choose an image smaller than 20MB.");
      return;
    }

    setUploading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoURL(reader.result as string);
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const presets = [
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.uid || '1'}`,
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Anya",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Jack",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Luna",
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await updateProfile({ 
      name, 
      studentId, 
      photoURL,
      role: profile?.role || (user?.email === "shahriar.sls.imsl@gmail.com" ? "admin" : "student")
    });
    setSaving(false);
    alert("Profile updated successfully!");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-black tracking-tight pt-4">Identity Center</h2>
        <p className="text-white/40">Customize your presence in the CSE Batch 25 Hub</p>
      </div>

      <div className="glass rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/10 blur-[100px] -z-10" />
        
        <form onSubmit={handleSubmit} className="space-y-8 relative">
          <div className="flex flex-col items-center gap-6">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              onClick={() => fileInputRef.current?.click()}
              className="w-40 h-40 rounded-3xl overflow-hidden border-4 border-white/10 shadow-2xl bg-white/5 group relative cursor-pointer"
            >
              {(photoURL || user?.photoURL) ? (
                <>
                  <img 
                    src={photoURL || user?.photoURL} 
                    alt="" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer" 
                    style={{ imageRendering: 'high-quality' }}
                  />
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Upload size={24} className="text-white mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-center px-2">Change Photo</span>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white/20 group-hover:bg-white/5 transition-colors">
                  <Upload size={48} />
                  <span className="text-[10px] font-black uppercase tracking-widest mt-2">Upload Photo</span>
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </motion.div>
            
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            
            <div className="space-y-4 w-full">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 text-center block">Quick Avatars</label>
              <div className="flex justify-center gap-3">
                {presets.map((p, i) => (
                  <button 
                    key={i}
                    type="button"
                    onClick={() => setPhotoURL(p)}
                    className={`w-10 h-10 rounded-xl overflow-hidden border-2 transition-all ${photoURL === p ? 'border-brand-blue scale-110 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'border-transparent opacity-50 hover:opacity-100 hover:scale-105'}`}
                  >
                    <img src={p} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <input 
                type="text"
                placeholder="Or paste custom image URL"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-3 text-sm outline-none focus:border-brand-blue transition-all"
                value={photoURL}
                onChange={e => setPhotoURL(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Full Name</label>
              <input 
                type="text" 
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-brand-blue transition-all"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Student ID</label>
              <input 
                type="text" 
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-brand-blue transition-all"
                value={studentId}
                onChange={e => setStudentId(e.target.value)}
              />
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit"
              disabled={saving}
              className="w-full bg-brand-blue text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-brand-blue/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {saving ? "Syncing Identity..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
