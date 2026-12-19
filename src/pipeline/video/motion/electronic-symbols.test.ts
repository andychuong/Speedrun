import { describe, expect, it } from "vitest";
import { renderDiagram } from "./diagram.ts";
import { symbol } from "./diagram-symbol-schema.ts";
import { diagramSymbol } from "./diagram-symbols.ts";
import {
  CIRCUIT_SCALE,
  circuitLoop,
  electronicSymbols,
  inputPin,
  parallelBranches,
} from "./electronic-symbols.ts";
import { rasterize } from "./frames.ts";
import { diagramScene } from "./scene-schema.ts";

const teal = "#205D61";
const rust = "#C44126";

describe("electronic diagrams", () => {
  it("draws every component pictogram that the schema names", () => {
    for (const name of Object.keys(electronicSymbols)) {
      expect(symbol.safeParse(name).success, name).toBe(true);
      expect(diagramSymbol(symbol.parse(name), teal)).toContain("<path");
    }
  });
  it("lights the loop only while the loop is complete", () => {
    const loop = ["resistor", "led"] as const;
    const on = circuitLoop({ loop: [...loop], state: "on" }, teal);
    const open = circuitLoop({ loop: [...loop], state: "open" }, teal);
    expect(on).toContain(`fill="${teal}"`);
    expect(on).toContain("M-112 62H112");
    expect(open).not.toContain(`fill="${teal}"`);
    expect(open).not.toContain("M-112 62H112");
    expect(open).toContain(rust);
  });
  it("keeps the first branch lit when the second branch is removed", () => {
    const branches = ["lamp", "lamp"] as const;
    const lit = (state: "plain" | "on" | "open") =>
      parallelBranches({ branches: [...branches], state }, teal).split(`fill="${teal}"`).length - 1;
    expect([lit("plain"), lit("on"), lit("open")]).toEqual([0, 2, 1]);
    expect(parallelBranches({ branches: [...branches], state: "open" }, teal)).toContain(rust);
    expect(symbol.safeParse({ branches: ["lamp"], state: "on" }).success).toBe(false);
  });
  it("marks an overloaded part without showing a flowing current", () => {
    const bare = circuitLoop({ loop: ["led"], state: "overload" }, teal);
    expect(bare).toContain(`fill="${rust}"`);
    expect(bare).not.toContain(`stroke="${teal}"`);
  });
  it("spaces up to three parts evenly along the top wire", () => {
    const three = circuitLoop({ loop: ["lamp", "lamp", "motor"], state: "on" }, teal);
    const centers = Array.from(three.matchAll(/translate\((-?[\d.]+) -56\)/g), (m) => Number(m[1]));
    expect(centers).toHaveLength(3);
    expect((centers[1] ?? 0) - (centers[0] ?? 0)).toBeCloseTo(
      (centers[2] ?? 0) - (centers[1] ?? 0),
    );
    expect(symbol.safeParse({ loop: [], state: "on" }).success).toBe(false);
    expect(symbol.safeParse({ loop: ["lamp", "lamp", "lamp", "lamp"], state: "on" }).success).toBe(
      false,
    );
  });
  it("reads the pin from the resistor until the button drives it", () => {
    const reading = (svg: string) => /<circle cx="34" cy="0" r="10" fill="([^"]+)"/.exec(svg)?.[1];
    expect(reading(inputPin({ pin: "pullUp", button: "released" }, teal))).toBe(teal);
    expect(reading(inputPin({ pin: "pullUp", button: "pressed" }, teal))).toBe("#fff");
    expect(reading(inputPin({ pin: "pullDown", button: "released" }, teal))).toBe("#fff");
    expect(reading(inputPin({ pin: "pullDown", button: "pressed" }, teal))).toBe(teal);
  });
  it("shows an unknown reading only for a released floating pin", () => {
    const unknown = (svg: string) => svg.includes(`stroke="${rust}"`);
    expect(unknown(inputPin({ pin: "floating", button: "released" }, teal))).toBe(true);
    expect(unknown(inputPin({ pin: "floating", button: "pressed" }, teal))).toBe(false);
    expect(unknown(inputPin({ pin: "pullUp", button: "released" }, teal))).toBe(false);
  });
  it("renders a closed loop beside an open one in a comparison", async () => {
    const scene = diagramScene.parse({
      kind: "diagram",
      board: {
        title: "Closed circuit",
        left: {
          label: "Complete loop",
          symbol: { loop: ["resistor", "led"], state: "on" },
          terms: ["flows"],
        },
        right: {
          label: "Wire removed",
          symbol: { loop: ["resistor", "led"], state: "open" },
          terms: ["stops"],
        },
        link: "contrast",
      },
      change: { kind: "showRight", word: 4 },
    });
    const image = await rasterize(renderDiagram(scene, 0.8, { changeSeconds: 1 }), 2);
    const sample = (x: number, y: number) => {
      const i = (y * 2560 + x) * 3;
      return [...image.subarray(i, i + 3)];
    };
    const bottom = Math.round((399 + 62 * CIRCUIT_SCALE) * 2);
    expect(sample(620, bottom)).not.toEqual([255, 255, 255]);
    expect(sample(1940, bottom)).toEqual([255, 255, 255]);
  });
});
