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
// Farmacity (27/11, Ciudadela) para Humand. 1080 × 1080, 42 s.
// Campaña «Celebremos lo que nos une · Juntos Somos+»: colores y recursos
// gráficos tomados de las piezas del evento. Sólo material real del evento,
// encuadrado (nunca estirado ni retocado). Sin textos sobre la gente: sólo el
// título de apertura (sobre el techo) y las placas finales.
//
// Estructura: título → recap rápido de todo (un corte cada dos tiempos) →
// momentos más pausados, con cámara lenta en el festejo → placas de cierre.
//
// Material en public/novia/farmacity/ (no va al repositorio):
//   v/*.mp4      videos de WhatsApp pasados a 30 fps y derechos
//   crudo/*.jpg  fotos
//   musica/801.mp3  «Feeling Happy», Mixkit (licencia libre, uso comercial)
//   fonts/       Outfit (SIL Open Font License)
//   logos_oscuro.png        barra de marcas (archivo de la clienta, sólo se
//                           le quitó el fondo negro)
//   lockup_celebremos.png,  firmas de la campaña (recortes de las imágenes
//   lockup_juntos.png       que mandó, sobre su mismo fondo #EDE9E6)

const DIR = "novia/farmacity/";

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

// Grilla musical: 140 BPM; el tema arranca a sonar en 1,5 s.
const MUSICA_INICIO = 1.5;
const BEAT = (60 / 140) * 30; // cuadros por tiempo
const b = (n: number) => Math.round(n * BEAT);

const FIN_TOMAS = 84; // en tiempos
const PLACA_GRACIAS = 6; // tiempos
const PLACA_FIRMAS = 8;
export const FARMACITY_FRAMES = b(FIN_TOMAS + PLACA_GRACIAS + PLACA_FIRMAS);

// Corrección de color pareja para todas las tomas: un poco más cálida y viva.
const GRADO = "saturate(1.12) contrast(1.06) brightness(1.04) sepia(0.07)";

