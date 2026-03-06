import { FighterJet } from "./FighterJet";

interface JetPath {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface JetFormationProps {
  lead: JetPath;
  wing: JetPath;
  jetsStart?: number;
  jetsEnd?: number;
}

export const JetFormation: React.FC<JetFormationProps> = ({
  lead,
  wing,
  jetsStart,
  jetsEnd,
}) => {
  return (
    <g>
      {/* Wingman renders first (behind) */}
      <FighterJet
        startX={wing.startX}
        startY={wing.startY}
        endX={wing.endX}
        endY={wing.endY}
        jetsStart={jetsStart}
        jetsEnd={jetsEnd}
      />
      {/* Lead on top */}
      <FighterJet
        startX={lead.startX}
        startY={lead.startY}
        endX={lead.endX}
        endY={lead.endY}
        jetsStart={jetsStart}
        jetsEnd={jetsEnd}
      />
    </g>
  );
};
