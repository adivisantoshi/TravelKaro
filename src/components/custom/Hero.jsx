import React, { useContext } from "react";
import { Button } from "../ui/button";
import { Link } from "react-router-dom";
import { LogInContext } from "@/Context/LogInContext/Login.jsx";
import Marquee from "../ui/marquee";

function Hero({ heroRef }) {
  const { signUp, isAuthenticated } = useContext(LogInContext);

  const images = [
    { name: "ARAKU-VALLEY", src: "/hero/ARAKU-VALLEY.jpg", link: "https://www.holidify.com/places/araku-valley/" },
    { name: "Visakhapatnam", src: "/hero/VIZAG.jpg", link: "https://www.holidify.com/places/visakhapatnam/" },
    { name: "Colosseum", src: "/hero/AMARAVATHI.jpg", link: "https://www.holidify.com/places/amaravathi/" },
    { name: "Tirupati", src: "/hero/TIRUPATI.jpg", link: "https://www.holidify.com/places/tirupati/" },
    { name: "ANANTAPUR", src: "/hero/ANANTAPUR.jpg", link: "https://www.holidify.com/places/anantapur/" },
    { name: "KURNOOL", src: "/hero/KURNOOL.jpg", link: "https://www.holidify.com/places/kurnool/" },
    { name: "RAJAHAMUNDRY", src: "/hero/RAJAHAMUNDRY.jpg", link: "https://www.holidify.com/places/rajahamundry/" },
    { name: "LEPAKSHI", src: "/hero/LEPAKSHI.jpg", link: "https://www.holidify.com/places/lepakshi/" },
    { name: "SRISAILAM", src: "/hero/SRISAILAM.jpg", link: "https://www.holidify.com/places/srisailam/" },
    { name: "BZA", src: "/hero/bza.jpg", link: "https://www.holidify.com/places/vijayawada/" },
    { name: "SKLH", src: "/hero/sklh.jpg", link: "https://www.holidify.com/places/srikalahasti/" },
    { name: "KAKINADA", src: "/hero/KAKINADA.jpg", link: "https://www.holidify.com/places/kakinada/" },
    { name: "ANNAVARAM", src: "/hero/ANNAVARAM.jpg", link: "https://www.holidify.com/places/annavaram/" },
  ];

  const first = images.slice(0, images.length / 2);
  const second = images.slice(images.length / 2);

  return (
    
    <div ref={heroRef} className="flex items-center flex-col text-center justify-center min-h-screen py-10">
      <div className="text px-10 md:px-40 flex flex-col items-center justify-center gap-4">
        <div className="heading p-2 md:py-5">
          <h1 className="font-black text-3xl md:text-5xl bg-gradient-to-b from-primary/90 to-primary/60 bg-clip-text text-transparent">
            Embark on Electrifying <br /> Adventures with
          </h1>
          <h1 className="font-black text-5xl md:text-9xl bg-gradient-to-b from-blue-400 to-blue-700 bg-clip-text text-center text-transparent pb-4">
            TravelKaro
          </h1>
        </div>
        <div className="desc">
          <h5 className="opacity-90 mx-auto text-center text-lg font-medium tracking-tight text-primary/80 md:text-xl">
            Your trusted trip planner and adventure guide.
          </h5>
        </div>

        {/* Signup Button Integration */}
        <div className="buttons flex flex-col gap-3 md:flex-row">
          {isAuthenticated ? (
            <Link to="/plan-a-trip">
              <Button>Let&apos;s Make Another Trip</Button>
            </Link>
          ) : (
            <Button onClick={signUp}>Plan a Trip, It&apos;s Free</Button>
          )}

        </div>

        <div className="marquee relative flex w-[75vw] flex-col items-center justify-center overflow-hidden rounded-lg bg-background">
          <Marquee reverse pauseOnHover className="[--duration:60s]">
            {second.map((item, index) => (
              <Link
                key={index}
                to={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="img cursor-pointer border hover:border-foreground transition-all overflow-hidden rounded-md w-[200px] md:w-[250px]"
              >
                <img
                  src={item.src}
                  alt={item.name}
                  className="h-full hover:scale-110 duration-300"
                  loading="lazy"
                  role="presentation"
                  fetchPriority="high"
                />
              </Link>
            ))}
          </Marquee>

          <Marquee pauseOnHover className="[--duration:60s]">
            {first.map((item, index) => (
              <Link
                key={index}
                to={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="img cursor-pointer border hover:border-foreground transition-all overflow-hidden rounded-md w-[200px] md:w-[250px]"
              >
                <img
                  src={item.src}
                  alt={item.name}
                  className="h-full hover:scale-110 duration-300"
                  loading="lazy"
                  role="presentation"
                  fetchPriority="high"
                />
              </Link>
            ))}
          </Marquee>

          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-white dark:from-background"></div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-white dark:from-background"></div>
        </div>
      </div>
    </div>
  );
}

export default Hero;
