import { z } from "zod";

const pictogram = z.enum([
  "voice",
  "ear",
  "thought",
  "clock",
  "list",
  "speech",
  "boxes",
  "book",
  "money",
  "group",
  "balance",
  "map",
  "train",
  "bag",
  "apple",
  "eye",
  "building",
  "pin",
  "choice",
  "order",
  "waterDrop",
  "matter",
  "atom",
  "nucleus",
  "electronCloud",
  "proton",
  "neutron",
  "electron",
  "battery",
  "resistor",
  "led",
  "diode",
  "capacitor",
  "switch",
  "button",
  "transistor",
  "ground",
  "chip",
  "multimeter",
  "breadboard",
  "solderingIron",
]);
const particleCount = z.int().min(0).max(12);
const protons = particleCount.min(1);
export const symbol = z.union([
  pictogram,
  z.strictObject({
    particle: z.enum(["proton", "neutron", "electron"]),
    misplaced: z.boolean(),
  }),
  z.strictObject({ protons, neutrons: particleCount }),
  z.strictObject({ protons, electrons: particleCount }),
  z.strictObject({
    loop: z
      .array(z.enum(["resistor", "led", "lamp", "motor"]))
      .min(1)
      .max(3),
    state: z.enum(["plain", "on", "open", "overload"]),
  }),
  z.strictObject({
    branches: z.array(z.enum(["resistor", "led", "lamp", "motor"])).length(2),
    state: z.enum(["plain", "on", "open"]),
  }),
  z.strictObject({
    pin: z.enum(["pullUp", "pullDown", "floating"]),
    button: z.enum(["released", "pressed"]),
  }),
]);
export type DiagramSymbol = z.infer<typeof symbol>;
