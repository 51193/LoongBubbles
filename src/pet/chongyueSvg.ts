import { getMinkyPlushTextureUrl } from "./plushTexture";

export type Expression =
  | "normal"
  | "blink"
  | "happy"
  | "fierce"
  | "sleep"
  | "surprised"
  | "tea";

export interface RigPose {
  /** Horizontal flip: 1 = facing left (official 3/4), -1 = facing right */
  facing: 1 | -1;
  /** Squash & stretch scales around bottom-center pivot */
  scaleX: number;
  scaleY: number;
  /** Vertical lift offset in SVG units (negative = up) */
  offsetY: number;
  /** Whole body tilt in degrees (e.g., when dragged or punching) */
  bodyTilt: number;
  /** Breathing phase 0..2PI */
  breathPhase: number;
  /** Walk cycle phase 0..2PI (amplitude 0 when standing) */
  walkPhase: number;
  walkAmp: number;
  /** Rapid paw-kick phase when dangling/picked up (0..1 amplitude) */
  kickPhase: number;
  kickAmp: number;
  /** Tea steam & sip animation phase */
  steamPhase: number;
  /** Subtle lean-forward offset X for punch lunge / tea sip */
  offsetX: number;
  /** Pendulum angle (deg) for the silver-gray horn tassel */
  tasselAngle: number;
  /** Pendulum angles (deg) for tail and two black-red-gold ribbons */
  tailAngle: number;
  ribbonFrontAngle: number;
  ribbonBackAngle: number;
  /** Subtle head/face gaze offset (-1..1) */
  lookX: number;
  lookY: number;
  /** Current facial expression */
  expression: Expression;
  /** Blush opacity 0..1 */
  blushOpacity: number;
  /** Show little Yan teacup prop */
  showTea: boolean;
  /** Show sleep Zzz / bubble */
  showSleep: boolean;
}

export function createDefaultPose(): RigPose {
  return {
    facing: 1,
    scaleX: 1,
    scaleY: 1,
    offsetY: 0,
    bodyTilt: 0,
    breathPhase: 0,
    walkPhase: 0,
    walkAmp: 0,
    kickPhase: 0,
    kickAmp: 0,
    steamPhase: 0,
    offsetX: 0,
    tasselAngle: 0,
    tailAngle: 0,
    ribbonFrontAngle: 0,
    ribbonBackAngle: 0,
    lookX: 0,
    lookY: 0,
    expression: "normal",
    blushOpacity: 0,
    showTea: false,
    showSleep: false,
  };
}

/**
 * Official-Proportion 2D Minky Plushie Vector Art for Arknights Chongyue Loong Bubble
 * (朝陇山 龙泡泡毛绒玩偶 - 重岳VER.)
 *
 * v7 key upgrades:
 * - Measured side-by-side against official promo photo for exact 3/4 proportions:
 *   * Taller, rounder front head dome tapering gently toward rear rump
 *   * Tall vertical half-lidded burnt-orange eyes in true 3/4 perspective with long crisp upper lid
 *   * Higher, closer-set oval warm-cream dot eyebrows + lower delicate `:3` stitched mouth
 *   * Corrected official dragon horn orientation (short stubby prong pointing forward-left, tall rounded tip curving up)
 *   * Exact prayer bead placement (crimson beads curving over top-left/front, 4 gold beads along bottom, silky tassel hanging straight down)
 * - Full-surface Crystal Super-Soft Minky Plush (水晶超柔短毛绒) texture via startup-baked GPU-cached pattern
 */
