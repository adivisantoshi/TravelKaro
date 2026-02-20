import { Input } from "@/components/ui/input";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { PROMPT, SelectBudgetOptions, SelectNoOfPersons } from "../../constants/Options";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { chatSession } from "@/Service/AiModel";
import { useNavigate } from "react-router-dom";

function CreateTrip({ createTripPageRef }) {
  const [place, setPlace] = useState("");
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (name, value) => {
    setFormData((prevState) => ({
      ...prevState,
      [name]: value
    }));
    console.log(`Updated ${name}:`, value);
  };

  const generateTrip = async () => {
    await new Promise((resolve) => setTimeout(resolve, 100));

    console.log("📋 Form Data Before Submission:", formData);

    if (!formData?.noOfDays || !formData?.location || !formData?.People || !formData?.Budget) {
        return toast.error("Please fill out every field or select every option.");
    }

    const noOfDays = parseInt(formData?.noOfDays);
    if (noOfDays > 5 || noOfDays < 1) {
        return toast.error("Please enter Trip Days between 1 and 5.");
    }

    const FINAL_PROMPT = `
Create a detailed travel itinerary in JSON format. Include the following:

{
  "location": "${formData?.location || ""}",
  "noOfDays": ${noOfDays},
  "People": "${formData?.People || "Unknown"}",
  "Budget": "${formData?.Budget || "Unknown"}",
  "itinerary": [
    {
      "day": 1,
      "activities": ["Activity 1", "Activity 2"],
      "dining": ["Restaurant 1", "Cafe 2"],
      "accommodation": "Hotel XYZ"
    },
    {
      "day": 2,
      "activities": ["Activity 3", "Activity 4"],
      "dining": ["Restaurant 3", "Food Court 1"],
      "accommodation": "Hotel ABC"
    }
  ],
  "transportation": "Local Metro, Taxi Services",
  "additional_tips": "Recommended travel card for discounts."
}
Ensure the response is strictly in JSON format without additional explanations or greetings.
`;

    try {
        const toastId = toast.loading("Generating Trip", { icon: "✈️" });

        setIsLoading(true);

        const response = await axios.post(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
            {
                contents: [{ parts: [{ text: FINAL_PROMPT }] }]
            },
            {
                headers: { "Content-Type": "application/json" },
                params: { key: import.meta.env.VITE_GEMINI_API_KEY },
            }
        );

        const textResult = response.data.candidates?.[0]?.content?.parts?.[0]?.text;

        // 🔍 Extract JSON block from text response
        const jsonMatch = textResult.match(/\{[\s\S]*\}/);
        const trip = jsonMatch ? JSON.parse(jsonMatch[0]) : null;

        if (!trip || typeof trip !== 'object') {
            throw new Error("Invalid or empty trip data received.");
        }

        // 🔥 Add `tripId` and Save
        const generatedTripId = Date.now().toString();  
        const tripWithId = { ...trip, tripId: generatedTripId };

        console.log("✅ Generated Trip Data:", tripWithId);

        localStorage.setItem("Trip", JSON.stringify(tripWithId));

        navigate(`/my-trips/${generatedTripId}`);

        toast.dismiss(toastId);
        toast.success("Trip Generated Successfully");
    } catch (error) {
        console.error("❗ Error:", error);
        
        if (error.response) {
            toast.error("❌ API Error: Failed to connect with Gemini API.");
        } else if (error.message.includes("Invalid or empty trip data received")) {
            toast.error("❌ Invalid trip data received. Please try again.");
        } else {
            toast.error("❌ Unexpected error occurred. Please try again.");
        }
    } finally {
        setIsLoading(false); // ✅ Ensure loading state resets
    }
};



  return (
    <div ref={createTripPageRef} className="mt-10 text-center">
      <div className="text">
        <h2 className="text-3xl md:text-5xl font-bold mb-5 flex items-center justify-center">
          🚀 Share Your Travel Preferences 🚀
        </h2>
        <p className="opacity-90 mx-auto text-center text-md md:text-xl font-medium tracking-tight text-primary/80">
          Embark on your dream adventure with just a few simple details.
          <br />
          <span className="bg-gradient-to-b text-2xl from-blue-400 to-blue-700 bg-clip-text text-center text-transparent">
            TravelKaro
          </span>{' '}
          will curate a personalized itinerary, crafted to match your unique preferences!
        </p>
      </div>

      <div className="form mt-14 flex flex-col gap-16 md:gap-20 ">
        <div className="place">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            Where do you want to Explore? 🏖️
          </h2>
          <Input
            className="text-center border-2 border-primary rounded-lg shadow-sm focus:ring-primary"
            placeholder="Enter a City"
            name="location"
            onChange={(e) => handleInputChange('location', e.target.value)}
          />
        </div>

        <div className="day">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            How long is your Trip? 🕜
          </h2>
          <Input
            className="text-center border-2 border-primary rounded-lg shadow-sm focus:ring-primary"
            placeholder="Ex: 2"
            type="number"
            min="1"
            max="5"
            name="noOfDays"
            required
            onChange={(e) => handleInputChange('noOfDays', e.target.value)}
          />
        </div>

        <div className="budget">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            What is your Budget? 💳
          </h2>
          <div className="options grid grid-cols-1 gap-5 md:grid-cols-3">
            {SelectBudgetOptions.map((item) => (
              <div
                key={item.id}
                onClick={() => handleInputChange('Budget', item.title)}
                className={`option cursor-pointer p-4 h-32 flex items-center justify-center flex-col border rounded-lg hover:scale-110
                  ${formData.Budget === item.title ? 'border-2 border-primary/80 bg-primary/10' : ''}`}
              >
                <h3 className="font-bold text-[15px] md:font-[18px]">
                  {item.icon}{' '}
                  <span>{item.title}</span>
                </h3>
                <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="people">
          <h2 className="font-semibold text-lg md:text-xl mb-3 ">
            Who are you traveling with? 🚗
          </h2>
          <div className="options grid grid-cols-1 gap-5 md:grid-cols-3">
            {SelectNoOfPersons.map((item) => (
              <div
                key={item.id}
                onClick={() => handleInputChange('People', item.no)}
                className={`option cursor-pointer p-4 h-32 flex items-center justify-center flex-col border rounded-lg hover:scale-110
                  ${formData.People === item.no ? 'border-2 border-primary/80 bg-primary/10' : ''}`}
              >
                <h3 className="font-bold text-[15px] md:font-[18px]">
                  {item.icon}{' '}
                  <span>{item.title}</span>
                </h3>
                <p className="bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="create-trip-btn w-full flex items-center justify-center h-32">
          <Button disabled={isLoading} onClick={generateTrip}>
            {isLoading ? (
              <AiOutlineLoading3Quarters className="h-6 w-6 animate-spin" />
            ) : (
              "Let's Go 🌏"
            )}
          </Button>
        </div>
      </div>
    </div>

  );
}

export default CreateTrip;
