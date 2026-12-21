import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  Html5Audio,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { PantallaGoogle } from "./PantallaGoogle";
import { VOZ } from "./vozPlaca";

// Video vertical para mandar por WhatsApp a dueños de locales: presenta la
// placa de reseñas de Google con NFC (PVC, 10 x 10 cm). Usa el diseño real
// de la placa que mandó el cliente, sólo recortado a sus bordes redondeados. Explica cómo funciona, sus beneficios y dónde ponerla.
// Precio confirmado: $29.000, pago único, con garantía de 12 meses.

// La animación está pensada en 900 cuadros («cuadros de la historia»). Para
// que la voz en off se escuche tranquila y cada texto se llegue a leer, en
// ciertos momentos la escena se queda quieta hasta que termina la frase.
const HISTORIA = 900;
const RESPIRO = 10; // cuadros de silencio después de cada frase
const pausas: { en: number; dura: number }[] = [];
const comienzoVoz: number[] = [];
{
  let corrido = 0;
  for (const v of VOZ) {
    const empieza = v.desde + corrido;
    comienzoVoz.push(empieza);
    const dura = Math.max(
      0,
      empieza + v.cuadros + RESPIRO - (v.espera + corrido),
    );
    pausas.push({ en: v.espera, dura });
    corrido += dura;
  }
}
const totalPausas = pausas.reduce((a, b) => a + b.dura, 0);
export const PLACA_FRAMES = HISTORIA + totalPausas;

// Pasa del cuadro real del video al cuadro de la historia.
const historia = (real: number) => {
  let corrido = 0;
  for (const p of pausas) {
    if (real < p.en + corrido) return real - corrido;
    if (real < p.en + corrido + p.dura) return p.en;
    corrido += p.dura;
  }
  return real - corrido;
};
const useF = () => historia(useCurrentFrame());

const azul = "#21407E";
const azulOscuro = "#14295A";
const celeste = "#8CC4EE";
const amarillo = "#F6D21C";
const fondo = "#F3F6FB";
const tinta = "#0F1B33";
const gris = "#5B6578";
const fuente = '"Inter", sans-serif';

const espera = delayRender("Inter para la placa de reseñas");
Promise.all(
  ["500", "600", "700", "800"].map((w) => {
    const ff = new FontFace(
      "Inter",
      `url(${staticFile(`resenas/fonts/inter-latin-${w}-normal.woff2`)})`,
      { weight: w },
    );
    return ff.load().then(() => {
      document.fonts.add(ff);
    });
  }),
)
  .then(() => continueRender(espera))
  .catch((err) => cancelRender(err));

const sube = Easing.bezier(0.16, 1, 0.3, 1);
const suave = Easing.inOut(Easing.cubic);
const iv = (
  f: number,
  de: number[],
  a: number[],
  ease: (t: number) => number = suave,
) =>
  interpolate(f, de, a, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

// ---------- Placa (diseño real) ----------

type Pose = { x: number; y: number; w: number; r: number };
// Recorrido de la placa a lo largo del video (centro, ancho, giro).
const poses: [number, Pose][] = [
  [0, { x: 540, y: 1150, w: 800, r: -3 }],
  [130, { x: 540, y: 1150, w: 800, r: 0 }],
  [165, { x: 540, y: 1330, w: 600, r: 0 }],
  [245, { x: 540, y: 1330, w: 600, r: 0 }],
  [280, { x: 500, y: 1130, w: 860, r: 0 }],
  [455, { x: 500, y: 1130, w: 860, r: 0 }],
  [495, { x: 540, y: 470, w: 380, r: 0 }],
  [712, { x: 540, y: 470, w: 380, r: 0 }],
  [752, { x: 540, y: 1045, w: 680, r: -2 }],
  [900, { x: 540, y: 1045, w: 700, r: -2 }],
];

const poseEn = (f: number): Pose => {
  for (let i = 0; i < poses.length - 1; i++) {
    const [fa, a] = poses[i];
    const [fb, b] = poses[i + 1];
    if (f <= fb) {
      const t = iv(f, [fa, fb], [0, 1]);
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        w: a.w + (b.w - a.w) * t,
        r: a.r + (b.r - a.r) * t,
      };
    }
  }
  return poses[poses.length - 1][1];
};

