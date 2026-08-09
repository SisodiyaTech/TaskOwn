import React from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { User, Mail, ShieldAlert, Key, LogOut, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { user, logoutUser } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();
      success("Logged out successfully");
      navigate("/login");
    } catch (err) {
      error("Error logging out");
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="border-b border-slate-800/60 pb-5">
        <div className="flex items-center gap-2 text-violet-400 font-medium text-sm font-mono uppercase tracking-wider mb-1">
          <User className="h-4 w-4" />
          <span>User Configuration</span>
        </div>
        <h1 className="font-outfit text-3xl font-extrabold text-white leading-none m-0">
          My Account
        </h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card Banner */}
        <div className="glass rounded-2xl border border-slate-800/80 p-6 flex flex-col items-center justify-between text-center space-y-6 relative overflow-hidden group">
          <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-violet-600 to-pink-500"></div>
          
          <div className="space-y-4 pt-4">
            {/* Large avatar */}
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 flex items-center justify-center font-outfit font-extrabold text-3xl text-white uppercase shadow-lg shadow-violet-500/20 mx-auto">
              {user?.username?.substring(0, 2) || "U"}
            </div>
            
            <div>
              <h2 className="font-outfit text-xl font-bold text-white m-0">
                {user?.username}
              </h2>
              <span className="text-[10px] text-slate-500 uppercase font-mono tracking-wider">
                Member Account
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/10 hover:border-rose-500/20 text-rose-400 hover:bg-rose-500/5 transition-all font-medium text-sm cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Logout Account
          </button>
        </div>

        {/* Detailed User Information */}
        <div className="glass md:col-span-2 rounded-2xl border border-slate-800/80 p-6 space-y-6">
          <div>
            <h3 className="font-outfit text-lg font-bold text-white mb-1">
              Account Attributes
            </h3>
            <p className="text-slate-400 text-xs">
              Below are your user credentials and system authorization privileges.
            </p>
          </div>

          <div className="space-y-4 font-sans text-sm">
            {/* Username */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-violet-400">
                  <User className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
                    Profile Name
                  </h4>
                  <p className="font-medium text-slate-200 mt-0.5">{user?.username}</p>
                </div>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-pink-400">
                  <Mail className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
                    Registered Email
                  </h4>
                  <p className="font-medium text-slate-200 mt-0.5">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* Admin status privileges */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-amber-400">
                  <ShieldAlert className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
                    Access Permissions
                  </h4>
                  <p className="font-medium text-slate-200 mt-0.5">
                    {user?.isAdmin ? "Administrator (Full access)" : "Standard User (Default)"}
                  </p>
                </div>
              </div>
              <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 font-mono font-bold tracking-wider px-2 py-0.5 rounded-full uppercase shrink-0">
                ACTIVE
              </span>
            </div>

            {/* Verification Credentials */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400">
                  <Key className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold font-mono">
                    Session Security
                  </h4>
                  <p className="font-medium text-slate-200 mt-0.5">Stateless JWT Session Token</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono font-bold bg-emerald-950/10 border border-emerald-900/30 px-2.5 py-0.5 rounded-full shrink-0">
                <CheckCircle2 className="h-3 w-3" />
                VERIFIED
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
