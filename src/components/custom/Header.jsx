import React, { useContext, useState } from "react";
import { Button } from "../ui/button.jsx";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";
import { LogOutIcon, LogInIcon, UserPlus, X } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "../constants/ThemeToggle.jsx";
import toast from "react-hot-toast";

function Header({ headerRef }) {
  const { user, isAuthenticated, logout, login, signUp } =
    useContext(LogInContext);

  const [showAuth, setShowAuth] = useState(false);
  const [mode, setMode] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  // =====================================================
  // OPEN LOGIN
  // =====================================================

  const openLogin = () => {
    setMode("login");
    setShowAuth(true);
    setName("");
    setEmail("");
    setPassword("");
  };

  // =====================================================
  // OPEN SIGNUP
  // =====================================================

  const openSignup = () => {
    setMode("signup");
    setShowAuth(true);
    setName("");
    setEmail("");
    setPassword("");
  };

  // =====================================================
  // SUBMIT
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.error("Please enter your email and password.");
      return;
    }

    if (mode === "signup" && !name.trim()) {
      toast.error("Please enter your name.");
      return;
    }

    setLoading(true);

    try {
      let result;

      if (mode === "signup") {
        result = await signUp(name.trim(), email.trim(), password);
      } else {
        result = await login(email.trim(), password);
      }

      if (result?.success) {
        toast.success(
          mode === "signup"
            ? "Account created successfully!"
            : "Signed in successfully!",
        );

        setShowAuth(false);
        setName("");
        setEmail("");
        setPassword("");
      } else {
        toast.error(
          result?.message ||
            (mode === "signup" ? "Sign up failed." : "Login failed."),
        );
      }
    } catch (error) {
      console.error("Authentication error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully.");
  };

  return (
    <>
      {/* =================================================
          HEADER
      ================================================= */}

      <div
        ref={headerRef}
        className="w-full flex items-center justify-between shadow-sm p-3 md:px-40 border-b"
      >
        {/* LOGO */}

        <Link to="/">
          <div className="logo flex gap-2 items-center">
            <div className="img inline-block h-5 w-5 md:h-10 md:w-10">
              <img src="/logo.png" alt="TravelKaro" />
            </div>

            <h1 className="text-lg md:text-3xl font-bold bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-transparent">
              TravelKaro
            </h1>
          </div>
        </Link>

        {/* RIGHT SIDE */}

        <div className="flex items-center gap-3 md:gap-5">
          <ThemeToggle />

          {isAuthenticated ? (
            <div className="flex items-center gap-2 md:gap-4">
              <span className="hidden sm:block text-sm md:text-lg bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
                Hi {user?.name || user?.given_name || "Traveler"}
              </span>

              <Button variant="destructive" onClick={handleLogout}>
                <span className="hidden sm:inline">Log Out</span>

                <LogOutIcon className="h-4" />
              </Button>
            </div>
          ) : (
            <Button onClick={openLogin}>
              Sign In
              <LogInIcon className="h-4 ml-1" />
            </Button>
          )}
        </div>
      </div>

      {/* =================================================
          AUTH MODAL
      ================================================= */}

      {showAuth && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="relative w-full max-w-md rounded-2xl bg-background border shadow-2xl p-6">
            {/* CLOSE */}

            <button
              type="button"
              onClick={() => setShowAuth(false)}
              className="absolute right-4 top-4 rounded-full p-2 hover:bg-muted transition"
            >
              <X className="h-5 w-5" />
            </button>

            {/* TITLE */}

            <div className="text-center mb-6">
              <div className="flex justify-center mb-3">
                {mode === "login" ? (
                  <LogInIcon className="h-10 w-10 text-blue-600" />
                ) : (
                  <UserPlus className="h-10 w-10 text-blue-600" />
                )}
              </div>

              <h2 className="text-2xl font-bold">
                {mode === "login" ? "Welcome Back!" : "Create Your Account"}
              </h2>

              <p className="text-sm text-muted-foreground mt-1">
                {mode === "login"
                  ? "Sign in to access your saved trips."
                  : "Create an account to save your TravelKaro trips."}
              </p>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* NAME */}

              {mode === "signup" && (
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Name
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* EMAIL */}

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Email
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-lg border px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* PASSWORD */}

              <div>
                <label className="block text-sm font-semibold mb-2">
                  Password
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border px-4 py-3 bg-background outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* SUBMIT */}

              <Button
                type="submit"
                disabled={loading}
                className="w-full py-6 text-base"
              >
                {loading
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In"
                    : "Create Account"}
              </Button>
            </form>

            {/* SWITCH MODE */}

            <div className="text-center mt-5 text-sm">
              {mode === "login" ? (
                <>
                  <span className="text-muted-foreground">
                    Don't have an account?{" "}
                  </span>

                  <button
                    type="button"
                    onClick={openSignup}
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  <span className="text-muted-foreground">
                    Already have an account?{" "}
                  </span>

                  <button
                    type="button"
                    onClick={openLogin}
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Header;
