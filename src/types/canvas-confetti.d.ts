declare module "canvas-confetti" {
  type Origin = {
    x?: number;
    y?: number;
  };

  type ConfettiOptions = {
    particleCount?: number;
    spread?: number;
    origin?: Origin;
    colors?: string[];
  };

  const confetti: (options?: ConfettiOptions) => void;

  export default confetti;
}
