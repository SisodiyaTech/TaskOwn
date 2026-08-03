import React from "react";
import { AuthProvider } from "./context/AuthContext";
import AppRoutes from "./routes/AppRoutes";
import { Toaster } from "react-hot-toast";

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: "#16171d",
            color: "#f3f4f6",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "12px",
            fontFamily: "Outfit, sans-serif",
          },
          success: {
            iconTheme: {
              primary: "#a855f7",
              secondary: "#ffffff",
            },
          },
        }}
      />
    </AuthProvider>
  );
}

export default App;
