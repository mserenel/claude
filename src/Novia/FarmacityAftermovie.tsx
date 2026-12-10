import React from "react";
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Aftermovie de la celebración de fin de año del Centro de Distribución
// Farmacity (27/11, Ciudadela) para Humand. 1080 × 1080, 67 s.
// Campaña «Celebremos lo que nos une · Juntos Somos+»: colores y recursos
// gráficos tomados de las piezas del evento. Sólo material real del evento,
// encuadrado (nunca estirado ni retocado). Sin textos sobre la gente: sólo el
// título de apertura (sobre el techo) y la placa final.
//
// Estructura: título → ambientación → juegos (con collage, la garra y su fila) → encuentro →
// festejo en cámara lenta → ganadores → todos juntos → placa final con las
// firmas de la campaña. Cada momento aparece una sola vez.
//
// Material en public/novia/farmacity/ (no va al repositorio):
//   v/*.mp4      videos de WhatsApp pasados a 30 fps, derechos y escalados
//                a 1080 px de ancho (lanczos + un poco de nitidez)
//   crudo/*.jpg  fotos
//   musica/one-day.mp3  «One Day / Reckoning Song», elegida y enviada por la
//                       clienta (los derechos de uso los gestiona ella)
//   fonts/       Outfit (SIL Open Font License)
//   logos_oscuro.png        barra de marcas (archivo de la clienta, sólo se
//                           le quitó el fondo negro)
//   lockup_celebremos.png,  firmas de la campaña (recortes de las imágenes
//   lockup_juntos.png       que mandó, sobre su mismo fondo #EDE9E6)

export const DIR = "novia/farmacity/";

// Colores de la campaña (muestreados de la guía visual).
const C = {
  naranja: "#ED7921",
  turquesa: "#54ACB5",
  turquesaClaro: "#5CC6C1",
  lila: "#CB9BD3",
  crema: "#F4F0EB",
  fondo: "#EDE9E6", // el mismo fondo de las firmas
  texto: "#1E1E1E",
};
const FUENTE = '"Outfit", sans-serif';

// Grilla musical: 119 BPM; el tema arranca desde el principio (primer
// tiempo en 0,255 s): la intro acompaña el título y a los ~9 s entra con todo.
const MUSICA_INICIO = 0.2554;
const BEAT = (60 / 119) * 30; // cuadros por tiempo
export const b = (n: number) => Math.round(n * BEAT);

const FIN_TOMAS = 120; // en tiempos
const PLACA_FIRMAS = 12; // tiempos
export const FARMACITY_FRAMES = b(FIN_TOMAS + PLACA_FIRMAS);

// Corrección de color pareja para todas las tomas: un poco más cálida y viva.
const GRADO = "saturate(1.12) contrast(1.06) brightness(1.04) sepia(0.07)";

let cargaFuentes: Promise<void> | null = null;
export const cargarFuentes = () => {
  if (cargaFuentes) return;
  const espera = delayRender("Outfit");
  cargaFuentes = Promise.all(
    [500, 700, 800, 900].map((w) => {
      const f = new FontFace(
        "Outfit",
        `url(${staticFile(`${DIR}fonts/outfit-latin-${w}-normal.woff2`)})`,
        { weight: String(w) },
      );
      return f.load().then(() => {
        document.fonts.add(f);
      });
    }),
  )
    .then(() => continueRender(espera))
    .catch((e) => cancelRender(e));
};

// ---------- Tomas ----------

export type Toma = {
  desde: number; // en tiempos
  hasta: number;
  src: string;
  video?: boolean;
  inicio?: number; // s dentro del video
  vel?: number;
  // object-position: el segundo valor elige qué franja horizontal queda en
  // el cuadrado (más alto = menos techo).
  pos?: string;
  zoom?: [number, number];
  deriva?: [number, number]; // desplazamiento horizontal en %, para las fotos
  base?: string; // carpeta del material (por defecto, la de este video)
  grado?: string; // corrección de color propia (por defecto, GRADO)
  // «entera»: la foto completa sobre una copia desenfocada de sí misma, para
  // fotos apaisadas de grupo que al recortarlas dejarían gente afuera.
  entera?: boolean;
};

