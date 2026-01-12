import React from 'react';

const Hero = () => {
    const images = [
        '/img/3.jpg',
        '/img/5.jpg',
        '/img/7.jpeg',
        '/img/14.jpeg',
        '/img/15.jpeg',
        '/img/16.jpeg',
        '/img/17.jpeg',
        '/img/plato-ñoqui.jpeg',
        '/img/19.jpeg'
    ];

    // Duplicamos la lista suficientes veces para asegurar que llene la pantalla y permita el loop
    // Al ser un marquee continuo, necesitamos al menos 2 sets completos para hacer el loop perfecto
    const marqueeImages = [...images, ...images];

    return (
        <div className="carrusel-container">
            {/* 
               Eliminamos botones de control manual porque un marquee es automático y continuo.
               Si el usuario quiere controles, deberían pausar la animación, pero el marquee clásico es solo visual.
            */}
            <div className="marquee-wrapper">
                <div className="marquee-track">
                    {marqueeImages.map((img, index) => (
                        <div key={index} className="elemento-marquee">
                            <div className="elemento-content">
                                <img
                                    src={img}
                                    alt=""
                                    className="carousel-image"
                                    loading="lazy"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Hero;
