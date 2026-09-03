// =========================================================
// PREMIUM LAPTOP VISUAL SYSTEM
// =========================================================

function generateLaptopVisual(product) {

  const id = String(product?.id || "laptop_default");
  const name = product?.name || "Laptop";

  // -------------------------------------------------------
  // PRODUCT-SPECIFIC VISUAL DESIGN
  // -------------------------------------------------------

  const designs = {

    laptop_001: {
      body: "#D9DDE5",
      edge: "#AEB5C1",
      screen: "#F0ECFF",
      accent: "#7257E8",
      type: "premium"
    },

    laptop_002: {
      body: "#292D36",
      edge: "#171A20",
      screen: "#10233B",
      accent: "#00B8FF",
      type: "gaming"
    },

    laptop_003: {
      body: "#E4E7EC",
      edge: "#BBC1CB",
      screen: "#EEF4FF",
      accent: "#527BFF",
      type: "air"
    },

    laptop_004: {
      body: "#292B31",
      edge: "#14161A",
      screen: "#260E16",
      accent: "#FF3347",
      type: "gaming"
    },

    laptop_005: {
      body: "#D4D9E2",
      edge: "#A8AFBC",
      screen: "#E8F0FF",
      accent: "#2878F0",
      type: "coding"
    },

    laptop_006: {
      body: "#343640",
      edge: "#1F2027",
      screen: "#24172F",
      accent: "#B45CFF",
      type: "creator"
    },

    laptop_007: {
      body: "#E8EAF0",
      edge: "#C1C5CE",
      screen: "#EDF3FF",
      accent: "#4A82FF",
      type: "air"
    },

    laptop_008: {
      body: "#30343B",
      edge: "#181B21",
      screen: "#102E31",
      accent: "#16C7B5",
      type: "gaming"
    },

    laptop_009: {
      body: "#E3E7E5",
      edge: "#B7BFBA",
      screen: "#ECFFF3",
      accent: "#18A957",
      type: "air"
    },

    laptop_010: {
      body: "#292C34",
      edge: "#15171C",
      screen: "#321B12",
      accent: "#FF792F",
      type: "gaming"
    },

    laptop_011: {
      body: "#E1E3E9",
      edge: "#B8BDC7",
      screen: "#F0EDFF",
      accent: "#795CF5",
      type: "premium"
    },

    laptop_012: {
      body: "#37333B",
      edge: "#201D24",
      screen: "#32172A",
      accent: "#EC4B9B",
      type: "creator"
    },

    laptop_013: {
      body: "#DDE1E8",
      edge: "#B6BCC6",
      screen: "#EDF4FF",
      accent: "#3D78E8",
      type: "student"
    },

    laptop_014: {
      body: "#292B31",
      edge: "#15161B",
      screen: "#2D0D13",
      accent: "#F22F42",
      type: "gaming"
    },

    laptop_015: {
      body: "#D8DEDF",
      edge: "#ADB7B8",
      screen: "#E9FAF7",
      accent: "#128B82",
      type: "business"
    },

    laptop_016: {
      body: "#30313A",
      edge: "#191A20",
      screen: "#28152F",
      accent: "#D33BE3",
      type: "creator"
    },

    laptop_017: {
      body: "#E6E9ED",
      edge: "#BCC2CA",
      screen: "#EBFFFC",
      accent: "#16AA99",
      type: "air"
    },

    laptop_018: {
      body: "#35343D",
      edge: "#1D1C23",
      screen: "#251A35",
      accent: "#9667FF",
      type: "creator"
    },

    laptop_019: {
      body: "#303239",
      edge: "#18191E",
      screen: "#351C10",
      accent: "#F56B27",
      type: "gaming"
    },

    laptop_020: {
      body: "#D9DDE5",
      edge: "#ADB4C0",
      screen: "#EEF0FF",
      accent: "#514AE6",
      type: "business"
    }

  };

  const d =
    designs[id] || designs.laptop_001;


  // -------------------------------------------------------
  // UNIQUE SVG ID
  // -------------------------------------------------------

  const uid =
    id.replace(/[^a-zA-Z0-9]/g, "_");


  // -------------------------------------------------------
  // SCREEN CONTENT
  // -------------------------------------------------------

  let screenContent = "";


  if (d.type === "gaming") {

    screenContent = `
      <polygon
        points="300,70 365,115 320,180 255,135"
        fill="${d.accent}"
        opacity="0.12"
      />

      <circle
        cx="320"
        cy="125"
        r="45"
        fill="${d.accent}"
        opacity="0.12"
      />

      <path
        d="M260 160 L290 125 L315 145 L350 92"
        fill="none"
        stroke="${d.accent}"
        stroke-width="6"
        stroke-linecap="round"
        stroke-linejoin="round"
      />

      <rect
        x="145"
        y="72"
        width="90"
        height="7"
        rx="3"
        fill="${d.accent}"
      />

      <rect
        x="145"
        y="92"
        width="130"
        height="5"
        rx="2"
        fill="#FFFFFF"
        opacity="0.28"
      />
    `;

  } else if (d.type === "creator") {

    screenContent = `
      <rect
        x="145"
        y="70"
        width="215"
        height="125"
        rx="7"
        fill="#FFFFFF"
        opacity="0.08"
      />

      <rect
        x="160"
        y="87"
        width="65"
        height="85"
        rx="5"
        fill="${d.accent}"
        opacity="0.18"
      />

      <rect
        x="237"
        y="87"
        width="105"
        height="10"
        rx="4"
        fill="${d.accent}"
        opacity="0.8"
      />

      <rect
        x="237"
        y="108"
        width="82"
        height="6"
        rx="3"
        fill="#FFFFFF"
        opacity="0.35"
      />

      <rect
        x="237"
        y="124"
        width="94"
        height="6"
        rx="3"
        fill="#FFFFFF"
        opacity="0.22"
      />

      <path
        d="M240 162 C260 135 275 150 292 133 C308 117 321 139 340 116"
        fill="none"
        stroke="${d.accent}"
        stroke-width="4"
      />
    `;

  } else if (d.type === "business") {

    screenContent = `
      <rect
        x="150"
        y="75"
        width="170"
        height="9"
        rx="4"
        fill="${d.accent}"
      />

      <rect
        x="150"
        y="98"
        width="190"
        height="6"
        rx="3"
        fill="#FFFFFF"
        opacity="0.3"
      />

      <rect
        x="150"
        y="115"
        width="150"
        height="6"
        rx="3"
        fill="#FFFFFF"
        opacity="0.22"
      />

      <circle
        cx="320"
        cy="160"
        r="25"
        fill="${d.accent}"
        opacity="0.15"
      />

      <path
        d="M307 160 L317 170 L336 147"
        fill="none"
        stroke="${d.accent}"
        stroke-width="5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    `;

  } else {

    screenContent = `
      <rect
        x="145"
        y="70"
        width="95"
        height="8"
        rx="4"
        fill="${d.accent}"
      />

      <rect
        x="145"
        y="91"
        width="165"
        height="6"
        rx="3"
        fill="#FFFFFF"
        opacity="0.30"
      />

      <rect
        x="145"
        y="108"
        width="135"
        height="6"
        rx="3"
        fill="#FFFFFF"
        opacity="0.20"
      />

      <circle
        cx="335"
        cy="145"
        r="35"
        fill="${d.accent}"
        opacity="0.12"
      />

      <path
        d="M313 150 L329 136 L340 144 L358 120"
        fill="none"
        stroke="${d.accent}"
        stroke-width="5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    `;

  }


  // -------------------------------------------------------
  // KEYBOARD
  // -------------------------------------------------------

  let keys = "";

  for (let row = 0; row < 4; row++) {

    for (let col = 0; col < 13; col++) {

      const x =
        126 + col * 19;

      const y =
        239 + row * 8;

      keys += `
        <rect
          x="${x}"
          y="${y}"
          width="14"
          height="5"
          rx="1.8"
          fill="#8F96A3"
          opacity="${d.type === "gaming" ? "0.72" : "0.52"}"
        />
      `;

    }

  }


  // -------------------------------------------------------
  // PREMIUM SVG LAPTOP
  // -------------------------------------------------------

  return `
    <div
      class="generated-laptop premium-laptop"
      data-product-id="${escapeHTML(id)}"
    >

      <svg
        class="laptop-svg"
        viewBox="0 0 520 350"
        role="img"
        aria-label="${escapeHTML(name)}"
      >

        <defs>

          <linearGradient
            id="screen-${uid}"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop
              offset="0%"
              stop-color="${d.screen}"
            />

            <stop
              offset="100%"
              stop-color="#FFFFFF"
              stop-opacity="0.55"
            />
          </linearGradient>


          <linearGradient
            id="body-${uid}"
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop
              offset="0%"
              stop-color="${d.body}"
            />

            <stop
              offset="100%"
              stop-color="#AEB5C0"
            />
          </linearGradient>


          <filter
            id="shadow-${uid}"
            x="-30%"
            y="-30%"
            width="160%"
            height="180%"
          >

            <feDropShadow
              dx="0"
              dy="13"
              stdDeviation="12"
              flood-opacity="0.20"
            />

          </filter>

        </defs>


        <!-- FLOOR SHADOW -->

        <ellipse
          cx="260"
          cy="318"
          rx="185"
          ry="15"
          fill="#8F96A3"
          opacity="0.18"
        />


        <!-- SCREEN FRAME -->

        <g filter="url(#shadow-${uid})">

          <rect
            x="105"
            y="25"
            width="310"
            height="218"
            rx="17"
            fill="#1C1F25"
          />


          <!-- SCREEN -->

          <rect
            x="116"
            y="36"
            width="288"
            height="196"
            rx="9"
            fill="url(#screen-${uid})"
          />


          <!-- SCREEN CONTENT -->

          ${screenContent}


          <!-- CAMERA -->

          <circle
            cx="260"
            cy="30"
            r="2.5"
            fill="#707681"
          />

        </g>


        <!-- HINGE -->

        <rect
          x="210"
          y="238"
          width="100"
          height="7"
          rx="3"
          fill="${d.edge}"
        />


        <!-- LAPTOP BASE -->

        <path
          d="
            M88 243
            L432 243
            L468 292
            Q471 300 456 303
            L64 303
            Q49 300 53 292
            Z
          "
          fill="url(#body-${uid})"
          stroke="${d.edge}"
          stroke-width="1"
        />


        <!-- KEYBOARD DECK -->

        <path
          d="
            M117 250
            L403 250
            L419 278
            L101 278
            Z
          "
          fill="${d.type === "gaming" ? "#24272E" : "#CDD2DA"}"
          opacity="0.92"
        />


        <!-- KEYS -->

        ${keys}


        <!-- TRACKPAD -->

        <rect
          x="220"
          y="282"
          width="80"
          height="12"
          rx="5"
          fill="${d.type === "gaming" ? "#353942" : "#B9BEC7"}"
        />


        <!-- FRONT EDGE -->

        <path
          d="
            M64 303
            L456 303
            Q451 312 436 314
            L84 314
            Q69 312 64 303
            Z
          "
          fill="${d.edge}"
        />


        <!-- PREMIUM ACCENT -->

        <rect
          x="231"
          y="307"
          width="58"
          height="2"
          rx="1"
          fill="${d.accent}"
          opacity="0.85"
        />

      </svg>

    </div>
  `;
}


// =========================================================
// EXPOSE TO script.js
// =========================================================

window.generateLaptopVisual =
  generateLaptopVisual;