import React from "react";
import { Link } from "react-router-dom";
import { FileQuestion, Home } from "lucide-react";
import Button from "../../components/ui/Button";

export const NotFound = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-4 text-center">
      <div className="h-16 w-16 rounded-2xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-500 mb-6 animate-bounce">
        <FileQuestion size={32} />
      </div>

      <h1 className="text-4xl font-extrabold tracking-tight text-gray-950 dark:text-white m-0">
        404
      </h1>
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mt-2 m-0">
        Page Not Found
      </h2>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
        The page you are looking for does not exist or has been moved. Let's get you back on track!
      </p>

      <Link to="/dashboard" className="mt-6">
        <Button className="flex items-center space-x-2 rounded-xl">
          <Home size={18} />
          <span>Back to Dashboard</span>
        </Button>
      </Link>
    </div>
  );
};
export default NotFound;
