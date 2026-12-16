# Widget Definitions for the Page Editor

How a widget presents itself in the admin's page editor: its picture in the widget picker, its icon
in the widget list, its picker group, a "New" or "Update" badge and a Pro lock. Read it before you
add or change a widget definition in a theme's `widget-config-definitions.json` (core widgets) or
in an extension's (extension widgets).

The build-time `config.json` of a widget is something else: it tells the app, not the admin, how to
lay out the widget. See [libraries/engage/page/widgets/README.md](../libraries/engage/page/widgets/README.md).

## The keys

An entry of `widget-config-definitions.json` may carry these optional keys next to `id`, `name`,
`description` and `widgetConfigInputs`:

| Key | Value | Effect | For |
| --- | --- | --- | --- |
| `artwork.illustration` | Inline SVG, any viewBox with ratio 160:96, e.g. `0 0 160 96` | Picture on the widget's card in the picker | all widgets |
| `artwork.icon` | Inline SVG, any square viewBox, e.g. `0 0 24 24` | Icon of the widget in the page's widget list, when the widget has no image, video or label to show | all widgets |
| `group` | `media`, `products`, `text` or `more` | Picker tab and section | core widgets; extension widgets always appear in their extension's section |
| `marker` | `{ "variant": "new" \| "update", "until": "YYYY-MM-DD" }` | "New" or "Update" badge until the date or until the user has seen it | all widgets |
| `requiredEntitlement` | Entitlement code, e.g. `DesignPro` | Locks the widget for merchants without the entitlement | all widgets |

- A missing or invalid value falls back to the default, e.g. a puzzle piece for the artwork of
  extension widgets. `illustration` and `icon` count on their own: an invalid icon doesn't drop a
  valid illustration.
- `marker.until` is exclusive: the badge shows until the end of the day before, in UTC. A new
  `until` shows the badge again to users who saw the previous one.
- The upload doesn't check these keys, so check them yourself against the rules below.

## Example

```json
{
  "id": "Notice",
  "name": { "en-us": "Notice" },
  "description": { "en-us": "A short notice with a button." },
  "artwork": {
    "illustration": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 96'><rect x='12.75' y='20.75' width='134.5' height='54.5' rx='6' fill='none' stroke='#000' stroke-opacity='.3' stroke-width='1.5'/><rect x='24' y='34' width='72' height='6' rx='3' fill='#000' fill-opacity='.4'/><rect x='24' y='46' width='52' height='4' rx='2' fill='#000' fill-opacity='.4'/><rect x='104' y='38' width='32' height='12' rx='6' fill='#000' fill-opacity='.6'/></svg>",
    "icon": "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><rect x='3' y='7' width='18' height='10' rx='5' fill='#000' fill-opacity='.25'/><circle cx='8' cy='12' r='2' fill='#000' fill-opacity='.6'/><rect x='12' y='11' width='6' height='2' rx='1' fill='#000' fill-opacity='.6'/></svg>"
  },
  "marker": { "variant": "new", "until": "2027-03-01" },
  "widgetConfigInputs": []
}
```

The SVG is a JSON string, so use single quotes for its attributes.

## Valid artwork

- A non-empty string of SVG markup with an `<svg>` root.
- A `viewBox` with the ratio 160:96 for illustrations and 1:1 for icons (±0.01).
- Shapes only: scripts, event handlers, external links and embedded images are removed, so don't
  rely on bitmaps or fonts.

## Drawing recommendations

None of these are checked. They make the art sit well next to the core widgets, whose grey cards
and Material Outlined symbols are the reference. They apply to people and to AI agents drawing art.

- **Draw in one color, `#000`, and shade with `fill-opacity` and `stroke-opacity`.** These values
  give the greys of the core illustrations:
  - outlines of cards and images at 0.3 (1.5 px lines);
  - chevrons and arrows at 0.5 (1.5 px lines);
  - text bars and image content at 0.4;
  - soft areas that hold other shapes at 0.15;
  - one or two accents, e.g. a button or the active item, at 0.6.
- **Show text as rounded bars** 3–6 px high, not as real text, which wouldn't be translated.
- **Keep it schematic:** the widget's layout at a glance, not a screenshot. Leave about 12 px to
  the edges of the illustration.
- **Icons:** draw like a Material Outlined symbol (2 px lines, small corner radius) in `#000` at
  0.6 opacity. A fitting Material symbol works as is.
- **Keep the markup small.** Core illustrations stay under 1 KB.
- **Use colors only when they matter**, e.g. for a brand mark. They show as drawn.
- **Badges:** pick an end date a few weeks to a few months ahead.

## Trying it

Upload the extension (or deploy the theme) to a test shop and open its page editor.
