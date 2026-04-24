import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { auth } from "@/lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider 
} from "firebase/auth";
import { motion, AnimatePresence } from "motion/react";

interface LoginProps {
  onDemoLogin: () => void;
}

export default function Login({ onDemoLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (isSignUp) {
        console.log("Login: Attempting sign up for", email);
        await createUserWithEmailAndPassword(auth, email, password);
        console.log("Login: Sign up successful");
        setSuccessMessage("Sign up successful! You are now logged in.");
      } else {
        console.log("Login: Attempting sign in for", email);
        await signInWithEmailAndPassword(auth, email, password);
        console.log("Login: Sign in successful");
      }
    } catch (err: any) {
      console.error("Login: Auth error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    console.log("Login: Demo login button clicked");
    onDemoLogin();
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      console.log("Login: Google sign in successful");
    } catch (err: any) {
      console.error("Login: Google Auth error:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-screen flex-col bg-netflix-black md:items-center md:justify-center md:bg-transparent">
      {/* Background Image */}
      <motion.img
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.4 }}
        transition={{ duration: 1.5 }}
        src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=1920"
        alt="Background"
        className="fixed inset-0 hidden h-full w-full object-cover brightness-50 md:inline"
        referrerPolicy="no-referrer"
      />

      {/* Logo */}
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="absolute left-4 top-4 z-20 text-[32px] font-[800] tracking-[-1px] text-netflix-red md:left-12 md:top-8 md:text-[40px]"
      >
        ZoroFlix
      </motion.div>

      {/* Form Container */}
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="z-10 mx-auto my-24 w-full max-w-[calc(100%-2rem)] rounded-lg bg-black/80 p-8 md:my-0 md:max-w-md md:p-14 border border-netflix-red/20 shadow-[0_0_50px_rgba(0,255,65,0.1)]"
      >
        <form onSubmit={handleAuth} className="flex flex-col gap-6">
          <motion.h1 
            layout
            className="text-3xl font-bold text-white"
          >
            {isSignUp ? "Sign Up" : "Sign In"}
          </motion.h1>
          
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="rounded bg-orange-600 p-3 text-sm text-white overflow-hidden"
              >
                {error}
              </motion.div>
            )}
            {successMessage && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="rounded bg-green-600 p-3 text-sm text-white overflow-hidden"
              >
                {successMessage}
              </motion.div>
            )}
          </AnimatePresence>


          <div className="flex flex-col gap-4">
            <Input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 border-none bg-zinc-800/80 text-white placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-netflix-red"
              required
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 border-none bg-zinc-800/80 text-white placeholder:text-zinc-500 focus-visible:ring-1 focus-visible:ring-netflix-red"
              required
            />
          </div>

          <div className="flex flex-col gap-3">
            <Button
              type="submit"
              disabled={loading}
              className="h-12 bg-netflix-red text-lg font-bold text-black hover:bg-netflix-red/80 transition-all duration-300 disabled:opacity-50"
            >
              {loading ? "Loading..." : isSignUp ? "Sign Up" : "Sign In"}
            </Button>

            <div className="relative my-2 flex items-center py-2">
              <div className="flex-grow border-t border-zinc-700"></div>
              <span className="mx-4 flex-shrink text-xs text-zinc-500 uppercase">Or</span>
              <div className="flex-grow border-t border-zinc-700"></div>
            </div>

            <Button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              variant="outline"
              className="h-12 border-zinc-700 bg-white text-lg font-bold text-black hover:bg-zinc-200 transition-all duration-300 disabled:opacity-50"
            >
              <img 
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" 
                alt="Google" 
                className="mr-2 h-5 w-5" 
              />
              Sign in with Google
            </Button>
            
            <Button
              type="button"
              onClick={handleDemoLogin}
              variant="outline"
              className="h-12 border-zinc-700 bg-transparent text-lg font-bold text-white hover:bg-white/10 transition-all duration-300"
            >
              Demo Login (No Account)
            </Button>
          </div>

          <div className="flex items-center justify-between text-sm text-zinc-400">
            <div className="flex items-center gap-2">
              <input type="checkbox" className="h-4 w-4 accent-netflix-red" />
              <span>Remember me</span>
            </div>
            <a href="#" className="hover:underline">Need help?</a>
          </div>

          <div className="mt-4 text-zinc-500">
            {isSignUp ? "Already have an account?" : "New to ZoroFlix?"}{" "}
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-white hover:underline font-semibold"
            >
              {isSignUp ? "Sign in now." : "Sign up now."}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
