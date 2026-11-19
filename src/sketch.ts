// Mirrors the Relay's src/sketch.ts (intentional duplicate, same reasoning as
// types.ts: the two services deploy independently). Only the input shape is
// shared here — this receiver never actually draws anything (see mcp.ts);
// there's no rate limiting or storage to duplicate.

import { z } from "zod";

export const SKETCH_PALETTE = {
  yellow: "#FFD54A",
  cyan: "#7FE7FF",
  pink: "#FF9BD2",
  red: "#FF5A8A",
  green: "#8CF29A",
  lime: "#D6F04A",
  purple: "#A497FF",
  white: "#FFFFFF",
} as const;

type SketchColorName = keyof typeof SKETCH_PALETTE;

export const sketchInputSchema = z
  .object({
    strokes: z
      .array(
        z.object({
          color: z.enum(Object.keys(SKETCH_PALETTE) as [SketchColorName, ...SketchColorName[]]),
          width: z.number().int().min(2).max(20),
          points: z.array(z.tuple([z.number().min(0).max(255), z.number().min(0).max(255)])).min(2).max(300),
        })
      )
      .min(1)
      .max(50),
    message: z.string().max(200).optional(),
  })
  .strict();
