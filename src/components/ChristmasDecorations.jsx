import ChristmasTree from "./ChristmasTree.jsx";
import Snowfall from "./Snowfall.jsx";

const lights = Array.from({ length: 22 }, (_, index) => index);

export default function ChristmasDecorations() {
  return (
    <div className="christmas-decorations" aria-hidden="true">
      <div className="christmas-lights">
        {lights.map((light) => (
          <span
            className={`christmas-light christmas-light-${light % 4}`}
            key={light}
            style={{
              "--light-position": `${(light / (lights.length - 1)) * 100}%`,
              "--light-delay": `${(light % 7) * -0.31}s`,
            }}
          />
        ))}
      </div>
      <Snowfall />
      <ChristmasTree side="left" />
      <ChristmasTree side="right" />
    </div>
  );
}
