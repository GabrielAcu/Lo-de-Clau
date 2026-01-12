import React, { useState, useEffect, useRef } from 'react';

const BackgroundVideo = () => {
    const [videoLoaded, setVideoLoaded] = useState(false);
    const videoRef = useRef(null);

    useEffect(() => {
        // Delay video loading slightly to prioritize critical content
        const timer = setTimeout(() => {
            if (videoRef.current) {
                videoRef.current.src = "/fondoFuego2.mp4";
                videoRef.current.load();
            }
        }, 1500); // 1.5 second delay

        return () => clearTimeout(timer);
    }, []);

    const handleCanPlay = () => {
        setVideoLoaded(true);
    };

    return (
        <div className="bg-video-container">
            {/* Fallback / Poster Image */}
            <div
                className={`bg-poster ${videoLoaded ? 'fade-out' : ''}`}
                style={{ backgroundImage: 'url(/img/fondoFuego-poster.jpg)' }}
            />

            {/* Video */}
            <video
                ref={videoRef}
                className={`bg-video-element ${videoLoaded ? 'fade-in' : ''}`}
                autoPlay
                loop
                muted
                playsInline
                preload="none"
                onCanPlay={handleCanPlay}
            />

            {/* Black overlay to ensure text readability if needed, or just relying on video darkness */}
            <div className="bg-overlay"></div>
        </div>
    );
};

export default BackgroundVideo;
