import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Mail, Lock, ArrowRight, Loader } from "lucide-react";

const Login = () => {
  const { loginUser } = useAuth();
  const { success, error, warning } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if redirected due to expired token
  React.useEffect(() => {
    if (searchParams.get("expired") === "true") {
      warning("Your session has expired. Please log in again.");
    }
  }, [searchParams, warning]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      error("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    const result = await loginUser(email, password);
    setIsSubmitting(false);

    if (result.success) {
      success("Logged in successfully");
      navigate("/today");
    } else {
      error(result.message || "Failed to log in");
    }
  };

  return (
    <div className="glass p-8 rounded-2xl border border-slate-800 shadow-2xl">
      <h2 className="font-outfit text-2xl font-bold text-center text-white mb-2">
        Welcome Back
      </h2>
      <p className="font-sans text-sm text-center text-slate-400 mb-6">
        Log in to your account to manage your daily tasks.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4 font-sans">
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
              Logging in...
            </>
          ) : (
            <>
              Log In
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center border-t border-slate-800/80 pt-4">
        <p className="font-sans text-sm text-slate-400">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-violet-400 hover:text-violet-300 font-medium transition-colors"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
