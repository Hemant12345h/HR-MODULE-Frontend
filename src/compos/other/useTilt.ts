"use client";
import { useState } from "react";

export default function useTilt() {
  const [tiltStyle, setTiltStyle] = useState({});

  const onMove = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;       
    const y = e.clientY - rect.top;

    const midX = rect.width / 2;
    const midY = rect.height / 2;

    const rotateX = ((y - midY) / 20) * -1; 
    const rotateY = (x - midX) / 20;

    setTiltStyle({
      transform: `
        perspective(700px)
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        translateY(-6px)
      `,
    });
  };

  const onLeave = () => {
    setTiltStyle({
      transform: `
        perspective(700px)
        rotateX(0deg)
        rotateY(0deg)
        translateY(0)
      `,
      transition: "transform 0.35s ease",
    });
  };

  return { tiltStyle, onMove, onLeave };
}
