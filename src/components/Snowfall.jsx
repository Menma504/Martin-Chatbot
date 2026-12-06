const snowflakes = [
  { left: 3, size: 3, duration: 10, delay: 7, drift: 28, opacity: 0.58 },
  { left: 8, size: 2, duration: 13, delay: 2, drift: -22, opacity: 0.38 },
  { left: 14, size: 4, duration: 11, delay: 9, drift: 34, opacity: 0.62 },
  { left: 20, size: 2, duration: 14, delay: 4, drift: -18, opacity: 0.42 },
  { left: 26, size: 3, duration: 9, delay: 6, drift: 24, opacity: 0.5 },
  { left: 31, size: 2, duration: 12, delay: 1, drift: -30, opacity: 0.35 },
  { left: 37, size: 4, duration: 13, delay: 8, drift: 20, opacity: 0.6 },
  { left: 43, size: 2, duration: 10, delay: 3, drift: -26, opacity: 0.4 },
  { left: 49, size: 3, duration: 15, delay: 10, drift: 32, opacity: 0.55 },
  { left: 55, size: 2, duration: 11, delay: 5, drift: -20, opacity: 0.36 },
  { left: 61, size: 4, duration: 12, delay: 0, drift: 26, opacity: 0.6 },
  { left: 67, size: 2, duration: 14, delay: 7, drift: -34, opacity: 0.42 },
  { left: 73, size: 3, duration: 9, delay: 2, drift: 22, opacity: 0.52 },
  { left: 79, size: 2, duration: 13, delay: 9, drift: -24, opacity: 0.38 },
  { left: 85, size: 4, duration: 11, delay: 4, drift: 30, opacity: 0.58 },
  { left: 91, size: 2, duration: 15, delay: 6, drift: -20, opacity: 0.4 },
  { left: 96, size: 3, duration: 10, delay: 1, drift: 25, opacity: 0.5 },
];

export default function Snowfall() {
  return (
    <div className="holiday-snowfall" aria-hidden="true">
      {snowflakes.map((flake, index) => (
        <span
          className="snowflake"
          key={index}
          style={{
            "--snow-x": `${flake.left}%`,
            "--snow-size": `${flake.size}px`,
            "--snow-duration": `${flake.duration}s`,
            "--snow-delay": `-${flake.delay}s`,
            "--snow-drift": `${flake.drift}px`,
            "--snow-opacity": flake.opacity,
          }}
        />
      ))}
    </div>
  );
}
