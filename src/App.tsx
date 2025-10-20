import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { AuthProvider } from "./hooks/useAuth";

export default function App() {
  return (
    
    <AuthProvider>
      <div className="min-h-dvh bg-neutral-950 text-neutral-100 flex flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-5xl px-4 py-6 flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}