// Proporción de la foto recortada y posición del círculo NFC en la placa.
const PROP = 1;
const NFC = { x: 0.165, y: 0.69 };

const Placa: React.FC = () => {
  const f = useF();
  const real = useCurrentFrame();
  const p = poseEn(f);
  const h = p.w * PROP;
  const flota = Math.sin(real / 28) * 6;
  const entra = iv(f, [0, 14], [0, 1], sube);
  return (
    <div
      style={{
        position: "absolute",
        left: p.x - p.w / 2,
        top: p.y - h / 2 + flota + (1 - entra) * 60,
        width: p.w,
        height: h,
        transform: `rotate(${p.r}deg)`,
        borderRadius: p.w * 0.078,
        overflow: "hidden",
        boxShadow:
          "0 40px 80px rgba(20,41,90,0.28), 0 10px 24px rgba(20,41,90,0.18)",
        opacity: entra,
      }}
    >
      <Img
        src={staticFile("resenas/placa.png")}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
};

// ---------- Textos ----------

const Palabras: React.FC<{
  readonly texto: string;
  readonly desde: number;
  readonly estilo: React.CSSProperties;
}> = ({ texto, desde, estilo }) => {
  const f = useF();
  const ws = texto.split(" ");
  return (
    <div style={estilo}>
      {ws.map((w, i) => {
        const t = iv(f, [desde + i * 3, desde + i * 3 + 18], [0, 1], sube);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              verticalAlign: "top",
              padding: "0.1em 0.03em 0.16em",
              margin: "-0.1em 0 -0.16em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - t) * 105}%)`,
                opacity: iv(t, [0, 0.4], [0, 1], Easing.linear),
              }}
            >
              {w}
            </span>
            {i < ws.length - 1 ? "\u00a0" : null}
          </span>
        );
      })}
    </div>
  );
};

const Titulo: React.FC<{
  readonly desde: number;
  readonly hasta: number;
  readonly top: number;
  readonly lineas: string[];
  readonly sub?: string;
  readonly tam?: number;
  readonly color?: string;
}> = ({ desde, hasta, top, lineas, sub, tam = 76, color = tinta }) => {
  const f = useF();
  if (f < desde - 1 || f > hasta) return null;
  const s = iv(f, [hasta - 12, hasta], [0, 1], Easing.in(Easing.cubic));
  let d = desde;
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top,
        textAlign: "center",
        fontFamily: fuente,
        color,
        opacity: 1 - s,
        transform: `translateY(${-s * 16}px)`,
      }}
    >
      {lineas.map((l, i) => {
        const el = (
          <Palabras
            key={i}
            texto={l}
            desde={d}
            estilo={{
              fontSize: tam,
              fontWeight: 800,
              letterSpacing: -1.5,
              lineHeight: 1.1,
            }}
          />
        );
        d += l.split(" ").length * 3 + 4;
        return el;
      })}
      {sub ? (
        <div
          style={{
            marginTop: 22,
            fontSize: 40,
            fontWeight: 500,
            color: gris,
            lineHeight: 1.3,
            opacity: iv(f, [d + 6, d + 22], [0, 1]),
            transform: `translateY(${(1 - iv(f, [d + 6, d + 22], [0, 1], sube)) * 16}px)`,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

// ---------- Íconos ----------

const Estrella: React.FC<{
  readonly tam: number;
  readonly lleno: number;
}> = ({ tam, lleno }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24">
    <path
      d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
      fill="#D9DEE8"
    />
    <path
      d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"
      fill={amarillo}
      style={{
        transform: `scale(${lleno})`,
        transformOrigin: "12px 12px",
      }}
    />
  </svg>
);

const Estrellas: React.FC<{
  readonly tam: number;
  readonly desde: number;
  readonly paso?: number;
}> = ({ tam, desde, paso = 6 }) => {
  const f = useF();
  return (
    <div style={{ display: "flex", gap: tam * 0.15 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Estrella
          key={i}
          tam={tam}
          lleno={iv(
            f,
            [desde + i * paso, desde + i * paso + 12],
            [0, 1],
            Easing.out(Easing.back(2.2)),
          )}
        />
      ))}
    </div>
  );
};

const trazo = {
  fill: "none",
  stroke: "white",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const iconos: Record<string, React.ReactNode> = {
  rayo: <path {...trazo} d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  mapa: (
    <>
      <path
        {...trazo}
        d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"
      />
      <circle {...trazo} cx="12" cy="9.5" r="2.5" />
    </>
  ),
  bateria: (
    <>
      <rect {...trazo} x="3" y="7" width="16" height="10" rx="2" />
      <path {...trazo} d="M22 11v2M3 21L21 3" />
    </>
  ),
  celu: (
    <>
      <rect {...trazo} x="6" y="2" width="12" height="20" rx="3" />
      <path {...trazo} d="M11 18h2" />
    </>
  ),
  escudo: (
    <path
      {...trazo}
      d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6zM9 12l2 2 4-4"
    />
  ),
};

// ---------- Escena: las estrellas importan ----------

const TarjetaLocal: React.FC = () => {
  const f = useF();
  const desde = 150;
  if (f < desde - 1 || f > 262) return null;
  const e = iv(f, [desde, desde + 20], [0, 1], sube);
  const s = iv(f, [248, 262], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 150,
        right: 150,
        top: 720,
        padding: "34px 40px",
        borderRadius: 34,
        background: "white",
        boxShadow: "0 24px 60px rgba(20,41,90,0.16)",
        fontFamily: fuente,
        opacity: e * (1 - s),
        transform: `translateY(${(1 - e) * 40}px) scale(${0.96 + 0.04 * e})`,
        display: "flex",
        alignItems: "center",
        gap: 28,
      }}
    >
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: 24,
          background: azul,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width={56} height={56} viewBox="0 0 24 24">
          <path
            {...trazo}
            d="M4 10l1.5-5h13L20 10M4 10v9h16v-9M4 10c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3M10 19v-4h4v4"
          />
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 40, fontWeight: 700, color: tinta }}>
          Tu local
        </div>
        <div style={{ marginTop: 10 }}>
          <Estrellas tam={50} desde={desde + 14} />
        </div>
      </div>
    </div>
  );
};

