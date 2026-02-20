import React, { useContext } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Header from "./components/custom/Header.jsx";
import Hero from "./components/custom/Hero.jsx";
import CreateTrip from "./components/routes/plan-a-trip/CreateTrip.jsx";
import Mytrips from "./components/routes/my-trips/[tripId]/Mytrips.jsx";
import Footer from "./components/custom/Footer.jsx";
import Alltrips from "./components/routes/all-trips/Alltrips.jsx";
import Chatbot from "./components/custom/Chatbot.jsx";
import { LogInContext } from "./Context/LogInContext/Login.jsx";
import toast from "react-hot-toast";
import ProgressBar from "./components/constants/ProgressBar.jsx";
import { useRefContext } from "./Context/RefContext/RefContext.jsx";

function App() {
  const { user, signUp, isAuthenticated } = useContext(LogInContext);

  return (
    <>
      <ProgressBar />
      <div className="app tracking-tighter min-w-[320px]">
        <Header />
        <div className="container max-w-[1024px] w-full min-w-[320px] h-auto">
          <Routes>
            <Route path="/" element={<Hero signUp={signUp} />} />
            <Route path="/plan-a-trip" element={<CreateTrip />} />
            <Route path="/my-trips" element={isAuthenticated ? <Mytrips /> : <Hero signUp={signUp} />} />
            <Route path="/my-trips/:tripId" element={isAuthenticated ? <Mytrips /> : <Hero signUp={signUp} />} />
            <Route path="/all-trips" element={<Alltrips />} />
          </Routes>
        </div>
        <Footer />

        {/* Chatbot Button Floating on All Pages */}
        <Chatbot />
      </div>
    </>
  );
}

export default App;
