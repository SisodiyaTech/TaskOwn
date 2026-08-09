import React from "react";
import { Outlet } from "react-router-dom";
import { Target } from "lucide-react";

const AuthLayout = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-[#0b0f19]">
      <div className="flex flex-col items-center gap-2 mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-pink-500 shadow-lg shadow-violet-500/20">
          <Target className="h-6 w-6 text-white" />
        </div>
        <h1 className="font-outfit text-3xl font-bold tracking-tight text-white m-0">
          TaskOwn
        </h1>
        <p className="font-sans text-sm text-slate-400">
          Own your day, one task at a time.
        </p>
      </div>
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
