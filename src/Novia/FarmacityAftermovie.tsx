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

// Aftermovie de la celebración de fin de año de Farmacity (27/11, CDF
// Ciudadela) para Humand. 9:16, 40 s. Campaña «Celebremos lo que nos une ·
// Juntos Somos+»: colores y recursos gráficos tomados de las piezas del
// evento. Sólo material real del evento, encuadrado (nunca estirado ni
// retocado). Material en public/novia/farmacity/ (no va al repositorio):
//   v/*.mp4      videos de WhatsApp pasados a 30 fps y derechos
//   crudo/*.jpg  fotos
//   musica/617.mp3  instrumental de Mixkit (licencia libre, uso comercial)
//   fonts/       Outfit (SIL Open Font License)
//   logos_oscuro.png  barra de marcas (archivo de la clienta, sólo se le
//                     quitó el fondo negro)

const DIR = "novia/farmacity/";
export const FARMACITY_FRAMES = 1200; // 40 s a 30 fps

// Colores de la campaña (muestreados de la guía visual).
const C = {
  naranja: "#ED7921",
  turquesa: "#54ACB5",
  turquesaClaro: "#5CC6C1",
  lila: "#CB9BD3",
  crema: "#F4F0EB",
  fondo: "#EDE9E6",
  texto: "#1E1E1E",
};
const FUENTE = '"Outfit", sans-serif';

// Grilla musical: 129,2 BPM. La canción arranca en un tiempo fuerte.
const MUSICA_INICIO = 41.717; // s dentro del tema
const BEAT = (60 / 129.21) * 30; // cuadros por tiempo
const b = (n: number) => Math.round(n * BEAT);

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
  pos?: string; // object-position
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
    objectPosition: t.pos ?? "50% 50%",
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

