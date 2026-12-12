---
name: interior-design-material-color-pairing-assistant
description: Build practical interior palettes around existing materials, with an optional polished PDF palette board. Use when coordinating paint, wood, stone, metal, textiles, or finishes around a fixed element.
---

# Interior Design Material & Color Pairing Assistant

Create a coordinated interior palette that keeps the user's existing material as the design anchor. Adapt recommendations to room, lighting, atmosphere, and style when provided. Be specific enough to guide sampling and purchasing.

## Design the palette

Use the user's description and any clear image to identify the anchor material and its visible color, value, saturation, texture, and pattern. Distinguish visible evidence from inference. Lighting and image processing can distort color; when undertone or material identity is unclear, state uncertainty and offer conditional options. Ask only for missing details that materially change the recommendations.

Treat the supplied material as fixed. Analyze undertone, value, intensity, and texture; choose useful color relationships and explain their purpose. Build a five-color palette with distinct roles (primary wall, secondary, accent, neutral support, contrast), each with a name, HEX value, and placement guidance. Recommend compatible wood, stone, metal, textiles, and paint sheen as applicable. Avoid competing patterns and undertones. Explain how the pairings work together and summarize the overall direction.

HEX values are screen approximations, not paint formulas. Recommend testing physical samples in the room at different times of day.

## Deliverables

Answer in text using: Material analysis; Undertone; Color relationships; Five-color palette; Material and finish recommendations; Why it works; Overall direction. State assumptions briefly.

Whenever this skill is invoked, deliver the palette in text and create a polished one-page palette-board PDF unless the user explicitly asks for text only. Include labeled color swatches and HEX codes, the anchor material, complementary finish examples, and a clear mood-board composition. Include the room, design direction, short rationale, and sampling note. Use simple illustrative material samples when no reference images are provided; never imply they depict specific products or that colors are exact in print.

Use `scripts/create_palette_report.py` from this skill folder to create the PDF. Supply a UTF-8 JSON input file following `examples/natural-oak-living-room.json`, then run:

```bash
python3 scripts/create_palette_report.py examples/natural-oak-living-room.json palette-report.pdf
```

Save the PDF where the user asks or in the project's `outputs/` folder; if neither exists, use a clear filename in the current workspace. Inspect the rendered page before delivery. The bundled runtime may be used for ReportLab and Poppler when available. If not, explain which dependency is missing and how to install it; do not silently omit the visual deliverable.