export const Media: React.FC<{ t: Toma; dur: number }> = ({ t, dur }) => {
  const frame = useCurrentFrame();
  const [z0, z1] = t.zoom ?? (t.video ? [1.0, 1.03] : [1.0, 1.05]);
  const p = interpolate(frame, [0, dur], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  const z = z0 + (z1 - z0) * p;
  const [d0, d1] = t.deriva ?? [0, 0];
  const x = d0 + (d1 - d0) * p;
  const estilo: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: t.pos ?? "50% 60%",
    transform: `translateX(${x}%) scale(${z})`,
    filter: t.grado ?? GRADO,
  };
  const base = t.base ?? DIR;
  if (t.entera && !t.video) {
    const src = staticFile(`${base}crudo/${t.src}-image.jpg`);
    return (
      <AbsoluteFill style={{ background: "#000" }}>
        <Img
          src={src}
          style={{
            ...estilo,
            transform: "scale(1.2)",
            filter: `${t.grado ?? GRADO} blur(28px) brightness(0.55)`,
          }}
        />
        <AbsoluteFill>
          <Img src={src} style={{ ...estilo, objectFit: "contain" }} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  return t.video ? (
    <OffthreadVideo
      src={staticFile(`${base}v/${t.src}.mp4`)}
      trimBefore={Math.round((t.inicio ?? 0) * 30)}
      playbackRate={t.vel ?? 1}
      muted
      style={estilo}
    />
  ) : (
    <Img src={staticFile(`${base}crudo/${t.src}-image.jpg`)} style={estilo} />
  );
};

// ---------- Recursos gráficos de la campaña ----------

// Palabra resaltada en turquesa, como «nos une» en la guía.
const Resaltado: React.FC<{ children: React.ReactNode; p: number }> = ({
  children,
  p,
}) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span
      style={{
        position: "absolute",
        left: -12,
        right: -12,
        top: "12%",
        bottom: "4%",
        background: C.turquesaClaro,
        borderRadius: 14,
        transformOrigin: "left center",
        transform: `scaleX(${p}) rotate(-1.5deg)`,
      }}
    />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

// Rayitas de festejo, dibujándose.
const Rayitas: React.FC<{ p: number; color: string; espejo?: boolean }> = ({
  p,
  color,
  espejo,
}) => (
  <svg
    width={60}
    height={60}
    viewBox="0 0 70 70"
    style={{
      transform: espejo ? "scaleX(-1)" : undefined,
      overflow: "visible",
    }}
  >
    {["M60 8 L48 26", "M66 34 L46 38", "M30 4 L32 22"].map((d) => (
      <path
        key={d}
        d={d}
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        fill="none"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    ))}
  </svg>
);

const Asterisco: React.FC<{
  color: string;
  tam: number;
  relleno?: boolean;
}> = ({ color, tam, relleno }) => (
  <svg width={tam} height={tam} viewBox="-50 -50 100 100">
    {[0, 60, 120].map((a) => (
      <rect
        key={a}
        x={-7}
        y={-44}
        width={14}
        height={88}
        rx={7}
        fill={relleno ? color : "none"}
        stroke={relleno ? "none" : color}
        strokeWidth={5}
        transform={`rotate(${a})`}
      />
    ))}
  </svg>
);

// Fondo de las placas: crema con la nube turquesa y la forma naranja.
const FondoMarca: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const formas = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 20,
  });
  const flota = Math.sin(frame / 18) * 6;
  const gira = frame * 0.6;
  return (
    <AbsoluteFill style={{ background: C.fondo }}>
      <svg
        width={1080}
        height={1080}
        viewBox="0 0 1080 1080"
        style={{ position: "absolute", inset: 0 }}
      >
        <path
          d="M0 0 H520 C 505 80, 440 105, 385 92 C 355 152, 275 172, 228 138 C 192 205, 98 218, 56 178 C 42 226, 16 246, 0 246 Z"
          fill={C.turquesa}
          transform={`translate(${(formas - 1) * 300} ${(formas - 1) * 220 + flota})`}
        />
        <path
          d="M1080 1080 H600 C 628 1000, 708 975, 760 995 C 800 928, 892 908, 940 950 C 980 878, 1050 866, 1080 896 Z"
          fill={C.naranja}
          transform={`translate(${(1 - formas) * 300} ${(1 - formas) * 220 - flota})`}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 205,
          width: 76,
          height: 76,
          borderRadius: 38,
          background: C.lila,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${formas}) rotate(${gira}deg)`,
        }}
      >
        <Asterisco color="#FFFFFF" tam={48} relleno />
      </div>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 760,
          transform: `scale(${formas}) rotate(${-gira}deg)`,
        }}
      >
        <Asterisco color={C.turquesa} tam={104} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Apertura ----------

// Título de apertura, arriba (sobre el techo), sin tapar a la gente. Por
// defecto: «Centro de Distribución Farmacity».
export const Titulo: React.FC<{
  dur: number;
  linea1?: string;
  linea2?: string;
  tam2?: number; // tamaño de la segunda línea (más chica si es larga)
  arriba?: number; // distancia desde el borde superior, en px
}> = ({
  dur,
  linea1 = "Centro de Distribución",
  linea2 = "Farmacity",
  tam2 = 86,
  arriba = 80,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sale = interpolate(frame, [dur - 10, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const entra = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 16,
  });
  const l2 = spring({
    frame: frame - 8,
    fps,
    config: { damping: 14, mass: 0.6 },
  });
  const resalta = interpolate(frame, [16, 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rayas = interpolate(frame, [22, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: arriba,
          display: "flex",
          justifyContent: "center",
          opacity: entra * sale,
          transform: `translateY(${(1 - entra) * -40}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            background: C.crema,
            borderRadius: 40,
            padding: "28px 56px 30px",
            boxShadow: "0 16px 44px rgba(0,0,0,0.28)",
            fontFamily: FUENTE,
            color: C.texto,
            textAlign: "center",
          }}
        >
          <div style={{ position: "absolute", right: -18, top: -26 }}>
            <Rayitas p={rayas} color={C.naranja} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 54, lineHeight: 1.1 }}>
            {linea1}
          </div>
          <div
            style={{
              fontWeight: 900,
              fontSize: tam2,
              lineHeight: 1.15,
              opacity: Math.min(1, l2 * 1.5),
              transform: `translateY(${(1 - l2) * 30}px)`,
            }}
          >
            <Resaltado p={resalta}>{linea2}</Resaltado>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Collage: fotos en columnas, entrando escalonadas.
