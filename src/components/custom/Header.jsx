import React, { useContext } from "react";
import { Button } from "../ui/button.jsx";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";
import { LogOutIcon, LogInIcon, User } from "lucide-react";
import { Link } from "react-router-dom";
import ThemeToggle from "../constants/ThemeToggle.jsx";

function Header({ headerRef }) {
  const { user, isAuthenticated, logout, login } = useContext(LogInContext);

  const LogOut = () => logout();
  const LogIn = () => {
    const mockUser = { given_name: "User"}; // Mock user data
    login(mockUser);
  };

  return (
    <div
      ref={headerRef}
      className="w-full flex items-center justify-between shadow-sm p-3 md:px-40 border-b"
    >
      <Link to={"/"}>
        <div className="logo flex gap-2 items-center justify-between">
          <div className="img inline-block h-5 w-5 md:h-10 md:w-10">
            <img src="/logo.png" alt="" />
          </div>
          <h1 className="text-lg md:text-3xl font-bold bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-transparent">
            TravelKaro
          </h1>
        </div>
      </Link>

      <div className="flex items-center gap-5">
        <ThemeToggle />

        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            <span className="text-lg md:text-xl bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent capitalize">
              Hi {user.given_name}
            </span>
            <Button variant="destructive" onClick={LogOut}>
              Log Out <LogOutIcon className="h-4" />
            </Button>
          </div>
        ) : (
          <Button onClick={LogIn}>
            Sign In <LogInIcon className="h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

export default Header;
