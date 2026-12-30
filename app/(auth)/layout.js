import React from "react";

const AuthLayout = ({ children }) => {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 pt-24 pb-10">
      {children}
    </div>
  );
};

export default AuthLayout;