console.info("%c EZ CARD %c V.1.0.1 ", 
  "color: white; background: #03a9f4; font-weight: bold; padding: 2px 0 2px 4px; border-radius: 4px 0 0 4px;",
  "color: white; background: #4caf50; font-weight: bold; padding: 2px 4px 2px 0; border-radius: 0 4px 4px 0;"
);

class EzCard extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.startX = 0;
        this.startY = 0;
        this.isScrolling = false;
        this._hass = null;
        this.pendingUpdate = null;
        this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100%;
          --height: 50px;
          --off-background-colour: var(--secondary-background-color);
          --off-text-colour: var(--secondary-text-color);
          --card-border-colour: var(--card-background-color);
        }

        .card-container {
          width: 100%;
          height: 100%;
          min-height: var(--height);
          background: rgba(0,0,0,0.0);
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
        }

        .card {
          width: 100%;
          height: 100%;
          background: var(--off-background-colour);
          display: flex;
          align-items: center;
          justify-content: flex-start;
          transition: background 0.3s ease;
          position: relative;
          padding-left: 20px;
          box-sizing: border-box;
          cursor: pointer;
        }

        .card.vertical {
          flex-direction: column;
          justify-content: center;
          padding-left: 0;
          text-align: center;
        }

        .card.vertical .name {
          margin-left: 0;
          margin-top: 10px;
        }

        .card.vertical .icon {
          --mdc-icon-size: 64px;
          width: 100%;
          height: auto;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        
        .card.horizontal-center {
          justify-content: flex-start;
          padding-left: 0;
        }
        
        .card.horizontal-center .icon {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
        }

        .card.horizontal-center .name {
          width: 100%;
          text-align: center;
          margin-left: 0;
          padding: 0 60px;
        }

        .name {
          font-weight: bold;
          font-size: 16px;
          color: var(--off-text-colour);
          pointer-events: none;
          z-index: 1;
          margin-left: 12px;
          cursor: pointer;
        }

        .icon {
          --mdc-icon-size: 24px;
          color: var(--off-text-colour);
          pointer-events: none;
          z-index: 1;
          cursor: pointer;
        }
      </style>

      <div class="card-container">
        <div class="card">
          <ha-icon class="icon" icon="mdi:lightbulb"></ha-icon>
          <div class="name">Loading...</div>
        </div>
      </div>
    `;
    }

    _hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }

    _getLuminance(r, g, b) {
        const [rs, gs, bs] = [r, g, b].map(c => {
            c = c / 255;
            return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
    }

    _getContrastRatio(colour1, colour2) {
        const lum1 = this._getLuminance(colour1.r, colour1.g, colour1.b);
        const lum2 = this._getLuminance(colour2.r, colour2.g, colour2.b);
        const brightest = Math.max(lum1, lum2);
        const darkest = Math.min(lum1, lum2);
        return (brightest + 0.05) / (darkest + 0.05);
    }

    _parseColour(colour) {
        if (colour.startsWith('var(--')) {
            const computedStyle = getComputedStyle(this);
            const varName = colour.match(/var\((--[^)]+)\)/)[1];
            colour = computedStyle.getPropertyValue(varName).trim() || '#000000';
        }

        if (colour.startsWith('#')) {
            return this._hexToRgb(colour);
        }

        const rgbMatch = colour.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)/);
        if (rgbMatch) {
            return {
                r: parseInt(rgbMatch[1]),
                g: parseInt(rgbMatch[2]),
                b: parseInt(rgbMatch[3])
            };
        }

        return { r: 0, g: 0, b: 0 };
    }

    _getTextColourForBackground(backgroundColour) {
        const bgRgb = this._parseColour(backgroundColour);
        const white = { r: 255, g: 255, b: 255 };
        const black = { r: 0, g: 0, b: 0 };

        const contrastWithWhite = this._getContrastRatio(bgRgb, white);
        const contrastWithBlack = this._getContrastRatio(bgRgb, black);

        if (contrastWithWhite >= 1.3) {
            return 'white';
        } else if (contrastWithBlack >= 2.5) {
            return 'black';
        } else {
            return contrastWithWhite > contrastWithBlack ? 'white' : 'black';
        }
    }

    setConfig(config) {
        this.config = {
            entity: "",
            ...config,
            icon: config.icon,
            name: config.name,
            glow: config.glow !== false,
            off_colours: config.off_colours || null,
            primary_colour: config.primary_colour,
            secondary_colour: config.secondary_colour,
            opacity: config.opacity !== undefined ? Math.max(config.opacity, 0.2) : 1,
            blur: config.blur !== undefined ? Math.min(config.blur, 10) : 0,
            outline: config.outline === true,
            vertical: config.vertical === true,
        };

        if (config.off_colours) {
            if (typeof config.off_colours !== "object" || (config.off_colours.light === undefined && config.off_colours.background === undefined)) {
                throw new Error("EZ Card: Invalid off_colours format.");
            }
        }
    }

    _getOffColours() {
        const offColours = this.config.off_colours;
        if (!offColours) return null;

        let bg, text;

        if (offColours.light && offColours.dark) {
            const isDarkTheme = this._hass.themes.darkMode ?? false;
            const theme = isDarkTheme ? offColours.dark : offColours.light;
            bg = theme.background;
            text = theme.text;
        } else if (offColours.background && offColours.text) {
            bg = offColours.background;
            text = offColours.text;
        } else {
            throw new Error("EZ Card: Invalid off_colours format.");
        }

        return { background: bg, text };
    }

    connectedCallback() {
        if (this._eventsAttached) return;
        this._eventsAttached = true;
        
        const card = this.shadowRoot.querySelector(".card-container");
        let isLongPress = false;
        let isPressed = false;
        let pressTimer = null;
        let startX = 0;
        let startY = 0;

        const cancelLongPress = () => {
            if (pressTimer) clearTimeout(pressTimer);
            pressTimer = null;
        };

        const cancelPress = () => {
            cancelLongPress();
            isPressed = false;
        };

        const handleStart = (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            cancelLongPress();
            isLongPress = false;
            isPressed = true;
            
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            startX = clientX;
            startY = clientY;

            pressTimer = setTimeout(() => {
                isLongPress = true;
                this._fireMoreInfo();
            }, 500);
        };

        const handleMove = (e) => {
            if (isLongPress) return;
            
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const currentX = e.touches ? e.touches[0].clientX : e.clientX;
            const currentY = e.touches ? e.touches[0].clientY : e.clientY;

            if (Math.abs(currentX - startX) > 10 || Math.abs(currentY - startY) > 10) {
                cancelLongPress();
            }
        };

        const handleEnd = (e) => {
            cancelLongPress();

            if (!isPressed || isLongPress) {
                isPressed = false;
                return;
            }
            isPressed = false;

            this._toggleLight();
        };

        card.addEventListener("pointerdown", handleStart);
        card.addEventListener("pointermove", handleMove);
        card.addEventListener("pointerup", handleEnd);
        card.addEventListener("pointercancel", cancelPress);
        card.addEventListener("pointerleave", cancelPress);
        
        card.addEventListener("touchstart", (e) => {
        }, { passive: true });
        
        card.addEventListener("contextmenu", e => {
            e.preventDefault();
        });
    }


    _fireMoreInfo() {
        const entityId = this.config.entity;
        const event = new CustomEvent("hass-more-info", {
            bubbles: true,
            composed: true,
            detail: { entityId },
        });
        this.dispatchEvent(event);
    }

    _toggleLight() {
        if (!this._hass || !this.config.entity) return;
        this._hass.callService("homeassistant", "toggle", {
            entity_id: this.config.entity
        });
    }

    _getCardState() {
        if (!this._hass || !this.config.entity) {
            return {
                name: "Select Entity",
                icon: "mdi:lightbulb-outline",
                isOn: false,
                isUnavailable: true,
                primaryColour: null,
                secondaryColour: null,
            };
        }

        const entity = this.config.entity;
        const stateObj = this._hass.states[entity];

        if (!stateObj) {
            return {
                name: "Entity not found",
                icon: "mdi:alert",
                isOn: false,
                isUnavailable: true,
                primaryColour: "#9e9e9e",
                secondaryColour: "#e0e0e0",
            };
        }

        const state = stateObj.state;
        const tempName = this.config.name || stateObj.attributes.friendly_name || entity.replace("light.", "");
        const friendlyName = tempName.length > 30 ? tempName.slice(0, 30) + "..." : tempName;
        const icon = this.config.icon || stateObj.attributes.icon || "mdi:lightbulb";

        const isOn = state === 'on';
        const isUnavailable = state === 'unavailable';

        let primaryColour = "#ff890e";
        let secondaryColour = "#eec59a";

        if (this.config.primary_colour) {
            primaryColour = this.config.primary_colour;
        } else if (stateObj.attributes.rgb_color) {
            const [r, g, b] = stateObj.attributes.rgb_color;
            primaryColour = `rgb(${r}, ${g}, ${b})`;
        }
        
        if (this.config.secondary_colour) {
            secondaryColour = this.config.secondary_colour;
        } else if (stateObj.attributes.rgb_color) {
            const [r, g, b] = stateObj.attributes.rgb_color;
            const gradientColour = `rgba(${r}, ${g}, ${b}, 0.8)`;
            secondaryColour = `linear-gradient(${gradientColour}, ${gradientColour}), var(--secondary-background-color)`;
        }

        return {
            name: friendlyName,
            icon,
            isOn,
            isUnavailable,
            primaryColour,
            secondaryColour,
        };

    }

    static getConfigElement() {
        return document.createElement("ez-card-editor");
    }

    static getStubConfig(hass) {
        let text = "Luz Ejemplo";
        let entity = "light.example";

        if (hass && hass.states) {
            const lights = Object.keys(hass.states).filter(eid => eid.startsWith("light."));
            if (lights.length > 0) {
                entity = lights[0];
                const state = hass.states[entity];
                text = state.attributes.friendly_name || entity;
            }
        }

        return {
            entity: entity,
            name: text,
            glow: true,
            icon: "mdi:lightbulb",
            show_icon: true,
            outline: false,
            text_colour: "",
            font_size: "",
            icon_size: "",
            vertical: false,
            horizontal_center: false
        };
    }

    set hass(hass) {
        if (!this.shadowRoot) return;
        this._hass = hass;

        const offColours = this._getOffColours();
        if (offColours) {
            this.style.setProperty("--off-background-colour", offColours.background);
            this.style.setProperty("--off-text-colour", offColours.text);
        } else {
            this.style.removeProperty("--off-background-colour");
            this.style.removeProperty("--off-text-colour");
        }

        const { name, icon, isOn, isUnavailable, primaryColour, secondaryColour } = this._getCardState();

        this._updateDisplay(name, icon, isOn, isUnavailable, primaryColour, secondaryColour);
    }

    _updateDisplay(name, icon, isOn, isUnavailable, primaryColour, secondaryColour) {
        const root = this.shadowRoot;
        if (!root) return;

        const cardEl = root.querySelector(".card");

        if (this.config.vertical) {
            cardEl.classList.add("vertical");
            cardEl.classList.remove("horizontal-center");
        } else {
            cardEl.classList.remove("vertical");
            if (this.config.horizontal_center) {
                cardEl.classList.add("horizontal-center");
            } else {
                cardEl.classList.remove("horizontal-center");
            }
        }

        const nameEl = root.querySelector(".name");
        const iconEl = root.querySelector(".icon");
        const cardContainer = root.querySelector(".card-container");

        if (nameEl) nameEl.textContent = name;

        if (iconEl) {
            if (this.config.show_icon === false) {
                iconEl.style.display = "none";
            } else {
                iconEl.style.display = "block";
                iconEl.setAttribute("icon", icon);
            }
        }

        if (!isOn || isUnavailable) {
            cardEl.style.background = "var(--off-background-colour)";
            const offBgVal = getComputedStyle(this).getPropertyValue('--off-background-colour').trim();
            const textColour = this.config.off_colours
                ? 'var(--off-text-colour)'
                : (this._getTextColourForBackground(offBgVal) === 'white' ? '#ffffff' : 'var(--off-text-colour)');

            nameEl.style.color = textColour;
            if (iconEl) iconEl.style.color = textColour;

            cardContainer.style.boxShadow = "none";
        } else {
            cardEl.style.background = secondaryColour;

            const bgContrastCheck = primaryColour;
            const optimalTextColour = this._getTextColourForBackground(bgContrastCheck);

            if (this.config.smart_font_colour) {
                nameEl.style.color = optimalTextColour;
                if (iconEl) iconEl.style.color = optimalTextColour;
            } else {
                nameEl.style.color = "#ffffff";
                if (iconEl) iconEl.style.color = "#ffffff";
            }

            if (this.config.glow) {
                const rgbMatch = primaryColour.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
                if (rgbMatch) {
                    const [r, g, b] = [rgbMatch[1], rgbMatch[2], rgbMatch[3]];
                    const glowColor = `rgba(${r}, ${g}, ${b}, ${Math.min(this.config.opacity * 0.6, 0.3)})`;
                    cardContainer.style.boxShadow = `0 0 24px 8px ${glowColor}`;
                } else {
                    cardContainer.style.boxShadow = `0 0 24px 8px ${primaryColour}40`.replace("rgb", "rgba").replace(")", ", 0.3)");
                }
            } else {
                cardContainer.style.boxShadow = "none";
            }
        }

        if (this.config.text_colour) {
            nameEl.style.color = this.config.text_colour;
            if (iconEl) iconEl.style.color = this.config.text_colour;
        }

        const ensureUnits = (v) => v && /^\d+$/.test(v) ? `${v}px` : v;

        if (this.config.font_size) {
            nameEl.style.fontSize = ensureUnits(this.config.font_size);
        } else {
            nameEl.style.fontSize = "16px";
        }

        if (this.config.icon_size) {
            const size = ensureUnits(this.config.icon_size);
            if (iconEl) {
                iconEl.style.setProperty("--mdc-icon-size", size);
                if (!this.config.vertical) {
                    iconEl.style.width = size;
                } else {
                    iconEl.style.removeProperty("width");
                }
            }
        } else {
            if (iconEl) {
                iconEl.style.removeProperty("--mdc-icon-size");
                iconEl.style.removeProperty("width");
            }
        }

        if (this.config.outline) {
            cardContainer.style.border = "1px solid black";
        } else {
            cardContainer.style.border = "none";
        }

        root.querySelector(".card").style.opacity = this.config.opacity;
        root.querySelector(".card").style.backdropFilter = `blur(${this.config.blur}px)`;
    }
}

class EzCardEditor extends HTMLElement {
    setConfig(config) {
        this._config = config;
        this.render();
    }

    render() {
        if (this._rendered) {
            this._updateValues();
            return;
        }

        this._rendered = true;

        this.innerHTML = `
          <div class="card-config">
            <ha-entity-picker
              label="Entity"
              class="entity-picker"
              allow-custom-entity
            ></ha-entity-picker>
            
            <ha-textfield
              label="Name (Optional)"
              class="name-field"
            ></ha-textfield>
    
            <div class="side-by-side">
                <ha-icon-picker
                  label="Icon"
                  class="icon-picker"
                ></ha-icon-picker>
            </div>
            
            <div class="color-row">
                <input 
                  type="color" 
                  class="text-colour-picker"
                >
                <button class="clear-color-btn" title="Clear Color">✕</button>
                <label class="color-label">Text/Icon Color</label>
            </div>

            <div class="side-by-side">
                <ha-textfield
                  label="Text Size (Default: 16px)"
                  class="font-size-field"
                ></ha-textfield>
                <ha-textfield
                  label="Icon Size (Default: 24px)"
                  class="icon-size-field"
                ></ha-textfield>
            </div>
    
            <div class="switches">
                <ha-formfield label="Glow">
                    <ha-switch class="glow-switch"></ha-switch>
                </ha-formfield>
                <ha-formfield label="Show Icon">
                    <ha-switch class="icon-switch"></ha-switch>
                </ha-formfield>
                <ha-formfield label="Outline (Recommended for light theme)">
                    <ha-switch class="outline-switch"></ha-switch>
                </ha-formfield>
                <ha-formfield label="Vertical Mode (Horizontal is default)">
                    <ha-switch class="vertical-switch"></ha-switch>
                </ha-formfield>
                <ha-formfield label="Center Text (Horizontal Mode)">
                     <ha-switch class="horizontal-center-switch"></ha-switch>
                </ha-formfield>
            </div>
            <div class="editor-version">v.1.0.1</div>
            <style>
                .card-config { display: flex; flex-direction: column; gap: 16px; padding: 16px; }
                ha-textfield, ha-entity-picker { display: block; }
                .side-by-side { display: flex; gap: 16px; align-items: center; }
                .color-row { display: flex; align-items: center; justify-content: flex-start; gap: 12px; }
                .color-label { color: var(--secondary-text-color); font-size: 16px; }
                .text-colour-picker { width: 40px; height: 40px; border: none; padding: 0; background: none; cursor: pointer; }
                .clear-color-btn { background: none; border: 1px solid var(--divider-color); color: var(--primary-text-color); border-radius: 50%; width: 24px; height: 24px; cursor: pointer; font-size: 12px; display: flex; align-items: center; justify-content: center; user-select: none; }
                .switches { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
                .editor-version { text-align: right; font-size: 10px; color: var(--secondary-text-color); margin-top: 16px; opacity: 0.5; font-family: monospace; }

                /* Loading placeholders for HA custom elements */
                ha-entity-picker:not(:defined), ha-icon-picker:not(:defined) {
                    display: flex;
                    align-items: center;
                    height: 56px;
                    background-color: var(--secondary-background-color, #e0e0e0);
                    border-bottom: 1px solid var(--secondary-text-color, #9e9e9e);
                    border-radius: 4px 4px 0 0;
                    padding-left: 16px;
                    color: var(--secondary-text-color, #757575);
                    font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
                    animation: pulse 1.5s infinite;
                }
                ha-entity-picker:not(:defined)::after { content: "Loading entities..."; }
                ha-icon-picker:not(:defined)::after { content: "Loading icons..."; }
                
                @keyframes pulse {
                    0% { opacity: 0.6; }
                    50% { opacity: 0.3; }
                    100% { opacity: 0.6; }
                }
            </style>
          </div>
        `;

        this.querySelector(".entity-picker").addEventListener("value-changed", this._valueChanged.bind(this, "entity"));
        this.querySelector(".name-field").addEventListener("input", this._valueChanged.bind(this, "name"));
        this.querySelector(".font-size-field").addEventListener("input", this._valueChanged.bind(this, "font_size"));
        this.querySelector(".icon-size-field").addEventListener("input", this._valueChanged.bind(this, "icon_size"));
        this.querySelector(".icon-picker").addEventListener("value-changed", this._valueChanged.bind(this, "icon"));
        this.querySelector(".glow-switch").addEventListener("change", this._valueChanged.bind(this, "glow"));
        this.querySelector(".icon-switch").addEventListener("change", this._valueChanged.bind(this, "show_icon"));
        this.querySelector(".outline-switch").addEventListener("change", this._valueChanged.bind(this, "outline"));
        this.querySelector(".vertical-switch").addEventListener("change", this._valueChanged.bind(this, "vertical"));
        this.querySelector(".horizontal-center-switch").addEventListener("change", this._valueChanged.bind(this, "horizontal_center"));

        const colorInput = this.querySelector(".text-colour-picker");
        const clearBtn = this.querySelector(".clear-color-btn");

        colorInput.addEventListener("input", (e) => {
            this._valueChanged("text_colour", { target: { value: e.target.value } });
        });

        clearBtn.addEventListener("click", () => {
            this._valueChanged("text_colour", { target: { value: "" } });
            colorInput.value = "#000000";
        });

        if (this._hass) {
            const picker = this.querySelector(".entity-picker");
            if (picker) {
                picker.hass = this._hass;
                picker.includeDomains = ["light", "switch", "group", "input_boolean", "fan"];
            }
        }

        this._updateValues();
    }

    set hass(hass) {
        this._hass = hass;
        if (this._rendered) {
            const picker = this.querySelector(".entity-picker");
            if (picker) {
                picker.hass = hass;
                picker.includeDomains = ["light", "switch", "group", "input_boolean", "fan"];
            }
        }
    }

    _updateValues() {
        if (!this._config) return;

        const entityPicker = this.querySelector(".entity-picker");
        if (entityPicker && entityPicker.value !== this._config.entity) {
            entityPicker.value = this._config.entity;
        }

        const nameField = this.querySelector(".name-field");
        if (nameField && nameField.value !== (this._config.name || '')) {
            nameField.value = this._config.name || '';
        }

        const fontSizeField = this.querySelector(".font-size-field");
        if (fontSizeField && fontSizeField.value !== (this._config.font_size || '')) {
            fontSizeField.value = this._config.font_size || '';
        }

        const iconSizeField = this.querySelector(".icon-size-field");
        if (iconSizeField && iconSizeField.value !== (this._config.icon_size || '')) {
            iconSizeField.value = this._config.icon_size || '';
        }

        const colorInput = this.querySelector(".text-colour-picker");

        if (this._config.text_colour) {
            if (colorInput && this._config.text_colour.startsWith("#")) colorInput.value = this._config.text_colour;
        } else {
            if (colorInput) colorInput.value = "#000000";
        }

        const iconPicker = this.querySelector(".icon-picker");
        if (iconPicker && iconPicker.value !== (this._config.icon || '')) {
            iconPicker.value = this._config.icon || '';
        }

        const glowSwitch = this.querySelector(".glow-switch");
        if (glowSwitch) glowSwitch.checked = this._config.glow !== false;

        const iconSwitch = this.querySelector(".icon-switch");
        if (iconSwitch) iconSwitch.checked = this._config.show_icon !== false;

        const outlineSwitch = this.querySelector(".outline-switch");
        if (outlineSwitch) outlineSwitch.checked = this._config.outline === true;

        const verticalSwitch = this.querySelector(".vertical-switch");
        if (verticalSwitch) verticalSwitch.checked = this._config.vertical === true;

        const hCenterSwitch = this.querySelector(".horizontal-center-switch");
        if (hCenterSwitch) hCenterSwitch.checked = this._config.horizontal_center === true;
    }

    _valueChanged(key, ev) {
        if (!this._config || !this._hass) return;

        const target = ev.target;
        let value;

        if (ev.detail && ev.detail.value !== undefined) {
            value = ev.detail.value;
        } else if (target.checked !== undefined) {
            value = target.checked;
        } else {
            value = target.value;
        }

        if (this._config[key] === value) return;

        const newConfig = { ...this._config };

        if (value === "" && key !== 'glow' && key !== 'show_icon' && key !== 'outline' && key !== 'vertical' && key !== 'horizontal_center') {
            delete newConfig[key];
        } else {
            newConfig[key] = value;
        }

        this._config = newConfig;

        const event = new CustomEvent("config-changed", {
            detail: { config: this._config },
            bubbles: true,
            composed: true,
        });
        this.dispatchEvent(event);
    }
}

customElements.define("ez-card-editor", EzCardEditor);
customElements.define("ez-card", EzCard);

window.customCards = window.customCards || [];
window.customCards.push({
    type: "ez-card",
    name: "EZ Card",
    description: "A clean, simple, and highly customizable card for Home Assistant.",
    preview: true,
});
