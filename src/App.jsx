import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Header from "./components/custom/Header.jsx";
import Hero from "./components/custom/Hero.jsx";
import CreateTrip from "./components/routes/plan-a-trip/CreateTrip.jsx";
import Mytrips from "./components/routes/my-trips/[tripId]/Mytrips.jsx";
import Footer from "./components/custom/Footer.jsx";
import Alltrips from "./components/routes/all-trips/Alltrips.jsx";
import ProgressBar from "./components/constants/ProgressBar.jsx";

function App() {
  return (
    <>
      <ProgressBar />

      <div className="app tracking-tighter min-w-[320px]">
        <Header />

        <div className="container max-w-[1024px] w-full min-w-[320px] h-auto">
          <Routes>
            {/* HOME */}
            <Route path="/" element={<Hero />} />

            {/* CREATE TRIP */}
            <Route path="/plan-a-trip" element={<CreateTrip />} />

            {/* ALL / USER TRIPS */}
            <Route path="/all-trips" element={<Alltrips />} />

            {/* INDIVIDUAL TRIP */}
            <Route path="/my-trips/:tripId" element={<Mytrips />} />

            {/* FALLBACK */}
            <Route path="*" element={<Hero />} />
          </Routes>
        </div>

        <Footer />
      </div>
    </>
  );
}

export default App;
