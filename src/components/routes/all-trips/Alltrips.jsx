import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";

function Alltrips() {
  const [allTrips, setAllTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user, isAuthenticated } = useContext(LogInContext);

  useEffect(() => {
    const getUserTrips = async () => {
      // ================================================
      // USER NOT LOGGED IN
      // ================================================

      if (!isAuthenticated || !user?.id) {
        setAllTrips([]);
        setLoading(false);
        return;
      }

      try {
        // ==============================================
        // GET ONLY THIS USER'S TRIPS
        // ==============================================

        const response = await axios.get(
          `https://travelkaro-backend.onrender.com/api/trips/user/${user.id}`,
        );

        if (response.data.success) {
          setAllTrips(response.data.trips || []);
        }
      } catch (error) {
        console.error("Error fetching user's trips:", error);

        setAllTrips([]);
      } finally {
        setLoading(false);
      }
    };

    getUserTrips();
  }, [user, isAuthenticated]);

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div className="mb-10 px-2">
        <div className="text-center my-8 md:my-12">
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest">
            Your Travel History
          </p>

          <h1 className="text-3xl md:text-5xl font-bold mt-2">My Trips</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="w-full h-80 rounded-2xl bg-gray-200 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  // ====================================================
  // NOT LOGGED IN
  // ====================================================

  if (!isAuthenticated || !user?.id) {
    return (
      <div className="mb-10 px-2">
        <div className="text-center my-8 md:my-12">
          <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest">
            TravelKaro
          </p>

          <h1 className="text-3xl md:text-5xl font-bold mt-2">My Trips</h1>

          <p className="text-gray-500 mt-3">
            Please sign in to view your saved trips.
          </p>

          <Link
            to="/login"
            className="inline-flex mt-6 bg-black text-white px-6 py-3 rounded-xl font-semibold"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  // ====================================================
  // MAIN PAGE
  // ====================================================

  return (
    <div className="mb-10 px-2">
      {/* =================================================
          PAGE TITLE
      ================================================= */}

      <div className="text-center my-8 md:my-12">
        <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest">
          Your Travel History
        </p>

        <h1 className="text-3xl md:text-5xl font-bold mt-2">My Trips</h1>

        <p className="text-gray-500 mt-3">
          All your TravelKaro itineraries in one place.
        </p>
      </div>

      {/* =================================================
          NO TRIPS
      ================================================= */}

      {allTrips.length === 0 ? (
        <div className="text-center border rounded-2xl p-10">
          <div className="text-5xl mb-4">✈️</div>

          <h2 className="text-2xl font-bold">No trips yet</h2>

          <p className="text-gray-500 mt-2 mb-6">
            Create your first personalized trip.
          </p>

          <Link
            to="/plan-a-trip"
            className="inline-flex bg-black text-white px-6 py-3 rounded-xl font-semibold"
          >
            Plan a Trip
          </Link>
        </div>
      ) : (
        /* =================================================
           TRIP CARDS
        ================================================= */

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {allTrips.map((trip) => (
            <Link key={trip.id} to={`/my-trips/${trip.id}`} className="group">
              <div className="border rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                {/* =======================================
                    CARD HEADER
                ======================================= */}

                <div className="relative h-40 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">🌍</span>
                  </div>

                  <div className="absolute bottom-4 left-5 text-white">
                    <p className="text-xs uppercase tracking-widest opacity-80">
                      TravelKaro Trip
                    </p>

                    <h2 className="text-2xl font-bold capitalize">
                      {trip.destination}
                    </h2>
                  </div>
                </div>

                {/* =======================================
                    CARD CONTENT
                ======================================= */}

                <div className="p-5">
                  <div className="grid grid-cols-3 gap-3">
                    {/* DAYS */}

                    <div className="rounded-xl bg-gray-50 p-3 text-center">
                      <p className="text-lg">📅</p>

                      <p className="text-sm font-semibold mt-1">{trip.days}</p>

                      <p className="text-xs text-gray-400">
                        {trip.days === 1 ? "Day" : "Days"}
                      </p>
                    </div>

                    {/* TRAVELERS */}

                    <div className="rounded-xl bg-gray-50 p-3 text-center">
                      <p className="text-lg">👥</p>

                      <p className="text-sm font-semibold mt-1">
                        {trip.travelers}
                      </p>

                      <p className="text-xs text-gray-400">Travelers</p>
                    </div>

                    {/* BUDGET */}

                    <div className="rounded-xl bg-gray-50 p-3 text-center">
                      <p className="text-lg">💰</p>

                      <p className="text-sm font-semibold mt-1">
                        {trip.budget}
                      </p>

                      <p className="text-xs text-gray-400">Budget</p>
                    </div>
                  </div>

                  {/* =====================================
                      DATE
                  ===================================== */}

                  <div className="flex justify-between items-center mt-5 pt-4 border-t">
                    <p className="text-xs text-gray-400">
                      {new Date(trip.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>

                    <span className="text-sm font-semibold text-blue-600 group-hover:translate-x-1 transition-transform">
                      View Trip →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default Alltrips;