export function buildChongyueSvg(minkyTextureUrl = ""): string {
  return `
<svg id="chongyue-svg" viewBox="0 0 320 280" width="320" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="重岳龙泡泡">
  <defs>
    <!-- Startup-baked seamless crystal super-soft minky plush texture (0% runtime CPU overhead) -->
    <pattern id="minkyTex" width="128" height="128" patternUnits="userSpaceOnUse">
      <image id="minky-tex-img" href="${minkyTextureUrl}" width="128" height="128" preserveAspectRatio="none" />
    </pattern>

    <!-- Warm, soft jewel-like official burnt-orange eyes -->
    <linearGradient id="eyeBaseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#d65022" />
      <stop offset="32%" stop-color="#f27332" />
      <stop offset="78%" stop-color="#fa9447" />
      <stop offset="100%" stop-color="#ffc86e" />
    </linearGradient>

    <linearGradient id="eyeFierceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#d92b14" />
      <stop offset="45%" stop-color="#ff7a1f" />
      <stop offset="100%" stop-color="#fff07a" />
    </linearGradient>

    <!-- Soft matte-plush sandy-tan horns -->
    <linearGradient id="hornPlushGrad" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#f4ddb5" />
      <stop offset="56%" stop-color="#e3bc82" />
      <stop offset="100%" stop-color="#c99559" />
    </linearGradient>

    <linearGradient id="hornFarPlushGrad" x1="15%" y1="0%" x2="85%" y2="100%">
      <stop offset="0%" stop-color="#ebd2a6" />
      <stop offset="56%" stop-color="#d6aa70" />
      <stop offset="100%" stop-color="#b9834b" />
    </linearGradient>

    <linearGradient id="emblemFeltGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#eed5a5" />
      <stop offset="60%" stop-color="#d9b47a" />
      <stop offset="100%" stop-color="#be9057" />
    </linearGradient>

    <linearGradient id="tasselSilkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#eef0f5" />
      <stop offset="50%" stop-color="#cfd3dc" />
      <stop offset="100%" stop-color="#a5aab6" />
    </linearGradient>

    <!-- Official-proportion plump 3/4 bean silhouette (taller round head dome, gentle rear slope) -->
    <clipPath id="bodyClip">
      <path d="M126 78
               C162 76 206 94 234 126
               C252 147 259 175 248 197
               C237 217 204 225 152 224
               C102 223 70 210 56 184
               C44 161 48 124 68 100
               C83 84 103 79 126 78 Z" />
    </clipPath>

    <!-- Official horn & tail clips for minky plush texture overlay -->
    <clipPath id="hornNearClip">
      <path d="M140 107
               C132 103 128 96 131 90
               C135 84 143 85 148 89
               C151 77 159 61 168 53
               C174 48 182 51 184 59
               C186 71 182 88 178 99
               C173 111 153 114 140 107 Z" />
    </clipPath>
    <clipPath id="hornFarClip">
      <path d="M104 97
               C90 100 72 104 62 97
               C56 92 58 83 66 80
               C71 78 76 79 80 80
               C74 71 70 60 76 54
               C82 49 92 55 101 66
               C109 75 114 82 117 87
               C115 93 110 96 104 97 Z" />
    </clipPath>
    <clipPath id="tailClip">
      <path d="M6 -6 C12 -19 24 -25 32 -18 C39 -12 36 0 28 4 C34 10 30 19 20 20 C11 20 4 13 4 4 Z" />
    </clipPath>

    <!-- Official tall half-lidded 3/4 eye clip paths -->
    <clipPath id="eyeLeftClip">
      <path d="M51.5 141.5 L68 152 C68.5 170.5 64.5 182.5 58.5 182 C52 181.5 49.5 164 51.5 141.5 Z" />
    </clipPath>
    <clipPath id="eyeRightClip">
      <path d="M97 151.5 L129.5 143.5 C131.5 166.5 126.5 184.5 113.5 185.5 C101 186 95.5 171 97 151.5 Z" />
    </clipPath>
  </defs>

  <!-- Soft cozy ground shadow -->
  <ellipse id="ground-shadow" cx="154" cy="231" rx="90" ry="12.5" fill="#2c2930" opacity="0.2" />

  <!-- Master Flip & Lift Wrapper -->
  <g id="pet-flip-group" transform="translate(160, 0) scale(1, 1) translate(-160, 0)">
    <g id="pet-lift-group" transform="translate(0, 0)">

      <!-- Main Squash & Stretch Body Pivot -->
      <g id="pet-squash-group" transform="translate(152, 220) scale(1, 1) rotate(0) translate(-152, -220)">

        <!-- ================= BACK RIBBONS & PLUSH TAIL ================= -->
        <g id="tail-root-group">
          <!-- Back hanging ribbon -->
          <g id="ribbon-back" transform="translate(248, 178) rotate(0)">
            <path d="M-3 0 C-1 25 4 52 9 80 L15 76 L20 79 C15 50 9 23 6 -1 Z"
                  fill="#232229" stroke="#1e1c22" stroke-width="1.9" stroke-linejoin="round" />
            <path d="M-1.5 2 C0.5 26 5 51 10 77" fill="none" stroke="#cf3834" stroke-width="1.5" />
            <path d="M5 1 C8 25 13.5 51 18.8 76" fill="none" stroke="#cf3834" stroke-width="1.5" />
            <path d="M7.5 46 L12.2 51.5 L8.5 57.5 L4.2 52 Z M10.2 57.5 L15 63 L11.2 69 L7 63.5 Z"
                  fill="none" stroke="#f0d690" stroke-width="1.4" stroke-linejoin="round" />
            <path d="M5.8 41 L11 40 M10 73 L16 72" stroke="#f0d690" stroke-width="1.15" stroke-linecap="round" />
            <circle cx="8.2" cy="51.8" r="1.1" fill="#f7e4aa" />
            <circle cx="11" cy="63.3" r="1.1" fill="#f7e4aa" />
          </g>

          <!-- Soft minky plush 2-lobed sandy-tan tail puff -->
          <g id="tail-tip-group" transform="translate(248, 166) rotate(0)">
            <path d="M-12 -5 C-2 -9 9 -11 16 -8 C19 -2 16 8 8 11 C-2 13 -12 10 -15 4 Z"
                  fill="#49484d" stroke="#2d2b30" stroke-width="2" />
            <path d="M6 -6 C12 -19 24 -25 32 -18 C39 -12 36 0 28 4 C34 10 30 19 20 20 C11 20 4 13 4 4 Z"
                  fill="#ecd2a2" />
            <g clip-path="url(#tailClip)">
              <path d="M5 6 C10 13 18 15 27 12 C30 15 26 20 19 20 C11 20 5 13 5 6 Z" fill="#d29f66" />
              <path d="M11 -11 C15 -17 21 -20 26 -17 C22 -14 17 -12 12 -7 Z" fill="#faf0da" opacity="0.72" />
              <rect x="0" y="-28" width="42" height="52" fill="url(#minkyTex)" opacity="0.92" />
            </g>
            <path d="M6 -6 C12 -19 24 -25 32 -18 C39 -12 36 0 28 4 C34 10 30 19 20 20 C11 20 4 13 4 4 Z"
                  fill="none" stroke="#785132" stroke-width="2.1" stroke-linejoin="round" />
            <path d="M15 3.5 C20 4.5 24 4.5 27.5 3.5" fill="none" stroke="#8a5e3a" stroke-width="1.4" stroke-linecap="round" />
          </g>

          <!-- Front hanging ribbon -->
          <g id="ribbon-front" transform="translate(239, 180) rotate(0)">
            <path d="M-4 0 C-6 26 -8 54 -10 82 L-3.5 78 L2.5 83 C3.5 55 4.5 26 5.5 0 Z"
                  fill="#232229" stroke="#1e1c22" stroke-width="1.9" stroke-linejoin="round" />
            <path d="M-2.5 2 C-4.5 26 -6.5 53 -8.2 79.5" fill="none" stroke="#d93c36" stroke-width="1.6" />
            <path d="M3.8 2 C3.2 26 2.2 53 1.2 80.5" fill="none" stroke="#d93c36" stroke-width="1.6" />
            <path d="M-4 0 L5.5 0 L4.5 16 L-5 12 Z" fill="#15141a" opacity="0.68" />
            <path d="M-6 41 L0 41" stroke="#f2d991" stroke-width="1.25" stroke-linecap="round" />
            <path d="M-3 46 L2 52 L-3 58 L-8 52 Z M-3 58 L2 64 L-3 70 L-8 64 Z"
                  fill="none" stroke="#f2d991" stroke-width="1.5" stroke-linejoin="round" />
            <path d="M-6 74 L0 74" stroke="#f2d991" stroke-width="1.25" stroke-linecap="round" />
            <circle cx="-3" cy="52" r="1.2" fill="#fff0b8" />
            <circle cx="-3" cy="64" r="1.2" fill="#fff0b8" />
          </g>

          <!-- Tail-base black-and-crimson sash wrap -->
          <path d="M238 158 C247 164 251 177 246 190 C240 192 234 189 232 184 C236 174 235 165 231 159 Z"
                fill="#232229" stroke="#1e1c22" stroke-width="1.9" stroke-linejoin="round" />
          <path d="M236 160 C244 166 247 176 243 187" fill="none" stroke="#d93c36" stroke-width="1.7" stroke-linecap="round" />
        </g>

        <!-- ================= FAR-SIDE LEGS (Soft cream minky paws) ================= -->
        <g id="leg-front-far" transform="translate(96, 214)">
          <ellipse cx="0" cy="4" rx="15" ry="9.5" fill="#ebe3d7" stroke="#75685f" stroke-width="1.9" />
          <path d="M-12.5 2 C-5.5 7.5 5.5 7.5 12.5 2 C10.5 9.5 5 13 0 13 C-5 13 -10.5 9.5 -12.5 2 Z" fill="#cfc3b8" />
        </g>
        <g id="leg-back-far" transform="translate(208, 213)">
          <ellipse cx="0" cy="4" rx="14.5" ry="9.5" fill="#ebe3d7" stroke="#75685f" stroke-width="1.9" />
          <path d="M-12 2 C-5 7.5 5 7.5 12 2 C10 9.5 5 13 0 13 C-5 13 -10 9.5 -12 2 Z" fill="#cfc3b8" />
        </g>

        <!-- ================= DORSAL SPINES (Official 3 dark matte-plush triangular crests) ================= -->
        <g id="dorsal-spines">
          <!-- Spine 3 (rear back) -->
          <path d="M204 104 C212 94 221 94 224 102 C226 108 222 115 216 118 Z"
                fill="#39383e" stroke="#26252a" stroke-width="2" stroke-linejoin="round" />
          <!-- Spine 2 (mid back) -->
          <path d="M174 86 C183 71 194 71 199 82 C202 90 198 99 190 103 Z"
                fill="#39383e" stroke="#26252a" stroke-width="2" stroke-linejoin="round" />
          <path d="M190 74 C196 78 199 86 196 95 L190 100 C193 91 192 81 190 74 Z" fill="#29282e" />

          <!-- Spine 1 (tall iconic crown crest peaking between horns!) -->
          <path d="M115 86 C123 56 135 42 142 44 C150 46 156 69 152 89 Z"
                fill="#39383e" stroke="#26252a" stroke-width="2.1" stroke-linejoin="round" />
          <path d="M142 45 C149 50 154 68 150 87 L139 87 C144 73 144 57 142 45 Z" fill="#28272d" />
          <path d="M122 78 C126 64 132 52 138 48 C135 55 130 66 127 79 Z" fill="#54525a" />
        </g>

        <!-- ================= FAR HORN (Corrected official orientation: forward-left stubby prong + tall up-left tip!) ================= -->
        <g id="horn-far">
          <path d="M104 97
                   C90 100 72 104 62 97
                   C56 92 58 83 66 80
                   C71 78 76 79 80 80
                   C74 71 70 60 76 54
                   C82 49 92 55 101 66
                   C109 75 114 82 117 87
                   C115 93 110 96 104 97 Z"
                fill="url(#hornFarPlushGrad)" />
          <g clip-path="url(#hornFarClip)">
            <path d="M60 95 C72 101 89 99 105 95 C112 93 116 90 117 86 C108 89 94 91 81 88 C72 86 64 89 60 95 Z"
                  fill="#bc854d" opacity="0.82" />
            <path d="M77 58 C82 63 88 71 93 78" fill="none" stroke="#fbf0db" stroke-width="2.6" stroke-linecap="round" opacity="0.65" />
            <rect x="52" y="46" width="72" height="62" fill="url(#minkyTex)" opacity="0.9" />
          </g>
          <path d="M104 97
                   C90 100 72 104 62 97
                   C56 92 58 83 66 80
                   C71 78 76 79 80 80
                   C74 71 70 60 76 54
                   C82 49 92 55 101 66
                   C109 75 114 82 117 87
                   C115 93 110 96 104 97 Z"
                fill="none" stroke="#754f30" stroke-width="2.1" stroke-linejoin="round" />
        </g>

        <!-- ================= MAIN PLUMP BEAN BODY (Warm Matte Charcoal + Full-Surface Minky Plush Texture!) ================= -->
        <g id="bean-body-group">
          <!-- Soft velvet plush outer halo (creates genuine soft fuzzy plush edge without spiky thorns!) -->
          <path d="M126 78
                   C162 76 206 94 234 126
                   C252 147 259 175 248 197
                   C237 217 204 225 152 224
                   C102 223 70 210 56 184
                   C44 161 48 124 68 100
                   C83 84 103 79 126 78 Z"
                fill="none" stroke="#5c5a61" stroke-width="5.2" opacity="0.32" stroke-linejoin="round" />

          <!-- Warm matte charcoal plush base (faithful to official Chongyue plush fabric!) -->
          <path id="bean-body-base"
                d="M126 78
                   C162 76 206 94 234 126
                   C252 147 259 175 248 197
                   C237 217 204 225 152 224
                   C102 223 70 210 56 184
                   C44 161 48 124 68 100
                   C83 84 103 79 126 78 Z"
                fill="#504e54" />

          <!-- All cel shading, full-surface baked minky plush texture, & foreshortened flank emblem -->
          <g clip-path="url(#bodyClip)">
            <!-- 1. Soft upper plush velvet lit plane -->
            <path d="M52 128
                     C68 92 104 78 140 79
                     C184 80 222 100 245 136
                     C222 117 188 105 150 105
                     C110 105 76 115 52 128 Z"
                  fill="#626068" />

            <!-- 2. Soft upper-left velvet sheen rim (keeps crisp readability on dark wallpapers!) -->
            <path d="M56 128
                     C71 98 99 85 130 83
                     C105 89 80 103 62 130 Z"
                  fill="#7c7a84" opacity="0.52" />

            <!-- 3. Primary soft plush cel shadow (warm-cool charcoal underbelly & rear) -->
            <path d="M48 168
                     C66 196 106 208 156 207
                     C202 206 236 192 254 163
                     L264 234 L42 234 Z"
                  fill="#3b393f" />

            <!-- 4. Deep cozy underside shadow -->
            <path d="M62 197
                     C86 216 122 223 162 222
                     C204 221 236 210 250 191
                     L258 234 L52 234 Z"
                  fill="#2c2a30" />

            <!-- 5. Soft warm peach-tan bounce rim along bottom-left cheek -->
            <path d="M64 192
                     C82 210 112 218 144 218
                     C114 215 86 207 64 192 Z"
                  fill="#a68173" opacity="0.38" />

            <!-- 6. Soft cast shadow under near horn, beads & tassel -->
            <path d="M126 98 C134 118 158 122 184 115 C186 120 182 126 174 128 C152 132 130 124 123 108 Z"
                  fill="#302e35" opacity="0.58" />
            <path d="M184 118 C192 136 198 154 204 170 L189 173 C185 156 183 138 181 120 Z"
                  fill="#2d2b32" opacity="0.36" />

            <!-- 7. Official Foreshortened Felt-Appliqué Flank Emblem (tucked naturally on rear-right curve!) -->
            <g id="flank-emblem">
              <path d="M236 128
                       C249 135 258 153 255 174
                       C252 189 242 199 232 203
                       C236 190 237 176 232 162
                       C228 151 228 138 236 128 Z"
                    fill="url(#emblemFeltGrad)" stroke="#825b35" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M237 132 C247 139 253 154 251 171 C249 183 242 192 235 197"
                    fill="none" stroke="#fff4dc" stroke-width="1.15" stroke-dasharray="2.8 3" stroke-linecap="round" opacity="0.78" />
              <path d="M242 150 C248 156 250 167 246 176 C243 170 241 164 239 159 C239 155 240 152 242 150 Z"
                    fill="#3d3b42" stroke="#825b35" stroke-width="1" />
            </g>

            <!-- 8. FULL-SURFACE BAKED CRYSTAL SUPER-SOFT MINKY PLUSH TEXTURE OVERLAY (transparent alpha, zero hue shift!) -->
            <rect x="40" y="72" width="228" height="160" fill="url(#minkyTex)" opacity="1" />
          </g>

          <!-- Soft warm-charcoal plush outline (slightly softer stroke for cuddly plushie feel) -->
          <path id="bean-body-outline"
                d="M126 78
                   C162 76 206 94 234 126
                   C252 147 259 175 248 197
                   C237 217 204 225 152 224
                   C102 223 70 210 56 184
                   C44 161 48 124 68 100
                   C83 84 103 79 126 78 Z"
                fill="none" stroke="#2c2930" stroke-width="2.4" stroke-linejoin="round" />
        </g>

        <!-- ================= NEAR-SIDE LEGS (Plump soft ivory-cream minky nub paws!) ================= -->
        <g id="leg-front-near" transform="translate(168, 217)">
          <ellipse cx="0" cy="4" rx="18" ry="11" fill="#f7f0e4" stroke="#72645a" stroke-width="2" />
          <path d="M-15 -1 C-5.5 3.2 5.5 3.2 15 -1 C11.8 -6 5 -7.2 0 -7.2 C-5 -7.2 -11.8 -6 -15 -1 Z"
                fill="#d8cabd" />
          <path d="M-14.5 6.5 C-6.5 12.5 6.5 12.5 14.5 6.5 C10.5 13 5 14.5 0 14.5 C-5 14.5 -10.5 13 -14.5 6.5 Z"
                fill="#e4d6c9" />
        </g>
        <g id="leg-back-near" transform="translate(222, 212)">
          <ellipse cx="0" cy="4" rx="15" ry="9.5" fill="#f7f0e4" stroke="#72645a" stroke-width="1.9" />
          <path d="M-12.5 -1 C-4 2.8 4 2.8 12.5 -1 C9 -5.2 4 -5.8 0 -5.8 C-4 -5.8 -9 -5.2 -12.5 -1 Z"
                fill="#d8cabd" />
          <path d="M-12 5.8 C-5 11.2 5 11.2 12 5.8 C8 11.8 4 12.8 0 12.8 C-4 12.8 -8 11.8 -12 5.8 Z"
                fill="#e4d6c9" />
        </g>

        <!-- ================= FACE GROUP (EXACT Official Chongyue Bean Proportions!) ================= -->
        <g id="face-group" transform="translate(0, 0)">
          <!-- Official higher, closer-set oval warm cream dot eyebrows (麻吕眉) -->
          <g id="eyebrows">
            <ellipse id="brow-left" cx="67.5" cy="126.5" rx="4.2" ry="6.6" transform="rotate(8 67.5 126.5)"
                     fill="#f4e0be" stroke="#856544" stroke-width="1" />
            <ellipse cx="66.8" cy="124.5" rx="1.4" ry="2" fill="#fffaf0" opacity="0.75" />

            <ellipse id="brow-right" cx="100.5" cy="129" rx="6.6" ry="5.2" transform="rotate(-24 100.5 129)"
                     fill="#f4e0be" stroke="#856544" stroke-width="1" />
            <ellipse cx="99.5" cy="127.5" rx="2.1" ry="1.5" transform="rotate(-24 99.5 127.5)" fill="#fffaf0" opacity="0.75" />
          </g>

          <!-- Faint cozy plush blush (subtle warmth) -->
          <g id="base-cheek-tint" opacity="0.22">
            <ellipse cx="52" cy="179" rx="6.5" ry="3.2" fill="#f58476" />
            <ellipse cx="131" cy="182" rx="9" ry="4" fill="#f58476" />
          </g>

          <!-- Extra Happy Blush (fades in when petted!) -->
          <g id="blush-group" opacity="0">
            <ellipse cx="52" cy="179" rx="8.5" ry="4.4" fill="#f7796a" opacity="0.72" />
            <path d="M48 178 L50 181 M52 178 L54 181" stroke="#d94e45" stroke-width="1.15" stroke-linecap="round" opacity="0.78" />
            <ellipse cx="131" cy="182" rx="11" ry="5.2" fill="#f7796a" opacity="0.72" />
            <path d="M126 181 L128 184 M130 181 L132 184 M134 181 L136 184" stroke="#d94e45" stroke-width="1.15" stroke-linecap="round" opacity="0.78" />
          </g>

          <!-- EYES: Official Normal (EXACT tall 3/4 half-lidded burnt-orange eyes + long crisp slanted upper lid!) -->
          <g id="eyes-normal">
            <!-- Viewer's left eye (hugging left cheek contour, tall narrow vertical D-shape) -->
            <g clip-path="url(#eyeLeftClip)">
              <rect x="47" y="138" width="25" height="48" fill="url(#eyeBaseGrad)" />
              <path d="M48 140 L71 154 L71 161 L48 147 Z" fill="#a82d14" opacity="0.38" />
              <ellipse cx="59" cy="177" rx="7" ry="5.5" fill="#ffe48f" opacity="0.72" />
              <circle cx="63.5" cy="158" r="2" fill="#fffaf0" opacity="0.9" />
            </g>
            <path d="M51.5 141.5 L68 152 C68.5 170.5 64.5 182.5 58.5 182 C52 181.5 49.5 164 51.5 141.5 Z"
                  fill="none" stroke="#2c2426" stroke-width="1.9" stroke-linejoin="round" />
            <!-- Crisp official slanted upper eyelid bar -->
            <path d="M49 139.5 L71 153.5" stroke="#1e1b20" stroke-width="3.6" stroke-linecap="round" />

            <!-- Viewer's right eye (tall plump rounded vertical D-shape + iconic LONG straight slanted eyelid bar!) -->
            <g clip-path="url(#eyeRightClip)">
              <rect x="93" y="140" width="42" height="50" fill="url(#eyeBaseGrad)" />
              <path d="M94 151 L133 141 L133 150 L94 159.5 Z" fill="#a82d14" opacity="0.38" />
              <ellipse cx="114" cy="180" rx="12" ry="6.5" fill="#ffe48f" opacity="0.78" />
              <ellipse cx="113.5" cy="166" rx="7" ry="7.5" fill="#d9481c" opacity="0.2" />
              <circle cx="121.5" cy="158.5" r="2.8" fill="#fffaf0" opacity="0.92" />
              <circle cx="106.5" cy="174.5" r="1.4" fill="#fff5d8" opacity="0.82" />
            </g>
            <path d="M97 151.5 L129.5 143.5 C131.5 166.5 126.5 184.5 113.5 185.5 C101 186 95.5 171 97 151.5 Z"
                  fill="none" stroke="#2c2426" stroke-width="2" stroke-linejoin="round" />
            <!-- Iconic LONG straight dark slanted upper eyelid bar extending past both corners! -->
            <path d="M92.5 152.8 L137.5 141.2" stroke="#1e1b20" stroke-width="4" stroke-linecap="round" />
          </g>

          <!-- EYES: Blink / Closed -->
          <g id="eyes-blink" display="none">
            <path d="M51 160 Q59 167 68 162" fill="none" stroke="#1e1b20" stroke-width="3.2" stroke-linecap="round" />
            <path d="M96 164 Q113 172 132 161" fill="none" stroke="#1e1b20" stroke-width="3.6" stroke-linecap="round" />
          </g>

          <!-- EYES: Happy Squinting (^ ^) when petted -->
          <g id="eyes-happy" display="none">
            <path d="M51 164 Q59 150 68 163" fill="none" stroke="#1e1b20" stroke-width="3.5" stroke-linecap="round" />
            <path d="M96 165 Q113 148 132 162" fill="none" stroke="#1e1b20" stroke-width="3.8" stroke-linecap="round" />
            <path d="M53.5 166.5 Q59 160 65.5 165.5" fill="none" stroke="#f5833d" stroke-width="1.8" stroke-linecap="round" opacity="0.82" />
            <path d="M102 168 Q113 158.5 126 166" fill="none" stroke="#f5833d" stroke-width="2" stroke-linecap="round" opacity="0.82" />
          </g>

          <!-- EYES: Fierce Martial Arts Glare (劲！) -->
          <g id="eyes-fierce" display="none">
            <path d="M51 146 L69 157 C68.5 170 63.5 178 58 177 C52 176 49.5 162 51 146 Z"
                  fill="url(#eyeFierceGrad)" stroke="#1e1b20" stroke-width="2" />
            <circle cx="61.5" cy="162" r="2.2" fill="#fffde0" />
            <path d="M48.5 143.5 L72 159" stroke="#1e1b20" stroke-width="4" stroke-linecap="round" />

            <path d="M96 157 L131 146.5 C132 164 126 178 113.5 179 C101.5 179.5 95.5 168 96 157 Z"
                  fill="url(#eyeFierceGrad)" stroke="#1e1b20" stroke-width="2.1" />
            <circle cx="116" cy="164" r="3.2" fill="#fffde0" />
            <path d="M92 158.5 L138 144" stroke="#1e1b20" stroke-width="4.4" stroke-linecap="round" />
          </g>

          <!-- EYES: Sleep / Dozing -->
          <g id="eyes-sleep" display="none">
            <path d="M52 163 Q60 171 68 166" fill="none" stroke="#1e1b20" stroke-width="3" stroke-linecap="round" />
            <path d="M97 166 Q114 176 131 164" fill="none" stroke="#1e1b20" stroke-width="3.3" stroke-linecap="round" />
          </g>

          <!-- EYES: Surprised / Picked up -->
          <g id="eyes-surprised" display="none">
            <ellipse cx="60" cy="161" rx="8.5" ry="14" fill="url(#eyeBaseGrad)" stroke="#1e1b20" stroke-width="2.1" />
            <ellipse cx="60" cy="161" rx="4.2" ry="7" fill="#c93e18" opacity="0.38" />
            <ellipse cx="60" cy="170" rx="5.2" ry="3.5" fill="#ffe694" opacity="0.78" />
            <circle cx="63" cy="155" r="2.6" fill="#fffaf0" />

            <ellipse cx="114" cy="163" rx="14.5" ry="17" fill="url(#eyeBaseGrad)" stroke="#1e1b20" stroke-width="2.2" />
            <ellipse cx="114" cy="163" rx="7.2" ry="8.5" fill="#c93e18" opacity="0.36" />
            <ellipse cx="114" cy="174" rx="9.2" ry="4.6" fill="#ffe694" opacity="0.82" />
            <circle cx="120" cy="155.5" r="3.6" fill="#fffaf0" />
            <circle cx="108.5" cy="170" r="1.8" fill="#fff5d8" />
          </g>

          <!-- EYES: Tea-sipping Content -->
          <g id="eyes-tea" display="none">
            <path d="M51.5 151 L68 158 C67.5 170 63.5 177 58.5 176.5 C53 176 50.5 164 51.5 151 Z"
                  fill="url(#eyeBaseGrad)" stroke="#1e1b20" stroke-width="1.9" />
            <circle cx="62.5" cy="163" r="1.7" fill="#fffaf0" />
            <path d="M49.5 149.5 L70.5 159" stroke="#1e1b20" stroke-width="3.4" stroke-linecap="round" />

            <path d="M97 158 L130 151.5 C131 167 125.5 179.5 113.5 180 C102 180.5 96.5 169.5 97 158 Z"
                  fill="url(#eyeBaseGrad)" stroke="#1e1b20" stroke-width="2" />
            <circle cx="120.5" cy="162" r="2.3" fill="#fffaf0" />
            <path d="M93.5 159 L135.5 150" stroke="#1e1b20" stroke-width="3.6" stroke-linecap="round" />
          </g>

          <!-- Official lower, delicate tiny :3 / shallow w stitched mouth -->
          <path id="mouth-normal" d="M71.5 178 Q75 182 78.5 177.5 Q82 182 86 178.2"
                fill="none" stroke="#1e1b20" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
          <path id="mouth-happy" display="none" d="M70 177 Q74.5 184 79 177 Q83.5 184 88 177"
                fill="none" stroke="#1e1b20" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          <ellipse id="mouth-surprised" display="none" cx="79" cy="180" rx="4" ry="4.8"
                   fill="#6b3038" stroke="#1e1b20" stroke-width="1.9" />
          <path id="mouth-fierce" display="none" d="M72.5 180 Q79 176 85.5 180"
                fill="none" stroke="#1e1b20" stroke-width="2.4" stroke-linecap="round" />
        </g>

        <!-- ================= BACK HALF OF HORN PRAYER BEADS (Wraps 360° behind horn!) ================= -->
        <g id="prayer-beads-back">
          <!-- Crimson beads wrapping behind the upper-left base of the near horn -->
          <circle cx="150" cy="79" r="4" fill="#a82029" stroke="#521017" stroke-width="1.2" />
          <circle cx="158" cy="77" r="3.9" fill="#991c24" stroke="#4d0e15" stroke-width="1.2" />
          <!-- Gold beads wrapping up behind the outer-right base of the near horn -->
          <circle cx="184" cy="104" r="4.2" fill="#d9a136" stroke="#6e4614" stroke-width="1.2" />
          <circle cx="185" cy="96" r="4" fill="#c78e28" stroke="#633e11" stroke-width="1.2" />
        </g>

        <!-- ================= NEAR HORN (Corrected official orientation: forward-left stubby prong + tall plump main horn!) ================= -->
        <g id="horn-near">
          <path d="M140 107
                   C132 103 128 96 131 90
                   C135 84 143 85 148 89
                   C151 77 159 61 168 53
                   C174 48 182 51 184 59
                   C186 71 182 88 178 99
                   C173 111 153 114 140 107 Z"
                fill="url(#hornPlushGrad)" />
          <g clip-path="url(#hornNearClip)">
            <!-- Soft warm plush shadow on lower-right side -->
            <path d="M138 106
                     C152 112 169 109 177 98
                     C183 88 185 73 184 59
                     C180 73 175 88 167 96
                     C158 103 147 104 138 100 Z"
                  fill="#c78e57" />
            <!-- Soft matte cream fabric top highlight -->
            <path d="M156 79 C161 68 167 59 173 57" fill="none" stroke="#fcf2df" stroke-width="2.8" stroke-linecap="round" opacity="0.72" />
            <path d="M136 91 C140 89 144 90 146 92" fill="none" stroke="#fcf2df" stroke-width="2" stroke-linecap="round" opacity="0.65" />
            <!-- Full-surface minky plush texture on horn too! -->
            <rect x="124" y="46" width="66" height="72" fill="url(#minkyTex)" opacity="0.9" />
          </g>
          <path d="M140 107
                   C132 103 128 96 131 90
                   C135 84 143 85 148 89
                   C151 77 159 61 168 53
                   C174 48 182 51 184 59
                   C186 71 182 88 178 99
                   C173 111 153 114 140 107 Z"
                fill="none" stroke="#754f30" stroke-width="2.2" stroke-linejoin="round" />
        </g>

        <!-- ================= HORN PRAYER BEADS (Front half of full 360° collar ring!) ================= -->
        <g id="prayer-beads">
          <path d="M144 81 Q124 91 129 106 Q142 117 167 115 Q180 113 184 104"
                fill="none" stroke="#4d141a" stroke-width="2.3" stroke-linecap="round" />

          <!-- 6 Cinnabar-Red Beads curving from top-left down to front-bottom -->
          <g fill="#cc2a34" stroke="#5e131b" stroke-width="1.25">
            <circle cx="142" cy="82" r="4.1" />
            <circle cx="134" cy="86.5" r="4.2" />
            <circle cx="129" cy="93.5" r="4.3" />
            <circle cx="129" cy="101.5" r="4.3" />
            <circle cx="134" cy="108.5" r="4.3" />
            <circle cx="141.5" cy="112.5" r="4.3" />
          </g>
          <g fill="#911722" opacity="0.7">
            <circle cx="143.3" cy="83.3" r="2.1" />
            <circle cx="135.3" cy="87.8" r="2.2" />
            <circle cx="130.3" cy="94.8" r="2.2" />
            <circle cx="130.3" cy="102.8" r="2.2" />
            <circle cx="135.3" cy="109.8" r="2.2" />
            <circle cx="142.8" cy="113.8" r="2.2" />
          </g>
          <g fill="#ffd4d8">
            <circle cx="140.6" cy="80.6" r="1.2" />
            <circle cx="132.6" cy="85.1" r="1.2" />
            <circle cx="127.6" cy="92.1" r="1.2" />
            <circle cx="127.6" cy="100.1" r="1.2" />
            <circle cx="132.6" cy="107.1" r="1.2" />
            <circle cx="140.1" cy="111.1" r="1.2" />
          </g>

          <!-- 4 Golden-Yellow Beads neatly along bottom-right curving up around horn base -->
          <g fill="#edb748" stroke="#754c18" stroke-width="1.25">
            <circle cx="150.5" cy="114.8" r="4.4" />
            <circle cx="160" cy="115.4" r="4.4" />
            <circle cx="169.5" cy="114.5" r="4.4" />
            <circle cx="178.5" cy="111.5" r="4.4" />
          </g>
          <g fill="#ba7b1e" opacity="0.7">
            <circle cx="151.8" cy="116.1" r="2.2" />
            <circle cx="161.3" cy="116.7" r="2.2" />
            <circle cx="170.8" cy="115.8" r="2.2" />
            <circle cx="179.8" cy="112.8" r="2.2" />
          </g>
          <g fill="#fff8dc">
            <circle cx="149.1" cy="113.4" r="1.25" />
            <circle cx="158.6" cy="114" r="1.25" />
            <circle cx="168.1" cy="113.1" r="1.25" />
            <circle cx="177.1" cy="110.1" r="1.25" />
          </g>
        </g>

        <!-- ================= SILVERY-GRAY SILKY TASSEL (Official straight fanned silky threads!) ================= -->
        <g id="tassel-group" transform="translate(182, 114) rotate(0)">
          <!-- Knot right at the outer gold bead -->
          <circle cx="3" cy="3" r="4" fill="#dfe3eb" stroke="#5a6070" stroke-width="1.5" />
          <circle cx="1.8" cy="1.8" r="1.3" fill="#ffffff" opacity="0.9" />
          <rect x="1.5" y="6" width="8.5" height="3.8" rx="1.8" transform="rotate(-16 5 8)"
                fill="#c5cad6" stroke="#5a6070" stroke-width="1.3" />
          <path d="M2.5 8 L9 6.2" stroke="#f0d080" stroke-width="1.15" stroke-linecap="round" />

          <!-- Soft silky flared tassel fanning gracefully down the side -->
          <path d="M2.5 10
                   C2 25 2 43 4 58
                   L7.5 55.5 L10.5 60.5 L14.5 56 L18 60 L21.5 55.5 L25 58 L28.5 52.5
                   C24 38 18 24 11 9.2 Z"
                fill="url(#tasselSilkGrad)" stroke="#5a6070" stroke-width="1.7" stroke-linejoin="round" />
          <path d="M9.5 10 C14 24 19 38 23.5 55.5 L28.5 52.5 C24 38 18 24 11 9.2 Z"
                fill="#969cad" opacity="0.65" />
          <path d="M6 11.5 C7 27 8.5 42 10.5 57.5 L14.5 56 C12.5 41 10.5 26 8.5 11 Z"
                fill="#aeb4c4" opacity="0.48" />
          <path d="M3.2 18 C5 17 8 16.5 10.5 17.5 L11.5 22 C8.5 21 5.5 21.5 3 22.5 Z"
                fill="#ffffff" opacity="0.65" />
          <path d="M5 11.5 C5 26 5.5 40 7 55" fill="none" stroke="#6b7182" stroke-width="1.05" />
          <path d="M7.8 11.2 C9.2 26 11 41 13.5 55.5" fill="none" stroke="#6b7182" stroke-width="1.05" />
          <path d="M10 10.8 C13 25 16.5 40 20 55" fill="none" stroke="#6b7182" stroke-width="1" />
          <path d="M22.5 39 Q27 45 29.5 50.5" fill="none" stroke="#b8becd" stroke-width="1.3" stroke-linecap="round" />
        </g>

        <!-- ================= PROPS (Celadon Yan Teacup with Animated Steam & Sleep Bubble) ================= -->
        <g id="prop-tea" display="none" transform="translate(14, 204)">
          <ellipse cx="12" cy="21" rx="15" ry="4" fill="#2c2930" opacity="0.2" />
          <g id="tea-steam">
            <path d="M7 -6 C4 -13 11 -16 8 -23" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.85" />
            <path d="M16 -8 C13 -15 20 -18 17 -25" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.74" />
          </g>
          <path d="M-1 0 L25 0 C24 13 19 19 12 19 C5 19 0 13 -1 0 Z"
                fill="#b8d4c4" stroke="#3c5448" stroke-width="2" />
          <path d="M14 1 L24 1 C23 12 18.5 18 12 18.5 C16 14 16.5 7 14 1 Z" fill="#89ad9a" />
          <ellipse cx="12" cy="0" rx="13" ry="3.8" fill="#dfa94e" stroke="#3c5448" stroke-width="1.8" />
          <ellipse cx="10" cy="-0.5" rx="6" ry="1.4" fill="#ffe194" opacity="0.78" />
          <path d="M5 19.5 L19 19.5" stroke="#3c5448" stroke-width="2.3" stroke-linecap="round" />
        </g>

        <g id="prop-sleep-bubble" display="none" transform="translate(78, 181)">
          <circle cx="0" cy="0" r="8.5" fill="#d8efff" fill-opacity="0.62" stroke="#6c94b8" stroke-width="1.5" />
          <circle cx="-2.8" cy="-2.8" r="2.5" fill="#ffffff" opacity="0.92" />
          <circle cx="2.5" cy="3" r="1.1" fill="#ffffff" opacity="0.65" />
        </g>

      </g>
    </g>
  </g>
</svg>
`;
}

