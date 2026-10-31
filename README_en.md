[![Downloads][downloads-shield]][releases]
[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![GitHub Release][releases-shield]][releases]
[![GitHub Activity][commits-shield]][commits]
[![License][license-shield]](LICENSE)
[![Project Maintenance][maintenance-shield]][maintainer]

# EZ Card

🇪🇸 **[Leer en Español](README.md)**

A clean, simple, and highly customizable card for lights or buttons for Home Assistant Lovelace dashboards.

<table>
  <tr>
    <td width="60%" align="center" valign="middle">
      <img src="https://raw.githubusercontent.com/terrizzza/EZ-Card/main/Screenshots/Screenshot_1.png" alt="EZ Card Showcase 1" />
    </td>
    <td width="40%" valign="top">
      <h3>Table of Contents</h3>
      <ol>
        <li><a href="#features">Features</a></li>
        <li><a href="#screenshots">Screenshots</a></li>
        <li><a href="#installation">Installation</a></li>
        <li><a href="#configuration">Configuration</a></li>
        <li><a href="#examples">Examples</a></li>
      </ol>
    </td>
  </tr>
</table>

<a name="features"></a>
## Features

- **Modern Design:** Sleek look with customizable glow effects, outlines, opacity, and background blur. Fully compatible with mobile devices (touch screens) and mouse interaction.
- **Dynamic Interactions:**
  - **Single Click:** Toggle the entity state on/off.
  - **Long Press:** Opens the native configuration panel of the entity, allowing you to control it with the native system.
- **Flexible Layouts:**
  - Default horizontal layout.
  - Optional vertical layout.
  - Optional centered text alignment for horizontal mode.
- **Smart Customization:**
  - Smart font coloring to automatically select black or white text based on background contrast.
  - Custom font size and icon size controls.
  - Custom colors for both ON and OFF states (with optional light/dark theme-specific overrides).

<a name="screenshots"></a>
## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/terrizzza/EZ-Card/main/Screenshots/Screenshot_2.png" alt="EZ Card Mockup 2" width="48%" />
  <img src="https://raw.githubusercontent.com/terrizzza/EZ-Card/main/Screenshots/Screenshot_3.png" alt="EZ Card Mockup 3" width="48%" />
</p>

<a name="installation"></a>
## **Installation**

### **Option 1: Installation via HACS (Recommended)**

1. Open **HACS** in your Home Assistant.
2. Click the three dots in the top-right corner and select **Custom repositories**.
3. Paste the repository URL:
   ```text
   https://github.com/terrizzza/EZ-Card
   ```
4. Select **Dashboard** as the type and click **Add**.
5. Find **EZ Card**, click on it and select **Download**.
6. Hard-refresh your browser (Ctrl/Cmd + Shift + R).

---

### **Option 2: Manual Installation**

1. Download `ez-card.js` from the [latest release][releases].
2. Copy it into the `www` folder of your Home Assistant configuration directory (where `configuration.yaml` lives). Create it if it doesn't exist.
3. Go to **Settings** → **Dashboards** → ⋮ → **Resources** and add:
   ```text
   /local/ez-card.js
   ```
   as a **JavaScript module**.
4. Hard-refresh your browser (Ctrl/Cmd + Shift + R).

---

<a name="configuration"></a>
## Configuration

The card can be configured visually using the Home Assistant card editor, or manually via YAML:

> [!TIP]
> The easiest way is the visual editor: add a new card and search for **EZ Card**.


| Parameter | Type | Description | Default |
| :--- | :--- | :--- | :--- |
| `type` | string | Must be `custom:ez-card`. | **Required** |
| `entity` | string | The entity ID (e.g., `light.living_room_light`). | **Required** |
| `name` | string | Custom display name. | Friendly name of the entity |
| `icon` | string | Custom icon (e.g., `mdi:lamp`). | Icon of the entity or `mdi:lightbulb` |
| `show_icon` | boolean | Toggle visibility of the icon. | `true` |
| `glow` | boolean | Toggle the glowing shadow effect when the entity is ON. | `true` |
| `outline` | boolean | Show a subtle border around the card (recommended for light themes). | `false` |
| `vertical` | boolean | Enable vertical layout alignment. | `false` |
| `horizontal_center` | boolean | Center the name text in horizontal mode. | `false` |
| `smart_font_colour` | boolean | Automatically adjust text color for readability against the background. | `false` |
| `text_colour` | string | Hardcode a specific color for text and icon (e.g., `#ffffff`). | |
| `primary_colour` | string | Override the primary light color (e.g., `rgb(255, 100, 100)`). | Auto-derived from state |
| `secondary_colour` | string | Override the card background color when ON. | Auto-derived from state |
| `opacity` | number | Opacity level of the card background (minimum `0.2`). | `1.0` |
| `blur` | number | Background blur strength in pixels (maximum `10`px). | `0` |
| `off_colours` | object | Custom colors for when the entity is in the OFF state. | |

### OFF State Custom Colors

You can specify a simple background and text color for when the entity is OFF:

```yaml
off_colours:
  background: "#2c2c2c"
  text: "#a0a0a0"
```

Or you can specify different colors depending on the active theme mode (light or dark):

```yaml
off_colours:
  light:
    background: "#f0f0f0"
    text: "#555555"
  dark:
    background: "#202020"
    text: "#aaaaaa"
```

<a name="examples"></a>
## Examples

### Basic Configuration
```yaml
type: custom:ez-card
entity: light.kitchen_lights
```

### Centered Horizontal Layout with Glow
```yaml
type: custom:ez-card
entity: light.living_room_light
horizontal_center: true
glow: true
```

### Vertical Layout with Custom Sizes
```yaml
type: custom:ez-card
entity: light.bedroom_lamp
vertical: true
font_size: "18px"
icon_size: "36px"
```

### Glassmorphism / Frosted Glass Look
```yaml
type: custom:ez-card
entity: light.desk_light
opacity: 0.6
blur: 8
off_colours:
  background: "rgba(25, 25, 25, 0.4)"
  text: "#ffffff"
```

## Contributions are welcome!

Found a bug or have an idea? Open an [issue](https://github.com/terrizzza/EZ-Card/issues).

***

[downloads-shield]: https://img.shields.io/github/downloads/terrizzza/EZ-Card/total?color=41BDF5&logo=home-assistant&label=Downloads&style=for-the-badge
[releases-shield]: https://img.shields.io/github/release/terrizzza/EZ-Card.svg?style=for-the-badge
[releases]: https://github.com/terrizzza/EZ-Card/releases
[commits-shield]: https://img.shields.io/github/commit-activity/y/terrizzza/EZ-Card.svg?style=for-the-badge
[commits]: https://github.com/terrizzza/EZ-Card/commits/main
[license-shield]: https://img.shields.io/github/license/terrizzza/EZ-Card.svg?style=for-the-badge
[maintenance-shield]: https://img.shields.io/badge/maintainer-%40terrizzza-blue.svg?style=for-the-badge
[maintainer]: https://github.com/terrizzza
