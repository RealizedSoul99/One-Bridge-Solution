import React, { useState } from 'react';

const ANIMATED_BRIDGE_URL =
  '/assets/aistudio/Animated_Bridge_Background_less_moving_particles_86ad29c3.html';

export const CinematicHeroBackdrop: React.FC = () => {
  const [frameLoaded, setFrameLoaded] = useState(false);

  return (
    <div className="hero-fixed-bg" aria-hidden="true">
      <img
        src="/assets/aistudio/hero_layer_1.jpg"
        alt=""
        referrerPolicy="no-referrer"
        className="hero-video-vibrant absolute inset-0 w-full h-full object-cover object-center block select-none"
      />

      <iframe
        src={ANIMATED_BRIDGE_URL}
        title="Animated bridge background"
        tabIndex={-1}
        aria-hidden="true"
        loading="eager"
        onLoad={() => setFrameLoaded(true)}
        className={`absolute inset-0 w-full h-full border-0 pointer-events-none block transition-opacity duration-300 ${
          frameLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div className="hero-shade absolute inset-0 pointer-events-none" />
    </div>
  );
};
