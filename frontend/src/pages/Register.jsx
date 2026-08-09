import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { User, Mail, Lock, ArrowRight, Loader } from "lucide-react";

const Register = () => {
  const { registerUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!username || !email || !password || !confirmPassword) {
      error("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      error("Password must be at least 6 characters long");
      return;
    }

    setIsSubmitting(true);
    const result = await registerUser(username, email, password);
    setIsSubmitting(false);

    if (result.success) {
      success("Account created successfully!");
      navigate("/today");
    } else {
      error(result.message || "Failed to register user");
    }
  };

  return (
    <div className="glass p-8 rounded-2xl border border-slate-800 shadow-2xl">
      <h2 className="font-outfit text-2xl font-bold text-center text-white mb-2">
        Create Account
      </h2>
      <p className="font-sans text-sm text-center text-slate-400 mb-6">
        Sign up to start scheduling and generating daily tasks.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
        {/* Username Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Username
          </label>
          <div className="relative">
            <User className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700 focus:border-violet-500/80 rounded-xl py-2.5 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all text-sm"
              placeholder="johndoe"
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Email Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700 focus:border-violet-500/80 rounded-xl py-2.5 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all text-sm"
              placeholder="name@example.com"
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700 focus:border-violet-500/80 rounded-xl py-2.5 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all text-sm"
              placeholder="•••••••• (Min 6 chars)"
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Confirm Password Field */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-950/60 border border-slate-800 hover:border-slate-700 focus:border-violet-500/80 rounded-xl py-2.5 pl-11 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-violet-500/30 transition-all text-sm"
              placeholder="••••••••"
              required
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          className="w-full mt-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-sm py-3 px-4 rounded-xl transition-all shadow-md shadow-violet-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Register
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center border-t border-slate-800/80 pt-4">
        <p className="font-sans text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
          >
            Log in instead
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