// ---------- Escena: demostración con el celular ----------

const Ondas: React.FC<{ readonly x: number; readonly y: number }> = ({
  x,
  y,
}) => {
  const f = useF();
  if (f < 290 || f > 350) return null;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f - 290 + i * 10) % 30) / 30;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 60 - t * 90,
              top: y - 60 - t * 90,
              width: 120 + t * 180,
              height: 120 + t * 180,
              borderRadius: "50%",
              border: `6px solid ${celeste}`,
              opacity: (1 - t) * iv(f, [290, 300, 340, 350], [0, 1, 1, 0]),
            }}
          />
        );
      })}
    </>
  );
};

const Celular: React.FC = () => {
  const f = useF();
  if (f < 296 || f > 470) return null;
  const { x: nx, y: ny } = nfcEn(f);
  // Entra desde la derecha, se apoya sobre el círculo y después se acerca a
  // la cámara para mostrar la pantalla.
  const llega = iv(f, [296, 332], [0, 1], sube);
  const muestra = iv(f, [352, 384], [0, 1], suave);
  const sale = iv(f, [450, 470], [0, 1], Easing.in(Easing.cubic));
  const W = 380;
  const H = 780;
  const x0 = nx + 120;
  const y0 = ny - 40;
  const x = 1300 + (x0 - 1300) * llega + (700 - x0) * muestra;
  const y = y0 + (1080 - y0) * muestra + sale * 1200;
  const k = 1 + 0.12 * muestra;
  const rot = -14 * (1 - muestra) + 6 * (1 - llega);
  const toque = iv(f, [332, 338, 352], [0, 1, 0]);
  const encendida = f >= 336;
  return (
    <div
      style={{
        position: "absolute",
        left: x - W / 2,
        top: y - H / 2,
        width: W,
        height: H,
        transform: `rotate(${rot}deg) scale(${k})`,
        borderRadius: 64,
        background: "#0B0F17",
        padding: 14,
        boxShadow: "0 50px 90px rgba(10,20,45,0.38)",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          borderRadius: 52,
          overflow: "hidden",
          background: encendida ? "#1F1F1F" : "#141A26",
        }}
      >
        {encendida ? (
          <PantallaGoogle desde={340} vel={1.35} cuadro={f} />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "white",
            opacity: toque * 0.9,
          }}
        />
        {/* Isla de la cámara */}
        <div
          style={{
            position: "absolute",
            top: 16,
            left: "50%",
            width: 110,
            height: 32,
            marginLeft: -55,
            borderRadius: 20,
            background: "#0B0F17",
          }}
        />
      </div>
    </div>
  );
};

