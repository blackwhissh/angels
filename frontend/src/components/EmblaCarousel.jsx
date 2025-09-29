import React, { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";

const EmblaCarousel = ({ slides, options }) => {
  // Map the provided options to Embla Carousel's format with fallbacks
  const emblaOptions = {
    loop: options?.loop || false,
    align: options?.align || "start",
    slidesToScroll: options?.slidesToScroll || 1,
    dragFree: options?.dragFree || false,
    breakpoints: {
      "(max-width: 767px)": {
        slidesToShow: options?.breakpoints?.["(max-width: 767px)"]?.slidesToShow || 1,
        slideSpacing: options?.breakpoints?.["(max-width: 767px)"]?.slideSpacing || 10,
      },
      "(min-width: 768px)": {
        slidesToShow: options?.breakpoints?.["(min-width: 768px)"]?.slidesToShow || 3,
        slideSpacing: options?.breakpoints?.["(min-width: 768px)"]?.slideSpacing || 20,
      },
      "(min-width: 1024px)": {
        slidesToShow: options?.breakpoints?.["(min-width: 1024px)"]?.slidesToShow || 3,
        slideSpacing: options?.breakpoints?.["(min-width: 1024px)"]?.slideSpacing || 25,
      },
    },
  };

  // Configure Embla with drag support
  const [emblaRef] = useEmblaCarousel({
    ...emblaOptions,
    dragFree: emblaOptions.dragFree,
    breakpoints: {
      "(max-width: 767px)": {
        slidesToShow: emblaOptions.breakpoints["(max-width: 767px)"].slidesToShow,
        slideSpacing: emblaOptions.breakpoints["(max-width: 767px)"].slideSpacing,
      },
      "(min-width: 768px)": {
        slidesToShow: emblaOptions.breakpoints["(min-width: 768px)"].slidesToShow,
        slideSpacing: emblaOptions.breakpoints["(min-width: 768px)"].slideSpacing,
      },
      "(min-width: 1024px)": {
        slidesToShow: emblaOptions.breakpoints["(min-width: 1024px)"].slidesToShow,
        slideSpacing: emblaOptions.breakpoints["(min-width: 1024px)"].slideSpacing,
      },
    },
  });

  // State to track window width
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1024
  );

  // Update window width on resize
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    // Add resize event listener
    window.addEventListener("resize", handleResize);

    // Cleanup on unmount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Helper function to determine slide styles based on window width
  const getSlideStyles = () => {
    if (windowWidth <= 767) {
      return {
        flex: `0 0 ${100 / emblaOptions.breakpoints["(max-width: 767px)"].slidesToShow}%`,
        paddingRight: `${emblaOptions.breakpoints["(max-width: 767px)"].slideSpacing}px`,
      };
    } else if (windowWidth >= 768 && windowWidth < 1024) {
      return {
        flex: `0 0 ${100 / emblaOptions.breakpoints["(min-width: 768px)"].slidesToShow}%`,
        paddingRight: `${emblaOptions.breakpoints["(min-width: 768px)"].slideSpacing}px`,
      };
    } else {
      return {
        flex: `0 0 ${100 / emblaOptions.breakpoints["(min-width: 1024px)"].slidesToShow}%`,
        paddingRight: `${emblaOptions.breakpoints["(min-width: 1024px)"].slideSpacing}px`,
      };
    }
  };

  return (
    <section className="embla">
      <div className="embla__viewport" ref={emblaRef}>
        <div className="embla__container flex">
          {slides.map((index) => (
            <div
              className="embla__slide flex flex-col gap-4 rounded-lg"
              key={index}
              style={{
                ...getSlideStyles(),
                minWidth: 0,
              }}
            >
              <div
                className="bg-center bg-no-repeat aspect-video bg-cover rounded-xl"
                style={{
                  backgroundImage: `url("${index}.jpg")`,
                }}
              ></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default EmblaCarousel;