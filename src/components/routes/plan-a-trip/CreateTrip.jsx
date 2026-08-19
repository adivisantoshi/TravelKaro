import { Input } from "@/components/ui/input";
import axios from "axios";
import React, { useContext, useState } from "react";
import {
  SelectBudgetOptions,
  SelectNoOfPersons,
} from "../../constants/Options";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";

function CreateTrip({ createTripPageRef }) {
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const { user, isAuthenticated } = useContext(LogInContext);

  const navigate = useNavigate();

  // ======================================================
  // HANDLE FORM INPUT
  // ======================================================

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ======================================================
  // GENERATE TRIP
  // ======================================================

  const generateTrip = async () => {
    // ----------------------------------------------------
    // USER MUST BE LOGGED IN
    // ----------------------------------------------------

    if (!isAuthenticated || !user?.id) {
      toast.error("Please sign in before creating a trip.");
      return;
    }

    // ----------------------------------------------------
    // VALIDATE DESTINATION
    // ----------------------------------------------------

    if (!formData.location?.trim()) {
      toast.error("Please enter a destination.");
      return;
    }

    // ----------------------------------------------------
    // VALIDATE DAYS
    // ----------------------------------------------------

    if (!formData.noOfDays) {
      toast.error("Please enter the number of days.");
      return;
    }

    const noOfDays = Number(formData.noOfDays);

    if (noOfDays < 1 || noOfDays > 5) {
      toast.error("Please enter Trip Days between 1 and 5.");
      return;
    }

    // ----------------------------------------------------
    // VALIDATE BUDGET
    // ----------------------------------------------------

    if (!formData.Budget) {
      toast.error("Please select your budget.");
      return;
    }

    // ----------------------------------------------------
    // VALIDATE PEOPLE
    // ----------------------------------------------------

    if (!formData.People) {
      toast.error("Please select who you are traveling with.");
      return;
    }

    setIsLoading(true);

    const toastId = toast.loading("Creating your personalized trip...");

    try {
      // ==================================================
      // STEP 1: CREATE GEMINI PROMPT
      // ==================================================

      const FINAL_PROMPT = `
Create a detailed travel itinerary in JSON format.

Destination: ${formData.location}

Number of days: ${noOfDays}

Number/type of travelers: ${formData.People}

Budget: ${formData.Budget}

The itinerary should realistically match the destination,
number of days, travelers and budget.

IMPORTANT:
- Use real and relevant places for the destination.
- Do not invent famous attractions that do not exist.
- Make the itinerary practical for the number of days.
- Keep activities appropriate for the selected budget.
- Include realistic approximate costs in Indian Rupees.
- Create exactly ${noOfDays} itinerary objects.

Return ONLY valid JSON in this exact structure:

{
  "location": "${formData.location}",
  "noOfDays": ${noOfDays},
  "People": "${formData.People}",
  "Budget": "${formData.Budget}",

  "itinerary": [
    {
      "day": 1,

      "activities": [
        {
          "time": "Morning",
          "title": "Activity name",
          "description": "Detailed description",
          "cost": 0
        },
        {
          "time": "Afternoon",
          "title": "Activity name",
          "description": "Detailed description",
          "cost": 0
        },
        {
          "time": "Evening",
          "title": "Activity name",
          "description": "Detailed description",
          "cost": 0
        }
      ],

      "food": {
        "breakfast": "Breakfast recommendation with approximate price",
        "lunch": "Lunch recommendation with approximate price",
        "dinner": "Dinner recommendation with approximate price"
      },

      "transportation": "Getting around for this day with approximate cost",

      "accommodation": {
        "name": "Suitable accommodation",
        "type": "${formData.Budget}",
        "cost": 0
      }
    }
  ],

  "transportation": "Recommended transportation options with approximate cost",

  "additional_tips": [
    "Useful travel tip 1",
    "Useful travel tip 2",
    "Useful travel tip 3"
  ]
}

Make sure the number of itinerary objects is exactly ${noOfDays}.

Do not include markdown.

Do not include explanations.

Do not include greetings.

Return ONLY JSON.
`;

      // ==================================================
      // STEP 2: CALL GEMINI
      // ==================================================

      const geminiResponse = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
        {
          contents: [
            {
              parts: [
                {
                  text: FINAL_PROMPT,
                },
              ],
            },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          params: {
            key: import.meta.env.VITE_GEMINI_API_KEY,
          },
        },
      );

      // ==================================================
      // STEP 3: GET GEMINI TEXT
      // ==================================================

      const textResult =
        geminiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!textResult) {
        throw new Error("Gemini returned an empty response.");
      }

      // ==================================================
      // STEP 4: EXTRACT JSON
      // ==================================================

      const jsonMatch = textResult.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        throw new Error("Could not find JSON in Gemini response.");
      }

      const trip = JSON.parse(jsonMatch[0]);

      // ==================================================
      // STEP 5: VERIFY GENERATED DATA
      // ==================================================

      if (!trip.location) {
        throw new Error("Generated trip has no destination.");
      }

      if (!trip.itinerary) {
        throw new Error("Generated trip has no itinerary.");
      }

      // ==================================================
      // STEP 6: SAVE TRIP TO OUR BACKEND
      // ==================================================
      //
      // THIS IS THE IMPORTANT PART:
      //
      // user_id: user.id
      //
      // This connects this trip to the currently
      // logged-in user's account.
      // ==================================================

      const backendResponse = await axios.post(
        "https://travelkaro-backend.onrender.com/api/trips",
        {
          user_id: user.id,

          destination: trip.location,

          days: trip.noOfDays,

          travelers: trip.People,

          budget: trip.Budget,

          itinerary: trip.itinerary,

          transportation: trip.transportation || "",

          additional_tips: trip.additional_tips || [],
        },
      );

      // ==================================================
      // STEP 7: GET SAVED TRIP
      // ==================================================

      const savedTrip = backendResponse.data?.trip;

      if (!savedTrip?.id) {
        throw new Error("Trip was not saved correctly.");
      }

      console.log("Trip saved for user:", user.id);

      console.log("Saved trip:", savedTrip);

      // ==================================================
      // STEP 8: SUCCESS
      // ==================================================

      toast.dismiss(toastId);

      toast.success("Trip generated and saved successfully!");

      // ==================================================
      // STEP 9: OPEN THE TRIP
      // ==================================================

      navigate(`/my-trips/${savedTrip.id}`);
    } catch (error) {
      console.error("FULL ERROR:", error);

      if (error.response) {
        console.error("STATUS:", error.response.status);

        console.error("DATA:", error.response.data);

        console.error("URL:", error.config?.url);
      }

      toast.dismiss(toastId);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <div ref={createTripPageRef} className="mt-10 text-center">
      {/* ==================================================
          HEADING
      ================================================== */}

      <div className="text">
        <h2 className="text-3xl md:text-5xl font-bold mb-5 flex items-center justify-center">
          🚀 Share Your Travel Preferences 🚀
        </h2>

        <p className="opacity-90 mx-auto text-center text-md md:text-xl font-medium tracking-tight text-primary/80">
          Embark on your dream adventure with just a few simple details.
          <br />
          <span className="bg-gradient-to-b text-2xl from-blue-400 to-blue-700 bg-clip-text text-center text-transparent">
            TravelKaro
          </span>{" "}
          will curate a personalized itinerary, crafted to match your unique
          preferences!
        </p>
      </div>

      {/* ==================================================
          FORM
      ================================================== */}

      <div className="form mt-14 flex flex-col gap-16 md:gap-20">
        {/* ==================================================
            DESTINATION
        ================================================== */}

        <div className="place">
          <h2 className="font-semibold text-lg md:text-xl mb-3">
            Where do you want to Explore? 🗺️
          </h2>

          <Input
            className="text-center border-2 border-primary rounded-lg shadow-sm focus:ring-primary"
            placeholder="Enter a City or Place"
            value={formData.location || ""}
            onChange={(e) => handleInputChange("location", e.target.value)}
          />
        </div>

        {/* ==================================================
            DAYS
        ================================================== */}

        <div className="day">
          <h2 className="font-semibold text-lg md:text-xl mb-3">
            How long is your Trip? 🕒
          </h2>

          <Input
            className="text-center border-2 border-primary rounded-lg shadow-sm focus:ring-primary"
            placeholder="Ex: 2"
            type="number"
            min="1"
            max="5"
            value={formData.noOfDays || ""}
            onChange={(e) => handleInputChange("noOfDays", e.target.value)}
          />
        </div>

        {/* ==================================================
            BUDGET
        ================================================== */}

        <div className="budget">
          <h2 className="font-semibold text-lg md:text-xl mb-3">
            What is your Budget? 💳
          </h2>

          <div className="options grid grid-cols-1 gap-5 md:grid-cols-3">
            {SelectBudgetOptions.map((item) => (
              <div
                key={item.id}
                onClick={() => handleInputChange("Budget", item.title)}
                className={`option cursor-pointer p-4 h-32 flex items-center justify-center flex-col border rounded-lg hover:scale-110 transition ${
                  formData.Budget === item.title
                    ? "border-2 border-primary/80 bg-primary/10"
                    : ""
                }`}
              >
                <h3 className="font-bold text-[15px] md:font-[18px]">
                  {item.icon} <span>{item.title}</span>
                </h3>

                <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ==================================================
            PEOPLE
        ================================================== */}

        <div className="people">
          <h2 className="font-semibold text-lg md:text-xl mb-3">
            Who are you traveling with? 🚗
          </h2>

          <div className="options grid grid-cols-1 gap-5 md:grid-cols-3">
            {SelectNoOfPersons.map((item) => (
              <div
                key={item.id}
                onClick={() => handleInputChange("People", item.no)}
                className={`option cursor-pointer p-4 h-32 flex items-center justify-center flex-col border rounded-lg hover:scale-110 transition ${
                  formData.People === item.no
                    ? "border-2 border-primary/80 bg-primary/10"
                    : ""
                }`}
              >
                <h3 className="font-bold text-[15px] md:font-[18px]">
                  {item.icon} <span>{item.title}</span>
                </h3>

                <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ==================================================
            GENERATE BUTTON
        ================================================== */}

        <div className="create-trip-btn w-full flex items-center justify-center h-32">
          <Button disabled={isLoading} onClick={generateTrip}>
            {isLoading ? (
              <AiOutlineLoading3Quarters className="h-6 w-6 animate-spin" />
            ) : (
              "Let's Go 🌍"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CreateTrip;