// ---------- Escena: beneficios ----------

const beneficios: { icono: string; titulo: string; texto: string }[] = [
  {
    icono: "rayo",
    titulo: "Reseñas en segundos",
    texto: "Acercan el celular y listo.",
  },
  {
    icono: "mapa",
    titulo: "Atraés clientes nuevos",
    texto: "Te encuentran en Google Maps y te eligen.",
  },
  {
    icono: "celu",
    titulo: "Sin apps",
    texto: "Usa NFC, la tecnología con la que mucha gente paga.",
  },
  {
    icono: "bateria",
    titulo: "Sin pilas ni enchufe",
    texto: "El chip NFC no necesita energía.",
  },
  {
    icono: "escudo",
    titulo: "PVC de 10 x 10 cm",
    texto: "Resistente, liviana y fácil de limpiar.",
  },
];

const Beneficios: React.FC = () => {
  const f = useF();
  const desde = 500;
  if (f < desde - 1 || f > 722) return null;
  const s = iv(f, [708, 722], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 740,
        display: "flex",
        flexDirection: "column",
        gap: 22,
        fontFamily: fuente,
        opacity: 1 - s,
      }}
    >
      {beneficios.map((b, i) => {
        const e = iv(f, [desde + i * 26, desde + i * 26 + 22], [0, 1], sube);
        return (
          <div
            key={b.icono}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 30,
              padding: "26px 32px",
              borderRadius: 30,
              background: "white",
              boxShadow: "0 14px 36px rgba(20,41,90,0.10)",
              opacity: e,
              transform: `translateX(${(1 - e) * 80}px)`,
            }}
          >
            <div
              style={{
                width: 96,
                height: 96,
                borderRadius: 26,
                background: azul,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width={54} height={54} viewBox="0 0 24 24">
                {iconos[b.icono]}
              </svg>
            </div>
            <div>
              <div
                style={{
                  fontSize: 42,
                  fontWeight: 800,
                  color: tinta,
                  letterSpacing: -0.8,
                }}
              >
                {b.titulo}
              </div>
              <div
                style={{
                  marginTop: 4,
                  fontSize: 32,
                  fontWeight: 500,
                  color: gris,
                }}
              >
                {b.texto}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Escena: dónde ponerla ----------

const lugares = [
  "Mostrador",
  "Caja",
  "Mesas",
  "Al lado del posnet",
  "Vidriera",
];

const Lugares: React.FC = () => {
  const f = useF();
  const desde = 756;
  if (f < desde - 1) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1420,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: 16,
        fontFamily: fuente,
      }}
    >
      <div
        style={{
          width: "100%",
          textAlign: "center",
          fontSize: 34,
          fontWeight: 600,
          color: gris,
          marginBottom: 2,
          opacity: iv(f, [desde - 4, desde + 12], [0, 1], sube),
        }}
      >
        Recomendamos ponerla cerca de:
      </div>
      {lugares.map((l, i) => {
        const e = iv(f, [desde + i * 5, desde + i * 5 + 16], [0, 1], sube);
        return (
          <div
            key={l}
            style={{
              padding: "16px 30px",
              borderRadius: 40,
              background: "white",
              border: `3px solid ${celeste}`,
              color: azul,
              fontSize: 34,
              fontWeight: 700,
              opacity: e,
              transform: `translateY(${(1 - e) * 24}px)`,
            }}
          >
            {l}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Cierre ----------

const Llamado: React.FC = () => {
  const f = useF();
  const real = useCurrentFrame();
  const desde = 825;
  if (f < desde - 1) return null;
  const e = iv(f, [desde, desde + 18], [0, 1], sube);
  const late = 1 + Math.sin(real / 6) * 0.015 * e;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1700,
        display: "flex",
        justifyContent: "center",
        opacity: e,
        transform: `translateY(${(1 - e) * 30}px) scale(${late})`,
      }}
    >
      <div
        style={{
          padding: "26px 54px",
          borderRadius: 60,
          background: azul,
          color: "white",
          fontFamily: fuente,
          fontSize: 44,
          fontWeight: 800,
          boxShadow: "0 18px 40px rgba(33,64,126,0.35)",
        }}
      >
        Pedí la tuya
      </div>
    </div>
  );
};

const Precio: React.FC = () => {
  const f = useF();
  const desde = 800;
  if (f < desde - 1) return null;
  const e = iv(f, [desde, desde + 20], [0, 1], sube);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 420,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: fuente,
        opacity: e,
        transform: `scale(${0.85 + 0.15 * e})`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 18,
          padding: "14px 40px",
          borderRadius: 30,
          background: amarillo,
          color: azulOscuro,
        }}
      >
        <span style={{ fontSize: 92, fontWeight: 800, letterSpacing: -2 }}>
          $29.000
        </span>
      </div>
      <div
        style={{
          marginTop: 16,
          fontSize: 34,
          fontWeight: 700,
          color: azul,
        }}
      >
        Configuración incluida
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 30,
          fontWeight: 600,
          color: gris,
        }}
      >
        Pago único · Garantía 12 meses
      </div>
    </div>
  );
};

