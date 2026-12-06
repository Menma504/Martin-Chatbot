const lights = [
  [42, 86, "#D9B56D"], [57, 94, "#B8323E"], [72, 97, "#F5F7FA"], [91, 92, "#D9B56D"],
  [32, 121, "#B8323E"], [49, 128, "#D9B56D"], [69, 132, "#F5F7FA"], [88, 125, "#B8323E"],
  [22, 158, "#D9B56D"], [42, 165, "#F5F7FA"], [62, 169, "#B8323E"], [81, 164, "#D9B56D"],
  [18, 194, "#B8323E"], [40, 201, "#D9B56D"], [66, 202, "#F5F7FA"], [91, 193, "#B8323E"],
];

export default function ChristmasTree({ side }) {
  return (
    <svg
      className={`christmas-tree christmas-tree-${side}`}
      viewBox="0 0 150 250"
      role="presentation"
      aria-hidden="true"
    >
      <path d="M75 5 80 17 93 18 83 26 86 39 75 32 64 39 67 26 57 18 70 17Z" className="tree-star" />
      <path d="M75 31 111 82H96L124 117H105L136 155H89V217H61V155H14L45 117H26L54 82H39Z" className="tree-shape" />
      <path d="M51 83Q70 98 105 85M39 119Q70 137 117 121M27 157Q72 179 128 157M20 194Q74 217 136 193" className="tree-garland" />
      <path d="M75 217V235M61 235H89" className="tree-trunk" />
      {lights.map(([cx, cy, color], index) => (
        <circle
          className="tree-light"
          cx={cx}
          cy={cy}
          fill={color}
          key={`${cx}-${cy}`}
          r={index % 4 === 0 ? 2.4 : 1.8}
          style={{ "--twinkle-delay": `${index * -0.23}s` }}
        />
      ))}
      <circle cx="74" cy="72" r="3.1" className="tree-ornament tree-ornament-red" />
      <circle cx="47" cy="107" r="3.4" className="tree-ornament tree-ornament-gold" />
      <circle cx="94" cy="111" r="3.2" className="tree-ornament tree-ornament-red" />
      <circle cx="71" cy="145" r="3.6" className="tree-ornament tree-ornament-gold" />
      <circle cx="111" cy="148" r="3" className="tree-ornament tree-ornament-red" />
      <circle cx="39" cy="180" r="3.1" className="tree-ornament tree-ornament-red" />
      <circle cx="91" cy="184" r="3.5" className="tree-ornament tree-ornament-gold" />
    </svg>
  );
}
