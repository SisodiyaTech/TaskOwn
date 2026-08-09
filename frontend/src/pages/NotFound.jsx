import React from "react";
import { Link } from "react-router-dom";
import { Compass, Home } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4">
      <div className="h-20 w-20 rounded-3xl bg-slate-900 border border-slate-800 text-violet-400 flex items-center justify-center mb-6 shadow-lg shadow-violet-500/5">
        <Compass className="h-10 w-10 animate-bounce" />
      </div>

      <h1 className="font-outfit text-7xl font-extrabold text-white leading-none mb-2">
        404
      </h1>
      
      <h2 className="font-outfit text-2xl font-bold text-slate-200 mb-3">
        Lost in Orbit
      </h2>
      
      <p className="font-sans text-slate-400 text-sm max-w-md mb-8 leading-relaxed">
        The route you are trying to access does not exist on this coordinate. Make sure you entered the correct path.
      </p>

      <Link
        to="/today"
        className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-sm py-3 px-6 rounded-xl transition-all shadow-md shadow-violet-500/10 cursor-pointer"
      >
        <Home className="h-4.5 w-4.5" />
        Return to Focus
      </Link>
    </div>
  );
};

export default NotFound;
