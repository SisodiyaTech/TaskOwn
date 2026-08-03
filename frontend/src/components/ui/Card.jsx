import React from "react";

export const Card = ({ children, className = "", ...props }) => {
  return (
    <div
      className={`glass rounded-xl p-5 shadow-sm scale-hover transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = "" }) => {
  return <div className={`flex flex-col space-y-1.5 mb-4 ${className}`}>{children}</div>;
};

export const CardTitle = ({ children, className = "" }) => {
  return <h3 className={`text-lg font-semibold leading-none tracking-tight text-gray-900 dark:text-gray-100 ${className}`}>{children}</h3>;
};

export const CardContent = ({ children, className = "" }) => {
  return <div className={`${className}`}>{children}</div>;
};
export default Card;
