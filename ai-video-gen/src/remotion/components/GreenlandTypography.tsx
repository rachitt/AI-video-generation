import { useCurrentFrame } from "remotion";
import { GL_TIMING as T } from "../lib/greenlandTokens";

function smoothStep(t: number): number {
  return t * t * (3 - 2 * t);
}

function fadeInOut(
  frame: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number,
): number {
  if (frame < inStart) return 0;
  if (frame < inEnd) return smoothStep((frame - inStart) / (inEnd - inStart));
  if (frame < outStart) return 1;
  if (frame < outEnd) return 1 - smoothStep((frame - outStart) / (outEnd - outStart));
  return 0;
}

function slideUp(frame: number, start: number, end: number, dist = 40): number {
  if (frame < start) return dist;
  if (frame > end) return 0;
  return dist * (1 - smoothStep((frame - start) / (end - start)));
}

export const GreenlandTypography: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <></>
  );
};
