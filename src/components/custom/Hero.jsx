import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";
import Marquee from "../ui/marquee";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";

function Hero({ heroRef }) {
  const { user, isAuthenticated } = useContext(LogInContext);

  const [previousTrips, setPreviousTrips] = useState([]);
  const [loadingTrips, setLoadingTrips] = useState(false);

  // =====================================================
  // DESTINATION IMAGES
  // =====================================================

  const images = [
    { name: "ARAKU-VALLEY", src: "/hero/ARAKU-VALLEY.jpg" },
    { name: "Visakhapatnam", src: "/hero/VIZAG.jpg" },
    { name: "Colosseum", src: "/hero/AMARAVATHI.jpg" },
    { name: "Tirupati", src: "/hero/TIRUPATI.jpg" },
    { name: "ANANTAPUR", src: "/hero/ANANTAPUR.jpg" },
    { name: "KURNOOL", src: "/hero/KURNOOL.jpg" },
    { name: "RAJAHAMUNDRY", src: "/hero/RAJAHAMUNDRY.jpg" },
    { name: "LEPAKSHI", src: "/hero/LEPAKSHI.jpg" },
    { name: "SRISAILAM", src: "/hero/SRISAILAM.jpg" },
    { name: "BZA", src: "/hero/bza.jpg" },
    { name: "SKLH", src: "/hero/sklh.jpg" },
    { name: "KAKINADA", src: "/hero/KAKINADA.jpg" },
    { name: "ANNAVARAM", src: "/hero/ANNAVARAM.jpg" },
  ];

  const first = images.slice(0, Math.ceil(images.length / 2));
  const second = images.slice(Math.ceil(images.length / 2));

  // =====================================================
  // FETCH USER'S PREVIOUS TRIPS
  // =====================================================

  useEffect(() => {
    const getPreviousTrips = async () => {
      // If user is logged out, don't fetch or show trips
      if (!isAuthenticated || !user?.id) {
        setPreviousTrips([]);
        return;
      }

      setLoadingTrips(true);

      try {
        const response = await axios.get(
          `https://travelkaro-backend.onrender.com/api/trips/user/${user.id}`,
        );

        if (response.data.success) {
          setPreviousTrips(response.data.trips || []);
        } else {
          setPreviousTrips([]);
        }
      } catch (error) {
        console.error(
          "Error fetching previous trips:",
          error.response?.data || error.message,
        );

        setPreviousTrips([]);
      } finally {
        setLoadingTrips(false);
      }
    };

    getPreviousTrips();
  }, [user, isAuthenticated]);

  return (
    <div
      ref={heroRef}
      className="flex items-center flex-col text-center justify-center min-h-screen py-10"
    >
      <div className="text px-5 md:px-40 flex flex-col items-center justify-center gap-4 w-full">
        {/* =====================================================
            HERO HEADING
        ====================================================== */}

        <div className="heading p-2 md:py-5">
          <h1 className="font-black text-3xl md:text-5xl bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
            Embark on Electrifying
            <br />
            Adventures with
          </h1>

          <h1 className="font-black text-5xl md:text-9xl bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-center text-transparent pb-4">
            TravelKaro
          </h1>
        </div>

        {/* =====================================================
            DESCRIPTION
        ====================================================== */}

        <div className="desc">
          <h5 className="opacity-90 mx-auto text-center text-lg font-medium tracking-tight text-primary/80 md:text-xl">
            Your trusted trip planner and adventure guide.
          </h5>
        </div>

        {/* =====================================================
            PLAN A TRIP BUTTON
        ====================================================== */}

        <div className="buttons flex flex-col gap-3 md:flex-row">
          <Link to="/plan-a-trip">
            <Button>Plan a Trip, It&apos;s Free ✈️</Button>
          </Link>
        </div>

        {/* =====================================================
            DESTINATION MARQUEE
        ====================================================== */}

        <div className="marquee relative flex w-full md:w-[75vw] flex-col items-center justify-center overflow-hidden rounded-lg bg-background mt-4">
          {/* SECOND ROW */}

          <Marquee reverse pauseOnHover className="[--duration:60s]">
            {second.map((item, index) => (
              <Link
                key={index}
                to={`/plan-a-trip?destination=${encodeURIComponent(item.name)}`}
                className="img cursor-pointer border hover:border-foreground transition-all overflow-hidden rounded-md w-[200px] md:w-[250px]"
              >
                <img
                  src={item.src}
                  alt={item.name}
                  className="h-full w-full object-cover hover:scale-110 duration-300"
                  loading="lazy"
                />
              </Link>
            ))}
          </Marquee>

          {/* FIRST ROW */}

          <Marquee pauseOnHover className="[--duration:60s]">
            {first.map((item, index) => (
              <Link
                key={index}
                to={`/plan-a-trip?destination=${encodeURIComponent(item.name)}`}
                className="img cursor-pointer border hover:border-foreground transition-all overflow-hidden rounded-md w-[200px] md:w-[250px]"
              >
                <img
                  src={item.src}
                  alt={item.name}
                  className="h-full w-full object-cover hover:scale-110 duration-300"
                  loading="lazy"
                />
              </Link>
            ))}
          </Marquee>

          {/* LEFT FADE */}

          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white dark:from-background" />

          {/* RIGHT FADE */}

          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-white dark:from-background" />
        </div>

        {/* =====================================================
            PREVIOUS TRIPS
            ONLY VISIBLE AFTER LOGIN
        ====================================================== */}

        {isAuthenticated && (
          <section className="w-full mt-20 mb-10 text-left">
            {/* SECTION HEADING */}

            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-5xl font-bold bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
                Your Previous Trips
              </h2>

              <p className="mt-3 text-gray-500 text-base md:text-lg">
                Continue exploring your saved travel plans.
              </p>
            </div>

            {/* LOADING */}

            {loadingTrips && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-64 rounded-2xl bg-gray-200 animate-pulse"
                  />
                ))}
              </div>
            )}

            {/* NO TRIPS */}

            {!loadingTrips && previousTrips.length === 0 && (
              <div className="border rounded-2xl p-10 text-center bg-background">
                <div className="text-5xl mb-4">✈️</div>

                <h3 className="text-xl font-bold mb-2">
                  No previous trips yet
                </h3>

                <p className="text-gray-500 mb-6">
                  Create your first personalized trip with TravelKaro.
                </p>

                <Link to="/plan-a-trip">
                  <Button>Plan Your First Trip</Button>
                </Link>
              </div>
            )}

            {/* USER'S PREVIOUS TRIPS */}

            {!loadingTrips && previousTrips.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {previousTrips.map((trip) => (
                  <Link
                    key={trip.id}
                    to={`/my-trips/${trip.id}`}
                    className="group"
                  >
                    <div className="border rounded-2xl overflow-hidden bg-white dark:bg-background shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                      {/* CARD HEADER */}

                      <div className="relative h-48 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-6xl">✈️</span>
                        </div>

                        <div className="absolute inset-0 bg-black/20" />

                        <div className="absolute bottom-5 left-5 text-white">
                          <p className="text-xs uppercase tracking-widest opacity-80">
                            TravelKaro Trip
                          </p>

                          <h2 className="text-2xl md:text-3xl font-bold capitalize">
                            {trip.destination}
                          </h2>
                        </div>
                      </div>

                      {/* CARD CONTENT */}

                      <div className="p-5">
                        <div className="grid grid-cols-3 gap-3">
                          {/* DAYS */}

                          <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-3 text-center">
                            <p className="text-lg">📅</p>

                            <p className="text-sm font-semibold mt-1">
                              {trip.days}
                            </p>

                            <p className="text-xs text-gray-400">
                              {trip.days === 1 ? "Day" : "Days"}
                            </p>
                          </div>

                          {/* TRAVELERS */}

                          <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-3 text-center">
                            <p className="text-lg">👥</p>

                            <p className="text-sm font-semibold mt-1">
                              {trip.travelers}
                            </p>

                            <p className="text-xs text-gray-400">Travelers</p>
                          </div>

                          {/* BUDGET */}

                          <div className="rounded-xl bg-gray-50 dark:bg-gray-900 p-3 text-center">
                            <p className="text-lg">💰</p>

                            <p className="text-sm font-semibold mt-1">
                              {trip.budget}
                            </p>

                            <p className="text-xs text-gray-400">Budget</p>
                          </div>
                        </div>

                        {/* DATE */}

                        <div className="flex justify-between items-center mt-5 pt-4 border-t">
                          <p className="text-xs text-gray-400">
                            {trip.created_at
                              ? new Date(trip.created_at).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )
                              : "Recently created"}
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
          </section>
        )}
      </div>
    </div>
  );
}

export default Hero;
