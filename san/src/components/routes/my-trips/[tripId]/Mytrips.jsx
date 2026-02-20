import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Locationinfo from '../Elements/Locationinfo';
import Hotels from '../Elements/Hotels';
import Places from '../Elements/Places';
import { useParams } from "react-router-dom";

function Mytrips() {
    const { tripId } = useParams();
    const [trip, setTrip] = useState(null);

    useEffect(() => {
        const storedTrip = JSON.parse(localStorage.getItem("Trip"));
        if (storedTrip && storedTrip.tripId === tripId) {
            setTrip(storedTrip);
        } else {
            toast.error("❌ No trip data found. Please create a trip first.");
        }
    }, [tripId]);

    return (
        <div className='py-2'>
            {trip ? (
                <>
                    <Locationinfo trip={trip} />
                    <Hotels trip={trip} />
                    <Places trip={trip} />
                </>
            ) : (
                <p className="text-center text-lg mt-10">No trip data available.</p>
            )}
        </div>
    );
}

export default Mytrips;