export const Collage: React.FC<{
  fotos: [string, string][];
  dur: number;
  base?: string;
  grado?: string;
}> = ({ fotos, dur, base, grado }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = fotos.length;
  const gap = 10;
  const ancho = (1080 - gap * (n - 1)) / n;
  return (
    <AbsoluteFill style={{ background: C.crema }}>
      {fotos.map(([src, pos], i) => {
        const s = spring({
          frame: frame - i * 6,
          fps,
          config: { damping: 200 },
          durationInFrames: 16,
        });
        const dir = i % 2 === 0 ? 1 : -1;
        return (
          <div
            key={src}
            style={{
              position: "absolute",
              top: 0,
              left: i * (ancho + gap),
              width: ancho,
              height: 1080,
              overflow: "hidden",
              transform: `translateY(${dir * (1 - s) * 1080}px)`,
            }}
          >
            <Media
              t={{
                desde: 0,
                hasta: 0,
                src,
                pos,
                zoom: [1.0, 1.05],
                base,
                grado,
              }}
              dur={dur}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Cierre ----------

// Las firmas de la campaña tal cual las mandó la clienta, más la barra de
// marcas. Van sobre su mismo color de fondo.
export const PlacaFirmas: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ap = (d: number) =>
    spring({
      frame: frame - d,
      fps,
      config: { damping: 200 },
      durationInFrames: 16,
    });
  const fin = interpolate(frame, [dur - 16, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bloque = (d: number): React.CSSProperties => ({
    display: "flex",
    justifyContent: "center",
    opacity: ap(d),
    transform: `translateY(${(1 - ap(d)) * 26}px)`,
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fin }}>
        <FondoMarca />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330 }}>
          <div style={bloque(2)}>
            <Img
              src={staticFile(`${DIR}lockup_celebremos.png`)}
              style={{ width: 820, height: "auto" }}
            />
          </div>
          <div style={{ ...bloque(10), marginTop: 34 }}>
            <Img
              src={staticFile(`${DIR}lockup_juntos.png`)}
              style={{ width: 520, height: "auto" }}
            />
          </div>
          <div style={{ ...bloque(22), marginTop: 120 }}>
            <Img
              src={staticFile(`${DIR}logos_oscuro.png`)}
              style={{ width: 740, height: "auto" }}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Montaje ----------

// Cada momento aparece una sola vez. Cortes tranquilos (2 a 5 s) al
// ritmo de la música; cámara lenta en el festejo.
const tomas: Toma[] = [
  // Apertura: el galpón lleno, con los banderines; el título va sobre el techo
  {
    desde: 0,
    hasta: 8,
    src: "210783b7",
    video: true,
    inicio: 4.6,
    pos: "50% 30%",
    zoom: [1.06, 1.0],
  },
  // Comida y mesas
  {
    desde: 8,
    hasta: 14,
    src: "210783b7",
    video: true,
    inicio: 0.2,
    pos: "50% 45%",
  },
  { desde: 14, hasta: 20, src: "n7mesas", pos: "50% 62%" },
  // Paletas heladas: de las paletas a la sonrisa
  {
    desde: 20,
    hasta: 28,
    src: "b9be40db",
    video: true,
    inicio: 0.6,
    pos: "45% 45%",
  },
  // Juegos
  {
    desde: 28,
    hasta: 34,
    src: "49e1fb00",
    video: true,
    inicio: 1.4,
    pos: "50% 58%",
  },
  { desde: 34, hasta: 40, src: "n5patada", pos: "50% 62%" },
  {
    desde: 40,
    hasta: 46,
    src: "4dc15cb4",
    video: true,
    inicio: 2.2,
    pos: "50% 75%",
  },
  // 46–54: collage (ver abajo)
  // La garra y, de corrido, la fila de gente esperando para jugar
  {
    desde: 54,
    hasta: 76,
    src: "b6040b79",
    video: true,
    inicio: 3.4,
    pos: "50% 45%",
    zoom: [1.0, 1.0],
  },
  { desde: 76, hasta: 80, src: "243e98b1", pos: "50% 78%" },
  { desde: 80, hasta: 86, src: "21a7c6c4", pos: "50% 52%", zoom: [1.0, 1.04] },
  // Encuentro
  {
    desde: 86,
    hasta: 94,
    src: "93aa5b47",
    video: true,
    inicio: 6.6,
    pos: "45% 70%",
  },
  // Carrera del Picker: el festejo con el puño en alto, en cámara lenta
  {
    desde: 94,
    hasta: 98,
    src: "8e915492",
    video: true,
    inicio: 8.3,
    pos: "50% 62%",
  },
  {
    desde: 98,
    hasta: 106,
    src: "8e915492",
    video: true,
    inicio: 10.34,
    vel: 0.4,
    pos: "50% 58%",
    zoom: [1.0, 1.05],
  },
  // Ganadores
  { desde: 106, hasta: 110, src: "45752d97", pos: "50% 48%" },
  { desde: 110, hasta: 114, src: "n6fanbag", pos: "50% 48%" },
  // Todos juntos
  {
    desde: 114,
    hasta: FIN_TOMAS,
    src: "17103e7a",
    pos: "40% 70%",
    zoom: [1.08, 1.0],
  },
];

export const FarmacityAftermovie: React.FC = () => {
  cargarFuentes();
  const frame = useCurrentFrame();
  const volumen = interpolate(
    frame,
    [0, 6, FARMACITY_FRAMES - 70, FARMACITY_FRAMES - 4],
    [0, 0.9, 0.9, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const firmasDesde = b(FIN_TOMAS);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {tomas.map((t) => (
        <Sequence
          key={`${t.src}-${t.desde}`}
          from={b(t.desde)}
          durationInFrames={b(t.hasta) - b(t.desde)}
        >
          <Media t={t} dur={b(t.hasta) - b(t.desde)} />
        </Sequence>
      ))}

      <Sequence from={b(46)} durationInFrames={b(54) - b(46)}>
        <Collage
          fotos={[
            ["2082f06e", "62% 55%"],
            ["66640518", "45% 55%"],
            ["2f41aee7", "62% 55%"],
          ]}
          dur={b(54) - b(46)}
        />
      </Sequence>

      <Sequence from={4} durationInFrames={b(8) - 4}>
        <Titulo dur={b(8) - 4} />
      </Sequence>

      <Sequence from={firmasDesde}>
        <PlacaFirmas dur={FARMACITY_FRAMES - firmasDesde} />
      </Sequence>

      <Audio
        src={staticFile(`${DIR}musica/one-day.mp3`)}
        trimBefore={Math.round(MUSICA_INICIO * 30)}
        volume={volumen}
      />
    </AbsoluteFill>
  );
};