export class ChongyueRenderer {
  private root: HTMLElement;
  private groundShadow!: SVGEllipseElement;
  private flipGroup!: SVGGElement;
  private liftGroup!: SVGGElement;
  private squashGroup!: SVGGElement;
  private tailTipGroup!: SVGGElement;
  private ribbonFront!: SVGGElement;
  private ribbonBack!: SVGGElement;
  private tasselGroup!: SVGGElement;
  private faceGroup!: SVGGElement;
  private blushGroup!: SVGGElement;
  private legFrontNear!: SVGGElement;
  private legBackNear!: SVGGElement;
  private legFrontFar!: SVGGElement;
  private legBackFar!: SVGGElement;
  private propTea!: SVGGElement;
  private teaSteam!: SVGGElement;
  private propSleepBubble!: SVGGElement;

  private eyeGroups: Record<Expression, SVGGElement>;
  private mouthNormal!: SVGPathElement;
  private mouthHappy!: SVGPathElement;
  private mouthSurprised!: SVGEllipseElement;
  private mouthFierce!: SVGPathElement;

  constructor(container: HTMLElement) {
    this.root = container;
    const minkyUrl = getMinkyPlushTextureUrl();
    this.root.innerHTML = buildChongyueSvg(minkyUrl);

    const q = <T extends Element>(sel: string): T => {
      const el = this.root.querySelector(sel);
      if (!el) throw new Error(`Missing SVG element: ${sel}`);
      return el as T;
    };

    this.groundShadow = q("#ground-shadow");
    this.flipGroup = q("#pet-flip-group");
    this.liftGroup = q("#pet-lift-group");
    this.squashGroup = q("#pet-squash-group");
    this.tailTipGroup = q("#tail-tip-group");
    this.ribbonFront = q("#ribbon-front");
    this.ribbonBack = q("#ribbon-back");
    this.tasselGroup = q("#tassel-group");
    this.faceGroup = q("#face-group");
    this.blushGroup = q("#blush-group");
    this.legFrontNear = q("#leg-front-near");
    this.legBackNear = q("#leg-back-near");
    this.legFrontFar = q("#leg-front-far");
    this.legBackFar = q("#leg-back-far");
    this.propTea = q("#prop-tea");
    this.teaSteam = q("#tea-steam");
    this.propSleepBubble = q("#prop-sleep-bubble");

    this.eyeGroups = {
      normal: q("#eyes-normal"),
      blink: q("#eyes-blink"),
      happy: q("#eyes-happy"),
      fierce: q("#eyes-fierce"),
      sleep: q("#eyes-sleep"),
      surprised: q("#eyes-surprised"),
      tea: q("#eyes-tea"),
    };

    this.mouthNormal = q("#mouth-normal");
    this.mouthHappy = q("#mouth-happy");
    this.mouthSurprised = q("#mouth-surprised");
    this.mouthFierce = q("#mouth-fierce");
  }