let cargaFuentes: Promise<void> | null = null;
const cargarFuentes = () => {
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

type Toma = {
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
};

const Media: React.FC<{ t: Toma; dur: number }> = ({ t, dur }) => {
  const frame = useCurrentFrame();
  const [z0, z1] = t.zoom ?? (t.video ? [1.02, 1.07] : [1.04, 1.12]);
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
    filter: GRADO,
  };
  return t.video ? (
    <OffthreadVideo
      src={staticFile(`${DIR}v/${t.src}.mp4`)}
      trimBefore={Math.round((t.inicio ?? 0) * 30)}
      playbackRate={t.vel ?? 1}
      muted
      style={estilo}
    />
  ) : (
    <Img src={staticFile(`${DIR}crudo/${t.src}-image.jpg`)} style={estilo} />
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

// «¡» y «!» en naranja, como en los banners.
const pintarSignos = (s: string) =>
  s.split(/([¡!])/).map((parte, i) =>
    parte === "¡" || parte === "!" ? (
      <span key={i} style={{ color: C.naranja }}>
        {parte}
      </span>
    ) : (
      <React.Fragment key={i}>{parte}</React.Fragment>
    ),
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

// «Una vez más celebramos lo que nos une», palabra por palabra, sobre el
// techo del galpón (arriba), sin tapar a la gente.
const Titulo: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sale = interpolate(frame, [dur - 8, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tarjeta = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 12,
  });
  const resalta = interpolate(frame, [34, 46], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rayas = interpolate(frame, [42, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lugar = spring({
    frame: frame - 48,
    fps,
    config: { damping: 200 },
    durationInFrames: 14,
  });
  const aparece = (i: number) =>
    spring({
      frame: frame - 4 - i * 4,
      fps,
      config: { damping: 15, mass: 0.6 },
    });
  const palabra = (txt: React.ReactNode, i: number, ultima = false) => {
    const s = aparece(i);
    return (
      <span
        key={i}
        style={{
          display: "inline-block",
          marginRight: ultima ? 0 : 18,
          opacity: Math.min(1, s * 1.5),
          transform: `translateY(${(1 - s) * 34}px)`,
        }}
      >
        {txt}
      </span>
    );
  };
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 70,
          display: "flex",
          justifyContent: "center",
          opacity: tarjeta * sale,
          transform: `translateY(${(1 - tarjeta) * -40}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            background: C.crema,
            borderRadius: 40,
            padding: "30px 48px 28px",
            boxShadow: "0 16px 44px rgba(0,0,0,0.28)",
            fontFamily: FUENTE,
            color: C.texto,
            textAlign: "center",
          }}
        >
          <div style={{ position: "absolute", right: -18, top: -26 }}>
            <Rayitas p={rayas} color={C.texto} />
          </div>
          <div style={{ fontWeight: 700, fontSize: 56, lineHeight: 1.12 }}>
            {["Una", "vez", "más", "celebramos"].map((w, i) =>
              palabra(w, i, i === 3),
            )}
          </div>
          <div style={{ fontWeight: 800, fontSize: 74, lineHeight: 1.18 }}>
            {palabra("lo", 4)}
            {palabra("que", 5)}
            {palabra(<Resaltado p={resalta}>nos une</Resaltado>, 6, true)}
          </div>
          <div
            style={{
              marginTop: 14,
              fontWeight: 600,
              fontSize: 34,
              letterSpacing: 0.5,
              color: C.naranja,
              opacity: lugar,
              transform: `translateY(${(1 - lugar) * 16}px)`,
            }}
          >
            Centro de Distribución Farmacity
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cierre ----------

const PlacaGracias: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t1 = spring({
    frame: frame - 4,
    fps,
    config: { damping: 200 },
    durationInFrames: 14,
  });
  const t2 = spring({ frame: frame - 18, fps, config: { damping: 13 } });
  const resalta = interpolate(frame, [26, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rayas = interpolate(frame, [30, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <FondoMarca />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 330,
          textAlign: "center",
          fontFamily: FUENTE,
          color: C.texto,
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: 60,
            lineHeight: 1.15,
            opacity: t1,
            transform: `translateY(${(1 - t1) * 30}px)`,
          }}
        >
          Gracias por ser parte
          <br />
          de un gran año.
        </div>
        <div
          style={{
            marginTop: 50,
            display: "inline-block",
            position: "relative",
            fontWeight: 900,
            fontSize: 90,
            lineHeight: 1,
            textTransform: "uppercase",
            opacity: Math.min(1, t2 * 1.4),
            transform: `scale(${0.85 + 0.15 * t2})`,
          }}
        >
          <div style={{ position: "absolute", left: -56, top: -30 }}>
            <Rayitas p={rayas} color={C.naranja} espejo />
          </div>
          <div style={{ position: "absolute", right: -56, top: -34 }}>
            <Rayitas p={rayas} color={C.texto} />
          </div>
          {pintarSignos("¡Vamos por ")}
          <Resaltado p={resalta}>más</Resaltado>
          {pintarSignos("!")}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Las firmas de la campaña tal cual las mandó la clienta, más la barra de
// marcas. Van sobre su mismo color de fondo.
const PlacaFirmas: React.FC<{ dur: number }> = ({ dur }) => {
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

const tomas: Toma[] = [
  // Apertura: el galpón lleno, con los banderines; el título va sobre el techo
  {
    desde: 0,
    hasta: 10,
    src: "210783b7",
    video: true,
    inicio: 4.6,
    pos: "50% 30%",
    zoom: [1.12, 1.02],
  },

  // Recap rápido: un corte cada dos tiempos, todo lo que pasó
  { desde: 10, hasta: 12, src: "2082f06e", pos: "50% 68%", deriva: [-2, 2] },
  {
    desde: 12,
    hasta: 14,
    src: "210783b7",
    video: true,
    inicio: 0.2,
    pos: "50% 45%",
  },
  { desde: 14, hasta: 16, src: "66640518", pos: "50% 60%", deriva: [2, -2] },
  {
    desde: 16,
    hasta: 18,
    src: "b9be40db",
    video: true,
    inicio: 3.6,
    pos: "50% 62%",
  },
  { desde: 18, hasta: 20, src: "38c2caa5", pos: "50% 62%", deriva: [-2, 2] },
  {
    desde: 20,
    hasta: 22,
    src: "4dc15cb4",
    video: true,
    inicio: 3.2,
    pos: "50% 75%",
  },
  { desde: 22, hasta: 24, src: "2f41aee7", pos: "50% 55%", deriva: [2, -2] },
  {
    desde: 24,
    hasta: 26,
    src: "b6040b79",
    video: true,
    inicio: 0.4,
    pos: "50% 45%",
  },
  { desde: 26, hasta: 28, src: "5d5be215", pos: "50% 62%", deriva: [-2, 2] },
  {
    desde: 28,
    hasta: 30,
    src: "49e1fb00",
    video: true,
    inicio: 2.4,
    pos: "50% 62%",
  },
  { desde: 30, hasta: 32, src: "85f09a2e", pos: "50% 62%", deriva: [2, -2] },
  { desde: 32, hasta: 34, src: "243e98b1", pos: "50% 78%", deriva: [-2, 2] },
  { desde: 34, hasta: 36, src: "21a7c6c4", pos: "50% 52%", zoom: [1.0, 1.06] },
  {
    desde: 36,
    hasta: 38,
    src: "8e915492",
    video: true,
    inicio: 3.4,
    pos: "50% 62%",
  },
  { desde: 38, hasta: 40, src: "45752d97", pos: "50% 45%", deriva: [2, -2] },

  // Momentos más pausados
  {
    desde: 40,
    hasta: 47,
    src: "49e1fb00",
    video: true,
    inicio: 1.4,
    pos: "50% 58%",
  },
  {
    desde: 47,
    hasta: 53,
    src: "4dc15cb4",
    video: true,
    inicio: 2.2,
    pos: "50% 75%",
  },
  {
    desde: 53,
    hasta: 58,
    src: "93aa5b47",
    video: true,
    inicio: 6.6,
    pos: "45% 70%",
  },
  {
    desde: 58,
    hasta: 63,
    src: "b6040b79",
    video: true,
    inicio: 9.9,
    vel: 0.7,
    pos: "50% 55%",
  },
  // Carrera del Picker: el festejo con el puño en alto, en cámara lenta
  {
    desde: 63,
    hasta: 68,
    src: "8e915492",
    video: true,
    inicio: 8.2,
    pos: "50% 62%",
  },
  {
    desde: 68,
    hasta: 74,
    src: "8e915492",
    video: true,
    inicio: 10.34,
    vel: 0.4,
    pos: "50% 58%",
    zoom: [1.04, 1.12],
  },
  {
    desde: 74,
    hasta: 79,
    src: "49e1fb00",
    video: true,
    inicio: 7.9,
    vel: 0.8,
    pos: "50% 62%",
  },
  // Todos juntos
  {
    desde: 79,
    hasta: FIN_TOMAS,
    src: "17103e7a",
    pos: "40% 70%",
    zoom: [1.14, 1.02],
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
  const graciasDesde = b(FIN_TOMAS);
  const firmasDesde = b(FIN_TOMAS + PLACA_GRACIAS);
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

      <Sequence from={4} durationInFrames={b(10) - 4}>
        <Titulo dur={b(10) - 4} />
      </Sequence>

      <Sequence
        from={graciasDesde}
        durationInFrames={firmasDesde - graciasDesde}
      >
        <PlacaGracias />
      </Sequence>
      <Sequence from={firmasDesde}>
        <PlacaFirmas dur={FARMACITY_FRAMES - firmasDesde} />
      </Sequence>

      <Audio
        src={staticFile(`${DIR}musica/801.mp3`)}
        trimBefore={Math.round(MUSICA_INICIO * 30)}
        volume={volumen}
      />
    </AbsoluteFill>
  );
};
