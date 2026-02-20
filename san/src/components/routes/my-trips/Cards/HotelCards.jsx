import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

function HotelCards({ hotel }) {
    const [tripData, setTripData] = useState(null);

    useEffect(() => {
        const storedTrip = JSON.parse(localStorage.getItem("Trip"));
        if (storedTrip) {
            setTripData(storedTrip);
        }
    }, []);

    const city = tripData?.location;

    return (
        <Link
            className="w-full"
            target="_blank"
            to={`https://www.google.com/maps/search/${hotel.name},${city}`}
        >
            <Card className="border-foreground/20 p-1 h-full flex flex-col gap-3 hover:scale-105 duration-300">
                <div className="img h-full rounded-lg">
                    <img
                        src={hotel.image_url || "/logo.png"} 
                        className="h-80 w-full object-cover"
                        alt="Hotel Image"
                    />
                </div>
                <div className="text-content w-full flex items-center gap-3 justify-between flex-col h-full">
                    <CardHeader className="w-full">
                        <CardTitle className="opacity-90 w-full text-center text-xl font-black text-primary/80 md:text-3xl">
                            {hotel.name}
                        </CardTitle>
                        <CardDescription className="line-clamp-2 tracking-wide opacity-90 w-full text-center text-sm text-primary/80 md:text-md">
                            {hotel.description}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="w-full">
                        <div className="hotel-details">
                            <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide">
                                ⭐ Rating: {hotel.rating}
                            </span> <br />
                            <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide">
                                💵 Price: {hotel.price}
                            </span> <br />
                            <span className="font-medium text-primary/80 opacity-90 text-sm md:text-base tracking-wide line-clamp-1">
                                📍 Location: {hotel.address}
                            </span>
                        </div>
                    </CardContent>
                </div>
            </Card>
        </Link>
    );
}

export default HotelCards;
