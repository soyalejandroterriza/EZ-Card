[![Downloads][downloads-shield]][releases]
[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge)](https://github.com/hacs/integration)
[![GitHub Release][releases-shield]][releases]
[![GitHub Activity][commits-shield]][commits]
[![License][license-shield]](LICENSE)
[![Project Maintenance][maintenance-shield]][maintainer]

# EZ Card

🇬🇧 **[Read in English](README_en.md)**

Una tarjeta limpia, simple y altamente personalizable para luces o botones en los paneles de control de Lovelace en Home Assistant.

<table>
  <tr>
    <td width="60%" align="center" valign="middle">
      <img src="https://raw.githubusercontent.com/terrizzza/EZ-Card/main/Screenshots/Screenshot_1.png" alt="Muestra de EZ Card 1" />
    </td>
    <td width="40%" valign="top">
      <h3>Índice</h3>
      <ol>
        <li><a href="#características">Características</a></li>
        <li><a href="#capturas-de-pantalla">Capturas de Pantalla</a></li>
        <li><a href="#instalación">Instalación</a></li>
        <li><a href="#configuración">Configuración</a></li>
        <li><a href="#ejemplos">Ejemplos</a></li>
      </ol>
    </td>
  </tr>
</table>

<a name="características"></a>
## Características

- **Diseño Moderno:** Aspecto elegante con efectos de brillo (glow) personalizables, bordes, opacidad y desenfoque de fondo. Compatible con dispositivos móviles (pantallas táctiles) e interacción con ratón.
- **Interacciones Dinámicas:**
  - **Un Clic:** Enciende/apaga la entidad.
  - **Pulsación Larga:** Abre el panel nativo de configuración de la entidad, lo que permite manipularla con el sistema nativo.
- **Diseños Flexibles:**
  - Diseño horizontal por defecto.
  - Diseño vertical opcional.
  - Alineación de texto centrada opcional para el modo horizontal.
- **Personalización Inteligente:**
  - Ajuste inteligente del color de fuente para seleccionar automáticamente texto blanco o negro según el contraste del fondo.
  - Ajuste personalizado del tamaño del icono.
  - Ajuste personalizado del tamaño de la fuente.
  - Colores personalizados tanto para el estado ENCENDIDO como APAGADO (con opción de configuración específica para temas claros/oscuros).

<a name="capturas-de-pantalla"></a>
## Capturas de Pantalla

<p align="center">
  <img src="https://raw.githubusercontent.com/terrizzza/EZ-Card/main/Screenshots/Screenshot_2.png" alt="Muestra de EZ Card 2" width="48%" />
  <img src="https://raw.githubusercontent.com/terrizzza/EZ-Card/main/Screenshots/Screenshot_3.png" alt="Muestra de EZ Card 3" width="48%" />
</p>

<a name="instalación"></a>
## **Instalación**

### **Opción 1: Vía HACS (Recomendado)**

1. Abre **HACS** en tu Home Assistant.
2. Haz clic en los tres puntos de arriba a la derecha y selecciona **Repositorios personalizados**.
3. Pega la URL del repositorio:
   ```text
   https://github.com/terrizzza/EZ-Card
   ```
4. Selecciona **Dashboard** como tipo y haz clic en **Añadir**.
5. Busca **EZ Card**, haz clic en ella y selecciona **Descargar**.
6. Recarga el navegador (Ctrl/Cmd + Shift + R).

---

### **Opción 2: Instalación Manual**

1. Descarga `ez-card.js` desde la [última release][releases].
2. Cópialo en la carpeta `www` de tu configuración de Home Assistant (la misma donde está `configuration.yaml`). Si no existe, créala.
3. Ve a **Ajustes** → **Paneles de control** → ⋮ → **Recursos** y añade:
   ```text
   /local/ez-card.js
   ```
   como **Módulo JavaScript**.
4. Recarga el navegador (Ctrl/Cmd + Shift + R).

---

<a name="configuración"></a>
## Configuración

La tarjeta se puede configurar visualmente usando el editor de tarjetas de Home Assistant, o manualmente usando YAML:

> [!TIP]
> Lo más fácil es usar el editor visual: añade una tarjeta nueva y busca **EZ Card**.


| Parámetro | Tipo | Descripción | Por Defecto |
| :--- | :--- | :--- | :--- |
| `type` | string | Debe ser `custom:ez-card`. | **Requerido** |
| `entity` | string | El ID de la entidad (ej., `light.luz_salon`). | **Requerido** |
| `name` | string | Nombre personalizado a mostrar. | Nombre descriptivo de la entidad |
| `icon` | string | Icono personalizado (ej., `mdi:lamp`). | Icono de la entidad o `mdi:lightbulb` |
| `show_icon` | boolean | Alterna la visibilidad del icono. | `true` |
| `glow` | boolean | Alterna el efecto de brillo cuando la entidad está ENCENDIDA. | `true` |
| `outline` | boolean | Muestra un borde sutil alrededor de la tarjeta (recomendado para temas claros). | `false` |
| `vertical` | boolean | Activa la alineación del diseño vertical. | `false` |
| `horizontal_center` | boolean | Centra el texto del nombre en modo horizontal. | `false` |
| `smart_font_colour` | boolean | Ajusta el color del texto para legibilidad contra el fondo de forma automática. | `false` |
| `text_colour` | string | Fuerza un color específico para texto e icono (ej., `#ffffff`). | |
| `primary_colour` | string | Sobrescribe el color primario de la luz (ej., `rgb(255, 100, 100)`). | Calculado automáticamente |
| `secondary_colour` | string | Sobrescribe el color de fondo de la tarjeta al estar ENCENDIDA. | Calculado automáticamente |
| `opacity` | number | Nivel de opacidad del fondo de la tarjeta (mínimo `0.2`). | `1.0` |
| `blur` | number | Fuerza del desenfoque de fondo en píxeles (máximo `10`px). | `0` |
| `off_colours` | object | Colores personalizados para cuando la entidad está APAGADA. | |

### Colores Personalizados en Estado APAGADO

Puedes especificar un color de fondo y de texto sencillos para cuando la entidad esté APAGADA:

```yaml
off_colours:
  background: "#2c2c2c"
  text: "#a0a0a0"
```

O puedes especificar colores diferentes dependiendo del tema activo (claro u oscuro):

```yaml
off_colours:
  light:
    background: "#f0f0f0"
    text: "#555555"
  dark:
    background: "#202020"
    text: "#aaaaaa"
```

<a name="ejemplos"></a>
## Ejemplos

### Configuración Básica
```yaml
type: custom:ez-card
entity: light.luz_cocina
```

### Diseño Horizontal Centrado con Brillo (Glow)
```yaml
type: custom:ez-card
entity: light.luz_salon
horizontal_center: true
glow: true
```

### Diseño Vertical con Tamaños Personalizados
```yaml
type: custom:ez-card
entity: light.lampara_dormitorio
vertical: true
font_size: "18px"
icon_size: "36px"
```

### Aspecto de Cristal Esmerilado (Glassmorphism)
```yaml
type: custom:ez-card
entity: light.luz_escritorio
opacity: 0.6
blur: 8
off_colours:
  background: "rgba(25, 25, 25, 0.45)"
  text: "#ffffff"
```

## ¡Las contribuciones son bienvenidas!

Si encuentras un fallo o tienes una idea, abre un [issue](https://github.com/terrizzza/EZ-Card/issues).

***

[downloads-shield]: https://img.shields.io/github/downloads/terrizzza/EZ-Card/total?color=41BDF5&logo=home-assistant&label=Downloads&style=for-the-badge
[releases-shield]: https://img.shields.io/github/release/terrizzza/EZ-Card.svg?style=for-the-badge
[releases]: https://github.com/terrizzza/EZ-Card/releases
[commits-shield]: https://img.shields.io/github/commit-activity/y/terrizzza/EZ-Card.svg?style=for-the-badge
[commits]: https://github.com/terrizzza/EZ-Card/commits/main
[license-shield]: https://img.shields.io/github/license/terrizzza/EZ-Card.svg?style=for-the-badge
[maintenance-shield]: https://img.shields.io/badge/maintainer-%40terrizzza-blue.svg?style=for-the-badge
[maintainer]: https://github.com/terrizzza
