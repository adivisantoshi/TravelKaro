import { PROMPT } from "@/components/constants/Options"; 

export const chatSession = {
  sendMessage: async (prompt) => {
    // Refined Regex to Align with Prompt Structure
    const matches = {
      location: prompt.match(/Location:\s*([\w\s]+?)\s*(?=for|with)/i)?.[1]?.trim() || "Unknown Location",
      noOfDays: parseInt(prompt.match(/no of days:\s*(\d+)/i)?.[1]) || 3,
      People: prompt.match(/no of People or group:\s*(.+?)\s*(?=with|for|;|$)/i)?.[1]?.trim() || "Unknown Group",
      Budget: prompt.match(/Budget:\s*(\w+)/i)?.[1]?.trim() || "Medium",
    };

    // Improved Itinerary Generation
    const activities = [
      "Visit a popular landmark",
      "Explore local cuisine",
      "Enjoy a guided tour",
      "Discover cultural sites",
      "Relax at a scenic spot",
    ];

    const generatedTrip = {
      location: matches.location,
      noOfDays: matches.noOfDays,
      People: matches.People,
      Budget: matches.Budget,
      Itinerary: Array.from({ length: matches.noOfDays }, (_, i) =>
        `Day ${i + 1}: ${activities[i % activities.length]} in ${matches.location}`
      ),
    };

    return {
      response: {
        text: () => JSON.stringify(generatedTrip),
      },
    };
  },
};