  public render(pose: RigPose): void {
    // 1. Horizontal facing flip around center x = 160
    this.flipGroup.setAttribute(
      "transform",
      `translate(160, 0) scale(${pose.facing}, 1) translate(-160, 0)`
    );

    // 2. Lift + lunge offset & shadow response
    this.liftGroup.setAttribute(
      "transform",
      `translate(${pose.offsetX.toFixed(2)}, ${pose.offsetY.toFixed(2)})`
    );
    const liftFactor = Math.max(0.45, 1 + pose.offsetY / 110);
    this.groundShadow.setAttribute("cx", (154 + pose.offsetX * pose.facing).toFixed(1));
    this.groundShadow.setAttribute("rx", (90 * liftFactor * pose.scaleX).toFixed(1));
    this.groundShadow.setAttribute("ry", (12.5 * liftFactor).toFixed(1));
    this.groundShadow.setAttribute("opacity", (0.2 * Math.max(0.25, liftFactor)).toFixed(2));

    // 3. Breathing + Squash & Stretch + Body Tilt
    const breathY = 1 + Math.sin(pose.breathPhase) * 0.018;
    const breathX = 1 - Math.sin(pose.breathPhase) * 0.012;
    const sx = pose.scaleX * breathX;
    const sy = pose.scaleY * breathY;
    this.squashGroup.setAttribute(
      "transform",
      `translate(152, 220) scale(${sx.toFixed(4)}, ${sy.toFixed(4)}) rotate(${pose.bodyTilt.toFixed(2)}) translate(-152, -220)`
    );

    // 4. Cute bouncy stubby-leg waddle + frantic mid-air dangling paw kick!
    const wA = pose.walkAmp;
    const s1 = Math.sin(pose.walkPhase) * wA;
    const c1 = Math.max(0, Math.cos(pose.walkPhase)) * wA;
    const s2 = Math.sin(pose.walkPhase + Math.PI) * wA;
    const c2 = Math.max(0, Math.cos(pose.walkPhase + Math.PI)) * wA;

    const kA = pose.kickAmp;
    const k1 = Math.sin(pose.kickPhase) * kA;
    const k2 = Math.sin(pose.kickPhase + Math.PI) * kA;

    this.legFrontNear.setAttribute(
      "transform",
      `translate(${(168 + s1 * 6.5 + k1 * 4).toFixed(1)}, ${(217 - c1 * 6.5 + Math.abs(k1) * 3.5).toFixed(1)}) rotate(${(s1 * 14 + k1 * 24).toFixed(1)})`
    );
    this.legBackNear.setAttribute(
      "transform",
      `translate(${(222 + s2 * 6 + k2 * 4).toFixed(1)}, ${(212 - c2 * 6 + Math.abs(k2) * 3.5).toFixed(1)}) rotate(${(s2 * 14 + k2 * 24).toFixed(1)})`
    );
    this.legFrontFar.setAttribute(
      "transform",
      `translate(${(96 + s2 * 6.5 + k2 * 4).toFixed(1)}, ${(214 - c2 * 6.5 + Math.abs(k2) * 3.5).toFixed(1)}) rotate(${(s2 * 14 + k2 * 24).toFixed(1)})`
    );
    this.legBackFar.setAttribute(
      "transform",
      `translate(${(208 + s1 * 6 + k1 * 4).toFixed(1)}, ${(213 - c1 * 6 + Math.abs(k1) * 3.5).toFixed(1)}) rotate(${(s1 * 14 + k1 * 24).toFixed(1)})`
    );

    // 5. Pendulum physics: horn tassel, tail tip, and two black-red-gold ribbons
    this.tasselGroup.setAttribute(
      "transform",
      `translate(182, 114) rotate(${pose.tasselAngle.toFixed(2)})`
    );
    this.tailTipGroup.setAttribute(
      "transform",
      `translate(248, 166) rotate(${pose.tailAngle.toFixed(2)})`
    );
    this.ribbonFront.setAttribute(
      "transform",
      `translate(239, 180) rotate(${pose.ribbonFrontAngle.toFixed(2)})`
    );
    this.ribbonBack.setAttribute(
      "transform",
      `translate(248, 178) rotate(${pose.ribbonBackAngle.toFixed(2)})`
    );

    // 6. Subtle gaze offset
    const gx = (pose.lookX * 3.5).toFixed(2);
    const gy = (pose.lookY * 2.5).toFixed(2);
    this.faceGroup.setAttribute("transform", `translate(${gx}, ${gy})`);

    // 7. Blush
    this.blushGroup.setAttribute("opacity", pose.blushOpacity.toFixed(2));

    // 8. Expressions
    (Object.keys(this.eyeGroups) as Expression[]).forEach((key) => {
      this.eyeGroups[key].setAttribute("display", key === pose.expression ? "inline" : "none");
    });

    this.mouthNormal.setAttribute(
      "display",
      pose.expression === "normal" || pose.expression === "blink" || pose.expression === "sleep" || pose.expression === "tea"
        ? "inline"
        : "none"
    );
    this.mouthHappy.setAttribute("display", pose.expression === "happy" ? "inline" : "none");
    this.mouthSurprised.setAttribute("display", pose.expression === "surprised" ? "inline" : "none");
    this.mouthFierce.setAttribute("display", pose.expression === "fierce" ? "inline" : "none");

    // 9. Props (with animated drifting tea steam & breathing sleep bubble!)
    this.propTea.setAttribute("display", pose.showTea ? "inline" : "none");
    if (pose.showTea) {
      const syWave = -((pose.steamPhase * 6) % 7);
      const sxWave = Math.sin(pose.steamPhase * 2.5) * 1.6;
      const steamOp = 0.55 + Math.sin(pose.steamPhase * 2.5) * 0.3;
      this.teaSteam.setAttribute(
        "transform",
        `translate(${sxWave.toFixed(2)}, ${syWave.toFixed(2)})`
      );
      this.teaSteam.setAttribute("opacity", steamOp.toFixed(2));
    }
    this.propSleepBubble.setAttribute("display", pose.showSleep ? "inline" : "none");
    if (pose.showSleep) {
      const bubbleScale = 0.85 + Math.sin(pose.breathPhase * 0.9) * 0.25;
      this.propSleepBubble.setAttribute(
        "transform",
        `translate(78, 181) scale(${bubbleScale.toFixed(3)})`
      );
    }
  }
}
