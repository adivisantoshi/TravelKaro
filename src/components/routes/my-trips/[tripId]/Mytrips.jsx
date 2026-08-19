import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  IndianRupee,
  Clock3,
  Utensils,
  Car,
  Hotel,
  Lightbulb,
  ArrowRight,
} from "lucide-react";

import Chatbot from "@/components/custom/Chatbot.jsx";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";

// ======================================================
// HELPER: GET NUMBER FROM DIFFERENT POSSIBLE FORMATS
// ======================================================

function getNumber(value) {
  if (value === null || value === undefined) {
    return 0;
  }

  if (typeof value === "number") {
    return value;
  }

  const cleaned = String(value).replace(/[^0-9.]/g, "");

  return Number(cleaned) || 0;
}

// ======================================================
// HELPER: GET ACTIVITY COST
// ======================================================

function getActivityCost(activity) {
  return getNumber(
    activity?.estimatedCost ??
      activity?.estimated_cost ??
      activity?.cost ??
      activity?.price ??
      activity?.estimatedPrice ??
      0,
  );
}

// ======================================================
// HELPER: GET ACTIVITY TITLE
// ======================================================

function getActivityTitle(activity) {
  return (
    activity?.place ||
    activity?.name ||
    activity?.title ||
    activity?.activity ||
    activity?.attraction ||
    activity?.location ||
    "Activity"
  );
}

// ======================================================
// HELPER: GET ACTIVITY DESCRIPTION
// ======================================================

function getActivityDescription(activity) {
  return activity?.description || activity?.details || activity?.desc || "";
}

// ======================================================
// HELPER: GET TRANSPORT COST
// ======================================================

function getTransportCost(transportation) {
  if (!transportation) return 0;

  if (typeof transportation === "number") {
    return transportation;
  }

  if (typeof transportation === "string") {
    return getNumber(transportation);
  }

  return getNumber(
    transportation?.estimatedCost ??
      transportation?.estimated_cost ??
      transportation?.cost ??
      transportation?.price ??
      0,
  );
}

// ======================================================
// HELPER: GET HOTEL COST
// ======================================================

function getAccommodationCost(accommodation) {
  if (!accommodation) return 0;

  return getNumber(
    accommodation?.estimatedCostPerNight ??
      accommodation?.estimated_cost_per_night ??
      accommodation?.costPerNight ??
      accommodation?.cost_per_night ??
      accommodation?.cost ??
      accommodation?.price ??
      0,
  );
}

// ======================================================
// HELPER: GET FOOD COST
// ======================================================

function getFoodCost(food) {
  if (!food) return 0;

  if (typeof food === "number") {
    return food;
  }

  if (typeof food === "string") {
    return getNumber(food);
  }

  return getNumber(
    food?.estimatedCost ??
      food?.estimated_cost ??
      food?.cost ??
      food?.price ??
      0,
  );
}

// ======================================================
// CALCULATE TRIP COST
// ======================================================

function calculateTripCost(trip) {
  let accommodation = 0;
  let food = 0;
  let activities = 0;
  let transportation = 0;

  trip.itinerary?.forEach((day) => {
    // ACCOMMODATION
    accommodation += getAccommodationCost(day.accommodation);

    // ACTIVITIES
    day.activities?.forEach((activity) => {
      activities += getActivityCost(activity);
    });

    // FOOD
    food += getFoodCost(day.dining?.breakfast);

    food += getFoodCost(day.dining?.lunch);

    food += getFoodCost(day.dining?.dinner);

    // TRANSPORT
    transportation += getTransportCost(day.transportation);
  });

  const subtotal = accommodation + food + activities + transportation;

  const miscellaneous = Math.round(subtotal * 0.1);

  const total = subtotal + miscellaneous;

  return {
    accommodation,
    food,
    activities,
    transportation,
    miscellaneous,
    total,
  };
}

// ======================================================
// PARSE TIPS
// ======================================================

function parseTips(tips) {
  if (!tips) {
    return [];
  }

  if (Array.isArray(tips)) {
    return tips;
  }

  if (typeof tips === "string") {
    try {
      const parsed = JSON.parse(tips);

      if (Array.isArray(parsed)) {
        return parsed;
      }

      return [tips];
    } catch {
      return [tips];
    }
  }

  return [];
}

// ======================================================
// MAIN COMPONENT
// ======================================================

