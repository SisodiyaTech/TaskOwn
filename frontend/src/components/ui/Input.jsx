import React from "react";

export const Input = React.forwardRef(({
  label,
  type = "text",
  error,
  className = "",
  placeholder,
  ...props
}, ref) => {
  return (
    <div className={`flex flex-col space-y-1.5 w-full ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <input
        type={type}
        ref={ref}
        placeholder={placeholder}
        className={`w-full px-3.5 py-2.5 rounded-lg border bg-white dark:bg-[#16171d] text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 transition-colors duration-200
          ${error 
            ? "border-red-500 focus:ring-red-500/20 focus:border-red-500" 
            : "border-gray-300 dark:border-gray-800 focus:ring-purple-500/20 focus:border-purple-500"
          }`}
        {...props}
      />
      {error && (
        <span className="text-xs text-red-500 font-medium">
          {error.message || error}
        </span>
      )}
    </div>
  );
});

Input.displayName = "Input";
export default Input;
