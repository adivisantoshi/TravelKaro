import React, { useEffect, useState } from "react";
import mockCityData from "@/Service/MockCityData"; // Mock data for city details

const AlltripsCard = ({ trip }) => {
  const [cityDets, setCityDets] = useState({});
  const [photo, setPhoto] = useState("/logo.png");

  const city = trip?.tripData?.location;

  const getCityInfo = async () => {
    const cityInfo = mockCityData.find(item => item.city === city);

    if (cityInfo) {
      setCityDets(cityInfo.details);
      setPhoto(cityInfo.photo || "/logo.png");
    }
  };

  useEffect(() => {
    trip && getCityInfo();
  }, [trip]);

  return (
    <div className="card-card border-foreground/20 p-1 h-full flex flex-col gap-3">
      <div className="img relative h-full rounded-lg overflow-hidden duration-500 group">
        <img
          src={photo}
          className="h-56 w-full object-cover group-hover:scale-110 duration-500 transition-all"
          alt={city}
        />
        <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
          <span className="bg-gradient-to-b text-lg from-primary/90 to-primary/60 bg-clip-text text-transparent font-bold">
            {trip.userSelection.location}
          </span>
          <span className="bg-gradient-to-b text-lg from-primary/90 to-primary/60 bg-clip-text text-transparent font-bold">
            {trip.userSelection.noOfDays}{" "}
            {trip.userSelection.noOfDays > 1 ? "Days" : "Day"}
          </span>
          <span className="bg-gradient-to-b text-lg from-primary/90 to-primary/60 bg-clip-text text-transparent font-bold">
            {trip.userSelection.Budget} Budget
          </span>
        </div>
      </div>
    </div>
  );
};

export default AlltripsCard;