// Tres fotos a la vez, entrando escalonadas (juegos).
const Triptico: React.FC<{ fotos: [string, string][]; dur: number }> = ({
  fotos,
  dur,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const alto = (1920 - 2 * 10) / 3;
  return (
    <AbsoluteFill style={{ background: C.crema }}>
      {fotos.map(([src, pos], i) => {
        const s = spring({
          frame: frame - i * 3,
          fps,
          config: { damping: 200 },
          durationInFrames: 10,
        });
        const lado = i % 2 === 0 ? -1 : 1;
        return (
          <div
            key={src}
            style={{
              position: "absolute",
              left: 0,
              top: i * (alto + 10),
              width: 1080,
              height: alto,
              overflow: "hidden",
              transform: `translateX(${lado * (1 - s) * 1080}px)`,
            }}
          >
            <Media
              t={{
                desde: 0,
                hasta: 0,
                src,
                pos,
                zoom: [1.05, 1.12],
                deriva: [lado * -1.5, lado * 1.5],
              }}
              dur={dur}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Textos con el estilo de los banners del evento ----------

// Palabra resaltada en turquesa, como «UNE» en «¡La diversión nos une!».
const Resaltado: React.FC<{ children: React.ReactNode; p: number }> = ({
  children,
  p,
}) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span
      style={{
        position: "absolute",
        left: -14,
        right: -14,
        top: "12%",
        bottom: "4%",
        background: C.turquesaClaro,
        borderRadius: 18,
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
    width={70}
    height={70}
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

// Subrayado hecho a mano.
const Subrayado: React.FC<{ p: number; ancho: number }> = ({ p, ancho }) => (
  <svg
    width={ancho}
    height={30}
    viewBox="0 0 300 30"
    preserveAspectRatio="none"
  >
    <path
      d="M6 20 C 70 8, 160 6, 294 14"
      stroke={C.texto}
      strokeWidth={7}
      strokeLinecap="round"
      fill="none"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
  </svg>
);

type Linea = { texto: string; clave?: string };

// Cartel: tarjeta crema con letras grandes; entra con un resorte y se va
// achicándose. Siempre dentro de la zona segura (270–1250 px de alto).
const Cartel: React.FC<{
  lineas: Linea[];
  dur: number;
  centroY?: number;
  tam?: number;
}> = ({ lineas, dur, centroY = 1040, tam = 112 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = spring({ frame, fps, config: { damping: 14, mass: 0.7 } });
  const sale = interpolate(frame, [dur - 8, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const resalta = interpolate(frame, [6, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rayas = interpolate(frame, [10, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: centroY,
          transform: `translateY(-50%) scale(${(0.85 + 0.15 * entra) * (0.92 + 0.08 * sale)})`,
          opacity: Math.min(entra * 1.4, 1) * sale,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            background: C.crema,
            borderRadius: 44,
            padding: "34px 54px 40px",
            boxShadow: "0 18px 50px rgba(0,0,0,0.28)",
            fontFamily: FUENTE,
            fontWeight: 900,
            fontSize: tam,
            lineHeight: 1.02,
            letterSpacing: -1,
            color: C.texto,
            textAlign: "center",
            textTransform: "uppercase",
          }}
        >
          <div style={{ position: "absolute", left: -18, top: -30 }}>
            <Rayitas p={rayas} color={C.naranja} espejo />
          </div>
          <div style={{ position: "absolute", right: -22, top: -34 }}>
            <Rayitas p={rayas} color={C.texto} />
          </div>
          {lineas.map((l, i) => {
            const [antes, despues] = l.clave
              ? l.texto.split(l.clave)
              : [l.texto, ""];
            return (
              <div
                key={i}
                style={{ whiteSpace: "nowrap", marginTop: i ? 8 : 0 }}
              >
                {pintarSignos(antes)}
                {l.clave ? <Resaltado p={resalta}>{l.clave}</Resaltado> : null}
                {pintarSignos(despues)}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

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

// Título de apertura, palabra por palabra.
const Titulo: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = ["Celebremos", "una", "vez", "más"];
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
  const resalta = interpolate(frame, [30, 42], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const sub = interpolate(frame, [38, 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const aparece = (i: number) =>
    spring({
      frame: frame - 4 - i * 5,
      fps,
      config: { damping: 15, mass: 0.6 },
    });
  const palabra = (txt: string, i: number) => {
    const s = aparece(i);
    return (
      <span
        key={txt + i}
        style={{
          display: "inline-block",
          marginRight: 22,
          opacity: Math.min(1, s * 1.5),
          transform: `translateY(${(1 - s) * 40}px)`,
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
          left: 70,
          right: 70,
          top: 1000,
          transform: `translateY(-50%) translateY(${(1 - tarjeta) * 60}px)`,
          opacity: tarjeta * sale,
          background: C.crema,
          borderRadius: 44,
          padding: "40px 50px 34px",
          boxShadow: "0 18px 50px rgba(0,0,0,0.28)",
          fontFamily: FUENTE,
          color: C.texto,
          textAlign: "center",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 68, lineHeight: 1.1 }}>
          {palabras.map(palabra)}
        </div>
        <div style={{ fontWeight: 800, fontSize: 92, lineHeight: 1.15 }}>
          {palabra("lo", 4)}
          {palabra("que", 5)}
          <span
            style={{
              display: "inline-block",
              opacity: Math.min(1, aparece(6) * 1.5),
              transform: `translateY(${(1 - aparece(6)) * 40}px)`,
            }}
          >
            <Resaltado p={resalta}>nos une</Resaltado>
            <span style={{ color: C.texto }}>.</span>
          </span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginRight: 40,
          }}
        >
          <Subrayado p={sub} ancho={330} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Cierre ----------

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

const Cierre: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entra = interpolate(frame, [0, 14], [0, 1], {
    extrapolateRight: "clamp",
  });
  const formas = spring({
    frame,
    fps,
    config: { damping: 200 },
    durationInFrames: 24,
  });
  const t1 = spring({
    frame: frame - 8,
    fps,
    config: { damping: 200 },
    durationInFrames: 16,
  });
  const logos = spring({
    frame: frame - 40,
    fps,
    config: { damping: 200 },
    durationInFrames: 18,
  });
  const flota = Math.sin(frame / 18) * 8;
  const gira = frame * 0.6;
  const fin = interpolate(frame, [dur - 18, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ background: C.fondo, opacity: entra }}>
      <AbsoluteFill style={{ opacity: fin }}>
        {/* Nube turquesa arriba a la izquierda y forma naranja abajo a la derecha */}
        <svg
          width={1080}
          height={1920}
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0 }}
        >
          <path
            d="M0 0 H760 C 740 120, 640 150, 560 130 C 520 220, 400 250, 330 200 C 280 300, 140 320, 80 260 C 60 330, 20 360, 0 360 Z"
            fill={C.turquesa}
            transform={`translate(${(formas - 1) * 400} ${(formas - 1) * 300 + flota})`}
          />
          <path
            d="M1080 1920 H260 C 300 1800, 420 1760, 500 1790 C 560 1690, 700 1660, 770 1720 C 830 1610, 980 1590, 1040 1650 C 1060 1600, 1070 1580, 1080 1570 Z"
            fill={C.naranja}
            transform={`translate(${(1 - formas) * 400} ${(1 - formas) * 300 - flota})`}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 300,
            width: 110,
            height: 110,
            borderRadius: 55,
            background: C.lila,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${formas}) rotate(${gira}deg)`,
          }}
        >
          <Asterisco color="#FFFFFF" tam={70} relleno />
        </div>
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 1440,
            transform: `scale(${formas}) rotate(${-gira}deg)`,
          }}
        >
          <Asterisco color={C.turquesa} tam={150} />
        </div>

        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            top: 560,
            textAlign: "center",
            fontFamily: FUENTE,
            color: C.texto,
          }}
        >
          <div
            style={{
              fontWeight: 700,
              fontSize: 70,
              lineHeight: 1.15,
              opacity: t1,
              transform: `translateY(${(1 - t1) * 40}px)`,
            }}
          >
            Gracias por ser parte
            <br />
            de un gran año.
          </div>
        </div>
        <Sequence from={22} layout="none">
          <Cartel
            lineas={[{ texto: "¡Vamos" }, { texto: "por más!", clave: "más" }]}
            dur={dur + 30}
            centroY={1000}
            tam={124}
          />
        </Sequence>
        <div
          style={{
            position: "absolute",
            left: 90,
            right: 90,
            top: 1200,
            display: "flex",
            justifyContent: "center",
            opacity: logos,
            transform: `translateY(${(1 - logos) * 30}px)`,
          }}
        >
          <Img
            src={staticFile(`${DIR}logos_oscuro.png`)}
            style={{ width: 860, height: "auto" }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Montaje ----------

const tomas: Toma[] = [
  // 0–4,6 s · Apertura: el galpón lleno, con los banderines
  {
    desde: 0,
    hasta: 10,
    src: "210783b7",
    video: true,
    inicio: 4.6,
    zoom: [1.12, 1.02],
  },
  // 4,6–10 s · Ambientación y llegada
  { desde: 10, hasta: 14, src: "ce942ee9", video: true, inicio: 3.6 },
  {
    desde: 14,
    hasta: 17,
    src: "210783b7",
    video: true,
    inicio: 0.2,
    pos: "50% 30%",
  },
  { desde: 17, hasta: 20, src: "b9be40db", video: true, inicio: 3.6 },
  { desde: 20, hasta: 22, src: "b6040b79", video: true, inicio: 12.2 },
  // 10–24 s · Juegos
  {
    desde: 22,
    hasta: 25,
    src: "49e1fb00",
    video: true,
    inicio: 1.6,
    vel: 1.15,
  },
  { desde: 25, hasta: 27, src: "2082f06e", pos: "70% 50%", deriva: [-2, 2] },
  {
    desde: 27,
    hasta: 30,
    src: "4dc15cb4",
    video: true,
    inicio: 2.6,
    vel: 1.15,
  },
  { desde: 30, hasta: 32, src: "66640518", pos: "55% 50%", deriva: [2, -2] },
  { desde: 32, hasta: 35, src: "b6040b79", video: true, inicio: 0.4, vel: 1.2 },
  // 35–39: tríptico (ver abajo)
  {
    desde: 39,
    hasta: 42,
    src: "49e1fb00",
    video: true,
    inicio: 8.0,
    vel: 1.15,
  },
  { desde: 42, hasta: 44, src: "5d5be215", pos: "45% 50%", deriva: [-2, 2] },
  // Carrera del Picker: termina con el puño en alto, en cámara lenta
  { desde: 44, hasta: 49, src: "8e915492", video: true, inicio: 8.2 },
  {
    desde: 49,
    hasta: 52,
    src: "8e915492",
    video: true,
    inicio: 10.5,
    vel: 0.5,
  },
  // 24–33 s · Encuentro y premios
  {
    desde: 52,
    hasta: 56,
    src: "93aa5b47",
    video: true,
    inicio: 6.6,
    pos: "45% 50%",
  },
  { desde: 56, hasta: 61, src: "45752d97", pos: "50% 45%", zoom: [1.02, 1.12] },
  { desde: 61, hasta: 66, src: "21a7c6c4", pos: "50% 40%", zoom: [1.0, 1.1] },
  {
    desde: 66,
    hasta: 69,
    src: "243e98b1",
    pos: "45% 60%",
    deriva: [1.5, -1.5],
  },
  {
    desde: 69,
    hasta: 72,
    src: "b6040b79",
    video: true,
    inicio: 9.1,
    vel: 0.75,
  },
  // 33–37 s · Todos juntos
  { desde: 72, hasta: 80, src: "17103e7a", pos: "40% 50%", zoom: [1.16, 1.02] },
];

const CIERRE_DESDE = b(80);

export const FarmacityAftermovie: React.FC = () => {
  cargarFuentes();
  const frame = useCurrentFrame();
  const volumen = interpolate(
    frame,
    [0, 10, FARMACITY_FRAMES - 75, FARMACITY_FRAMES - 5],
    [0, 0.9, 0.9, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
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
      <Sequence from={b(35)} durationInFrames={b(39) - b(35)}>
        <Triptico
          fotos={[
            ["2f41aee7", "50% 45%"],
            ["38c2caa5", "50% 55%"],
            ["85f09a2e", "50% 60%"],
          ]}
          dur={b(39) - b(35)}
        />
      </Sequence>

      {/* Textos */}
      <Sequence from={6} durationInFrames={b(10) - 6}>
        <Titulo dur={b(10) - 6} />
      </Sequence>
      <Sequence from={b(14)} durationInFrames={b(22) - b(14)}>
        <Cartel
          lineas={[{ texto: "¡Compartimos!", clave: "Compartimos" }]}
          dur={b(22) - b(14)}
          tam={104}
        />
      </Sequence>
      <Sequence from={b(24)} durationInFrames={b(34) - b(24)}>
        <Cartel
          lineas={[
            { texto: "¡Nos" },
            { texto: "divertimos!", clave: "divertimos" },
          ]}
          dur={b(34) - b(24)}
        />
      </Sequence>
      <Sequence from={b(57)} durationInFrames={b(68) - b(57)}>
        <Cartel
          lineas={[
            { texto: "¡Celebramos" },
            { texto: "juntos!", clave: "juntos" },
          ]}
          dur={b(68) - b(57)}
          centroY={420}
        />
      </Sequence>
      <Sequence from={b(73)} durationInFrames={b(80) - b(73)}>
        <Cartel
          lineas={[{ texto: "¡Juntos" }, { texto: "somos más!", clave: "más" }]}
          dur={b(80) - b(73) + 10}
          tam={124}
        />
      </Sequence>

      <Sequence from={CIERRE_DESDE - 8}>
        <Cierre dur={FARMACITY_FRAMES - CIERRE_DESDE + 8} />
      </Sequence>

      <Audio
        src={staticFile(`${DIR}musica/617.mp3`)}
        trimBefore={Math.round(MUSICA_INICIO * 30)}
        volume={volumen}
      />
    </AbsoluteFill>
  );
};
