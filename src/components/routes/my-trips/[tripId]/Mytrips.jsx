import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

function MyTrips() {
    const { tripId } = useParams(); // Extract `tripId` from URL
    const [trip, setTrip] = useState(null);

    useEffect(() => {
        const savedTrip = JSON.parse(localStorage.getItem("Trip"));
        
        if (savedTrip?.tripId === tripId) {
            setTrip(savedTrip);
        } else {
            console.error("❌ Trip not found or ID mismatch.");
        }
    }, [tripId]);

    if (!trip) {
        return <p>❌ No trip found with ID: {tripId}</p>;
    }

    return (
        <div>
            <h1>📍 Destination: {trip.location}</h1>
            <p>🕒 Duration: {trip.noOfDays} Days</p>
            <p>👥 Travelers: {trip.People}</p>
            <p>💰 Budget: {trip.Budget}</p>

            <h2>🗺️ Suggested Itinerary:</h2>
            {trip.itinerary.map((day) => (
                <div key={day.day}>
                    <h3>Day {day.day}</h3>
                    <p>Activities: {day.activities.join(", ")}</p>
                    <p>Dining: {day.dining.join(", ")}</p>
                    <p>Accommodation: {day.accommodation}</p>
                </div>
            ))}

            <p>🚍 Transportation: {trip.transportation}</p>
            <p>💡 Tips: {trip.additional_tips}</p>
        </div>
    );
}

export default MyTrips;