// ---------- Fondo ----------

const Fondo: React.FC = () => {
  const a = Math.sin(useCurrentFrame() / 90) * 40;
  return (
    <AbsoluteFill style={{ background: fondo }}>
      <div
        style={{
          position: "absolute",
          left: -300 + a,
          top: 1250,
          width: 1700,
          height: 1100,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${celeste}55, ${celeste}00)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 300 - a,
          top: -400,
          width: 1200,
          height: 900,
          borderRadius: "50%",
          background: `radial-gradient(closest-side, ${azul}22, ${azul}00)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const PlacaResenas: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: fondo, overflow: "hidden" }}>
      <Fondo />
      <Html5Audio
        src={staticFile("resenas/musica.mp3")}
        volume={(r) =>
          interpolate(
            r,
            [0, 30, PLACA_FRAMES - 60, PLACA_FRAMES],
            [0, 0.07, 0.07, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )
        }
      />
      {VOZ.map((v, i) => (
        <Sequence key={v.archivo} from={comienzoVoz[i]} layout="none">
          <Html5Audio src={staticFile(`resenas/voz/${v.archivo}.wav`)} />
        </Sequence>
      ))}
      {/* Gancho */}
      <Titulo
        desde={-10}
        hasta={140}
        top={300}
        lineas={["¿Tus clientes", "se van contentos…"]}
        sub="…pero casi nadie te deja una reseña?"
      />
      {/* Por qué importan las reseñas */}
      <Titulo
        desde={150}
        hasta={250}
        top={270}
        tam={66}
        lineas={[
          "Antes de elegir entre",
          "dos o más locales,",
          "la gente mira las",
          "estrellas en Google.",
        ]}
        sub="Más y mejores reseñas te traen clientes nuevos."
      />
      <TarjetaLocal />
      {/* Cómo funciona */}
      <Titulo
        desde={262}
        hasta={340}
        top={300}
        tam={70}
        lineas={["Con esta placa,", "acercan el celular…"]}
      />
      <Titulo
        desde={346}
        hasta={458}
        top={270}
        tam={62}
        lineas={["…y se abre tu página", "para dejarte la reseña."]}
        sub="Sin buscarte. Sin descargar nada."
      />
      {/* Beneficios */}
      <Beneficios />
      {/* Dónde ponerla y cierre */}
      <Titulo
        desde={726}
        hasta={HISTORIA + 1}
        top={230}
        tam={66}
        lineas={["Que tus clientes te", "cuenten su experiencia."]}
      />
      <Placa />
      <Ondas {...nfcEn(320)} />
      <Celular />
      <Lugares />
      <Precio />
      <Llamado />
    </AbsoluteFill>
  );
};

// Posición en pantalla del círculo NFC en un cuadro dado.
function nfcEn(f: number) {
  const p = poseEn(f);
  const h = p.w * PROP;
  return {
    x: p.x - p.w / 2 + p.w * NFC.x,
    y: p.y - h / 2 + h * NFC.y,
  };
}
