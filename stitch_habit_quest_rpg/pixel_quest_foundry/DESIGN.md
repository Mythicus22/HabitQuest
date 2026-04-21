# Design System: Pixel Quest

## 1. Overview & Creative North Star
**Creative North Star: "The Tactile Quest Log"**

This design system eschews the flat, sterile nature of modern SaaS interfaces in favor of a "Tactile Quest Log" aesthetic. It captures the nostalgic charm of 16-bit RPGs—think *Chronotrigger* or *Final Fantasy VI*—while maintaining the sophisticated usability of a high-end desktop application. 

We break the "standard template" look by utilizing **intentional blockiness** and **asymmetric layering**. Rather than thin lines and rounded corners, we embrace the "staircase" geometry of pixel art. The layout is designed to feel like a physical artifact: a parchment scroll or a heavy stone slate where elements overlap and stack, creating a sense of history and weight.

## 2. Colors & Surface Logic

Our palette balances "Old World" parchment with "New World" arcade vibrancy.

### The "No-Line" Rule
Traditional 1px borders are strictly prohibited for sectioning. To define a "Quest Card" or a "Sidebar," you must use background shifts. For example, a `surface-container-low` inventory slot sitting atop a `surface` parchment background. The transition is the boundary.

### Surface Hierarchy & Nesting
Treat the UI as a series of stacked tiles.
*   **Base Layer:** `surface` (#fdffda) – The main parchment "tabletop."
*   **Nesting Level 1:** `surface-container` (#f6f3eb) – Used for primary content areas.
*   **Nesting Level 2:** `surface-container-high` (#f0eee5) – Used for interactive modules like "Habit Slates."

### The "Chunky Shading" Rule
Instead of gradients or shadows for depth, use the "Step-Down" method. A primary CTA should use `primary` (#00734e) for the face and a 4px offset of `primary_dim` (#006544) on the bottom and right edges to simulate a physical, pressed plastic button.

### Signature Textures
While the UI is primarily flat, use a "Dithered Gradient" (a pixelated transition) between `primary` and `primary_container` for hero headers to provide that signature 16-bit "atmospheric fog" look.

## 3. Typography

The typography strategy relies on a high-contrast tension between "Fantasy Display" and "Modern Clarity."

*   **Display & Headlines (Space Grotesk):** While the system supports pixel fonts for game elements, we use **Space Grotesk** for our primary Headlines (`headline-lg` to `headline-sm`). Its idiosyncratic, geometric curves mimic the technical limitations of early digital fonts but remain legible at large scales.
*   **The Narrative Voice (Pixel Elements):** Use pixel-style fonts (like *Press Start 2P*) exclusively for "Game Meta" data: Level numbers, HP bars, and "Inventory Full" alerts.
*   **The Logbook (Public Sans):** All Body text (`body-lg` to `body-sm`) uses **Public Sans**. It provides a neutral, grounding counterpoint to the whimsical headlines, ensuring that long habit descriptions remain readable.

## 4. Elevation & Depth: Tonal Layering

We do not use standard Z-index shadows. Depth is communicated through **Tonal Layering** and **Geometry**.

*   **The Layering Principle:** To "lift" a component, move it one step up the surface-container scale. A card on `surface-container-low` becomes "active" by shifting to `surface-container-lowest`.
*   **Ambient "Pixel" Shadows:** When a floating modal is required (e.g., a Level Up reward), use a large, 0-blur shadow. Instead of a soft glow, use a 4px or 8px offset using `on_surface` at 10% opacity. This mimics the "shadow" cast by a sprite on a background.
*   **The "Ghost Border" Fallback:** If a separator is required, use the `outline_variant` (#bbb9b3) at 20% opacity. It should feel like a faint crease in the parchment, not a digital line.

## 5. Components

### Buttons (Chunky UI)
*   **Primary:** A solid block of `primary` (#00734e). Shape is strictly rectangular (`0px` radius). On hover, the button shifts down 2px and right 2px to simulate being "pressed."
*   **Secondary:** `secondary_container` (#ffca51). Used for "Dailies" or "Inventory" actions.
*   **State:** Disabled buttons use `surface-dim` with `on-surface-variant` text.

### Habits & To-Do Cards
*   **Structure:** No dividers. Separate tasks using `surface-container-low` backgrounds with a 16px vertical gap.
*   **Progress Bars:** Use a "Segmented" approach. Instead of a smooth bar, the progress bar should be divided into distinct pixel blocks using `tertiary` (#006b99).

### Inventory Slots (Selection Chips)
*   Small squares with `0px` border-radius. Unselected slots use `surface-container-highest`. Selected slots use a `secondary` thick 4px inner-stroke.

### Input Fields
*   **The "Inset" Look:** Use `surface-container-lowest` (#ffffff) for the input background to make it look "carved into" the parchment. The label should be `label-md` in `on-surface-variant`.

## 6. Do's and Don'ts

### Do:
*   **Use Asymmetry:** Place the "Level" stats slightly off-center from the "Habit" list.
*   **Embrace the Grid:** Everything should align to an 8px grid to maintain the pixel-art integrity.
*   **Use Game Terminology:** Always refer to tasks as "Quests," rewards as "Loot," and progress as "XP."

### Don't:
*   **No Rounded Corners:** A `0px` radius is mandatory for all elements. Curves break the 8-bit immersion.
*   **No Soft Shadows:** Avoid the standard "Material" look. If it’s not a hard-edged tonal shift, it doesn't belong.
*   **No Sci-Fi Elements:** Avoid glows, neons, or high-tech jargon. This is a grounded, whimsical RPG, not a space sim.
*   **No Divider Lines:** Never use a 1px line to separate two pieces of content. Use white space or a subtle color shift between `surface-container-low` and `surface-container-high`.