function MyTrips() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const { user, isAuthenticated } = useContext(LogInContext);

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  // ====================================================
  // FETCH TRIP
  // ====================================================

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        setLoading(true);

        if (!isAuthenticated || !user?.id) {
          setTrip(null);
          setLoading(false);
          return;
        }

        console.log("Fetching trip:", tripId);

        console.log("Logged in user:", user);

        const response = await axios.get(
          `https://travelkaro-backend.onrender.com/api/trips/${tripId}?user_id=${user.id}`,
        );

        console.log("TRIP RESPONSE:", response.data);

        if (response.data.success) {
          const databaseTrip = response.data.trip;

          let parsedItinerary = databaseTrip.itinerary;

          // JSONB may arrive as string
          if (typeof parsedItinerary === "string") {
            try {
              parsedItinerary = JSON.parse(parsedItinerary);
            } catch (error) {
              console.error("Itinerary parse error:", error);

              parsedItinerary = [];
            }
          }

          const normalizedTrip = {
            ...databaseTrip,

            location: databaseTrip.location || databaseTrip.destination,

            noOfDays: databaseTrip.noOfDays || databaseTrip.days,

            People: databaseTrip.People || databaseTrip.travelers,

            Budget: databaseTrip.Budget || databaseTrip.budget,

            additionalTips:
              databaseTrip.additionalTips || databaseTrip.additional_tips || "",

            transportation: databaseTrip.transportation || "",

            itinerary: Array.isArray(parsedItinerary) ? parsedItinerary : [],
          };

          console.log("NORMALIZED TRIP:", normalizedTrip);

          console.log("ITINERARY:", normalizedTrip.itinerary);

          setTrip(normalizedTrip);
        } else {
          setTrip(null);

          toast.error(response.data.message || "Trip not found.");
        }
      } catch (error) {
        console.error("TRIP FETCH ERROR:", error);

        console.error("STATUS:", error.response?.status);

        console.error("DATA:", error.response?.data);

        setTrip(null);

        toast.error(
          error.response?.data?.message || "Could not load your trip.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId, user, isAuthenticated]);

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-5" />

          <h2 className="text-xl font-semibold">Preparing your itinerary...</h2>

          <p className="text-gray-500 mt-2">
            TravelKaro is getting everything ready.
          </p>
        </div>
      </div>
    );
  }

  // ====================================================
  // NOT LOGGED IN
  // ====================================================

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <MapPin className="w-12 h-12 text-gray-400 mb-4" />

        <h1 className="text-3xl font-bold mb-3">Sign in to view your trip</h1>

        <p className="text-gray-500 mb-6">
          Your saved travel plans are available only after signing in.
        </p>

        <button
          onClick={() => navigate("/")}
          className="bg-black text-white px-6 py-3 rounded-xl font-semibold"
        >
          Go to Home
        </button>
      </div>
    );
  }

  // ====================================================
  // TRIP NOT FOUND
  // ====================================================

  if (!trip) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <MapPin className="w-12 h-12 text-gray-400 mb-4" />

        <h1 className="text-3xl font-bold mb-3">Trip not found</h1>

        <p className="text-gray-500 mb-6">We couldn't find this itinerary.</p>

        <button
          onClick={() => navigate("/plan-a-trip")}
          className="bg-black text-white px-6 py-3 rounded-xl font-semibold"
        >
          Plan a New Trip
        </button>
      </div>
    );
  }

  // ====================================================
  // BASIC INFORMATION
  // ====================================================

  const cost = calculateTripCost(trip);

  const destination =
    trip.location || trip.destination || "Unknown Destination";

  const days = trip.noOfDays || trip.days || 1;

  const travelers = trip.People || trip.travelers || "Not specified";

  const budget = trip.Budget || trip.budget || "Not specified";

  const tips = parseTips(trip.additionalTips);

  // ====================================================
  // PAGE
  // ====================================================

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      {/* ==================================================
          HERO
      ================================================== */}

      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white p-7 md:p-12 mb-8">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />

        <div className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-blue-300/10 blur-3xl" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium mb-6">
            <MapPin className="w-4 h-4" />
            Your TravelKaro Journey
          </div>

          <h1 className="text-4xl md:text-6xl font-bold capitalize tracking-tight">
            {destination}
          </h1>

          <p className="text-blue-100 text-lg mt-4 max-w-xl">
            A personalized itinerary designed around your time, travelers and
            budget.
          </p>

          <div className="flex flex-wrap gap-3 mt-7">
            <HeroPill
              icon={<CalendarDays className="w-4 h-4" />}
              text={`${days} ${Number(days) === 1 ? "Day" : "Days"}`}
            />

            <HeroPill icon={<Users className="w-4 h-4" />} text={travelers} />

            <HeroPill icon={<Wallet className="w-4 h-4" />} text={budget} />
          </div>
        </div>
      </section>

      {/* ==================================================
          COST
      ================================================== */}

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <div className="lg:col-span-1 rounded-[1.5rem] bg-gray-950 text-white p-7">
          <div className="flex items-center gap-2 text-gray-400 text-sm font-medium">
            <IndianRupee className="w-4 h-4" />
            Estimated trip cost
          </div>

          <div className="text-4xl font-bold mt-4">
            ₹{Math.round(cost.total).toLocaleString("en-IN")}
          </div>

          <p className="text-gray-400 text-sm mt-2">
            Estimated for the complete trip
          </p>

          <div className="mt-7 pt-5 border-t border-white/10">
            <MiniCost label="Accommodation" value={cost.accommodation} />

            <MiniCost label="Food" value={cost.food} />

            <MiniCost label="Transport" value={cost.transportation} />
          </div>
        </div>

        {/* BUDGET */}

        <div className="lg:col-span-2 rounded-[1.5rem] border bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between mb-7">
            <div>
              <p className="text-sm text-blue-600 font-semibold">
                BUDGET PLANNER
              </p>

              <h2 className="text-2xl font-bold mt-1">Where your money goes</h2>
            </div>

            <Wallet className="w-7 h-7 text-gray-300" />
          </div>

          <div className="space-y-5">
            <CostBar
              label="Accommodation"
              value={cost.accommodation}
              total={cost.total}
            />

            <CostBar label="Food" value={cost.food} total={cost.total} />

            <CostBar
              label="Transportation"
              value={cost.transportation}
              total={cost.total}
            />

            <CostBar
              label="Activities"
              value={cost.activities}
              total={cost.total}
            />

            <CostBar
              label="Miscellaneous"
              value={cost.miscellaneous}
              total={cost.total}
            />
          </div>
        </div>
      </section>

      {/* ==================================================
          ITINERARY TITLE
      ================================================== */}

      <div className="mb-7">
        <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
          Your day-by-day plan
        </p>

        <h2 className="text-3xl md:text-4xl font-bold mt-2">
          Explore {destination}
        </h2>

        <p className="text-gray-500 mt-2">
          Everything you need for your trip, organized by day.
        </p>
      </div>

      {/* ==================================================
          DAYS
      ================================================== */}

      <div className="space-y-8">
        {trip.itinerary?.map((day, dayIndex) => (
          <section
            key={day.day || dayIndex}
            className="rounded-[1.75rem] border bg-white overflow-hidden shadow-sm"
          >
            {/* DAY HEADER */}

            <div className="bg-gray-950 text-white px-6 md:px-8 py-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-bold text-lg">
                  {day.day || dayIndex + 1}
                </div>

                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-widest">
                    Travel Plan
                  </p>

                  <h3 className="text-2xl font-bold">
                    Day {day.day || dayIndex + 1}
                  </h3>
                </div>
              </div>

              <CalendarDays className="w-7 h-7 text-gray-500 hidden sm:block" />
            </div>

            <div className="p-6 md:p-8">
              {/* ACTIVITIES */}

              <div>
                <SectionTitle
                  icon={<MapPin className="w-5 h-5" />}
                  title="Places & Activities"
                />

                <div className="relative ml-2 md:ml-3">
                  <div className="absolute left-[7px] top-2 bottom-2 w-px bg-gray-200" />

                  <div className="space-y-7">
                    {day.activities?.map((activity, index) => {
                      const title = getActivityTitle(activity);

                      const description = getActivityDescription(activity);

                      const activityCost = getActivityCost(activity);

                      return (
                        <div key={index} className="relative pl-8">
                          <div className="absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full bg-blue-600 ring-4 ring-blue-50" />

                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                                <Clock3 className="w-4 h-4" />

                                {activity.time || "Flexible"}
                              </div>

                              <h4 className="text-xl font-bold mt-1">
                                {title}
                              </h4>

                              <p className="text-gray-600 mt-2 leading-7 max-w-2xl">
                                {description}
                              </p>
                            </div>

                            <div className="shrink-0 inline-flex items-center gap-1 bg-gray-100 rounded-full px-3 py-1.5 text-sm font-semibold">
                              <IndianRupee className="w-3.5 h-3.5" />

                              {activityCost.toLocaleString("en-IN")}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* DAY DETAILS */}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-10 pt-8 border-t">
                {/* FOOD */}

                {day.dining && (
                  <DetailCard
                    icon={<Utensils className="w-5 h-5" />}
                    title="Food"
                  >
                    <DetailItem
                      label="Breakfast"
                      value={day.dining.breakfast?.recommendation}
                      cost={getFoodCost(day.dining.breakfast)}
                    />

                    <DetailItem
                      label="Lunch"
                      value={day.dining.lunch?.recommendation}
                      cost={getFoodCost(day.dining.lunch)}
                    />

                    <DetailItem
                      label="Dinner"
                      value={day.dining.dinner?.recommendation}
                      cost={getFoodCost(day.dining.dinner)}
                    />
                  </DetailCard>
                )}

                {/* TRANSPORT */}

                {day.transportation && (
                  <DetailCard
                    icon={<Car className="w-5 h-5" />}
                    title="Getting Around"
                  >
                    <p className="text-sm text-gray-600 leading-6">
                      {typeof day.transportation === "object"
                        ? day.transportation?.recommendation ||
                          day.transportation?.description ||
                          "Not specified"
                        : day.transportation}
                    </p>

                    <p className="text-sm font-semibold mt-4">
                      ₹
                      {getTransportCost(day.transportation).toLocaleString(
                        "en-IN",
                      )}
                    </p>
                  </DetailCard>
                )}

                {/* HOTEL */}

                {day.accommodation && (
                  <DetailCard
                    icon={<Hotel className="w-5 h-5" />}
                    title="Where to Stay"
                  >
                    <p className="font-semibold text-sm">
                      {day.accommodation?.suggestion ||
                        day.accommodation?.name ||
                        day.accommodation?.hotel ||
                        "Not specified"}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      {day.accommodation?.type || ""}
                    </p>

                    <p className="text-sm font-semibold mt-4">
                      ₹
                      {getAccommodationCost(day.accommodation).toLocaleString(
                        "en-IN",
                      )}
                      <span className="text-gray-400 font-normal">
                        {" "}
                        / night
                      </span>
                    </p>
                  </DetailCard>
                )}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* ==================================================
          USEFUL TIPS
      ================================================== */}

      {tips.length > 0 && (
        <section className="mt-10 rounded-[1.5rem] border bg-blue-50 p-7 md:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
              <Lightbulb className="w-5 h-5" />
            </div>

            <div>
              <p className="text-sm text-blue-600 font-semibold">
                TRAVEL SMART
              </p>

              <h2 className="text-2xl font-bold">Useful tips</h2>
            </div>
          </div>

          <div className="space-y-3">
            {tips.map((tip, index) => (
              <div key={index} className="flex gap-3 text-gray-700">
                <span className="text-blue-600 font-bold">✓</span>

                <p>{typeof tip === "string" ? tip : JSON.stringify(tip)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ==================================================
          CHATBOT
      ================================================== */}

      <Chatbot trip={trip} />

      {/* ==================================================
          PLAN ANOTHER TRIP
      ================================================== */}

      <div className="flex justify-center mt-10">
        <button
          onClick={() => navigate("/plan-a-trip")}
          className="group bg-black text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-gray-800 transition flex items-center justify-center gap-2"
        >
          Plan Another Trip
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
        </button>
      </div>
    </div>
  );
}

// ======================================================
// SMALL COMPONENTS
// ======================================================

function HeroPill({ icon, text }) {
  return (
    <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-2.5 rounded-full text-sm">
      {icon}
      {text}
    </div>
  );
}

function MiniCost({ label, value }) {
  return (
    <div className="flex justify-between text-sm mb-3">
      <span className="text-gray-400">{label}</span>

      <span>₹{Math.round(value || 0).toLocaleString("en-IN")}</span>
    </div>
  );
}

function SectionTitle({ icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      <div className="text-blue-600">{icon}</div>

      <h4 className="text-xl font-bold">{title}</h4>
    </div>
  );
}

function CostBar({ label, value, total }) {
  const percentage = total > 0 ? Math.min((value / total) * 100, 100) : 0;

  return (
    <div>
      <div className="flex justify-between items-center text-sm mb-2">
        <span className="text-gray-600">{label}</span>

        <span className="font-semibold">
          ₹{Math.round(value || 0).toLocaleString("en-IN")}
        </span>
      </div>

      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-600 rounded-full transition-all"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>
    </div>
  );
}

function DetailCard({ icon, title, children }) {
  return (
    <div className="rounded-2xl bg-gray-50 p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="text-blue-600">{icon}</div>

        <h5 className="font-bold">{title}</h5>
      </div>

      {children}
    </div>
  );
}

function DetailItem({ label, value, cost }) {
  return (
    <div className="mb-4 last:mb-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="text-sm text-gray-700 mt-1 leading-5">
        {value || "Not specified"}
      </p>

      <p className="text-xs font-semibold text-blue-600 mt-1">
        ₹{Number(cost || 0).toLocaleString("en-IN")}
      </p>
    </div>
  );
}

export default MyTrips;
