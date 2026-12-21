import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Versión combinada: toma el video animado «Reseñas con un toque» que mandó
// el cliente y le suma, con el mismo estilo (fondo azul, Montserrat, pie con
// barra de avance), lo que le faltaba:
//  · para qué le sirve a un local sumar reseñas,
//  · la placa real (diseño del cliente), su material y medida,
//  · el precio y cómo pedirla.
// Se sacaron del original: el gráfico ilustrativo de «más reseñas», «Hacé la
// cuenta» (estimación que podía leerse como promesa), «10 segundos» y el
// resumen «Todo lo que tenés».

const ORIGINAL = "resenas/toque.mp4";

// Escenas del video original (cuadros, a 30 cps). Cada una empieza y termina
// con el fondo vacío, así que se puede cortar ahí sin que se note.
const o = {
  gancho: [0, 135],
  maps: [135, 291],
  toque: [291, 441],
  segundos: [441, 651],
  celulares: [651, 795],
  bateria: [795, 964],
  lugares: [964, 1102],
  sonrisa: [1102, 1282],
  mala: [1282, 1456],
  cuenta: [1612, 1780],
  ocupo: [1780, 1936],
} as const;

type Escena =
  | { tipo: "original"; tramo: readonly [number, number] }
  | {
      tipo: "propia";
      cual: "beneficios" | "placa" | "demo" | "cierre";
      dur: number;
    };

const escenas: Escena[] = [
  { tipo: "original", tramo: o.gancho },
  { tipo: "original", tramo: o.maps },
  { tipo: "propia", cual: "beneficios", dur: 300 },
  { tipo: "propia", cual: "placa", dur: 180 },
  { tipo: "propia", cual: "demo", dur: 270 },
  { tipo: "original", tramo: o.celulares },
  { tipo: "original", tramo: o.bateria },
  { tipo: "original", tramo: o.lugares },
  { tipo: "original", tramo: o.sonrisa },
  { tipo: "original", tramo: o.mala },
  { tipo: "original", tramo: o.ocupo },
  { tipo: "propia", cual: "cierre", dur: 240 },
];

const durDe = (e: Escena) =>
  e.tipo === "original" ? e.tramo[1] - e.tramo[0] : e.dur;
const inicios = escenas.reduce<number[]>(
  (acc, e, i) => [...acc, i === 0 ? 0 : acc[i - 1] + durDe(escenas[i - 1])],
  [],
);
export const COMBINADO_FRAMES = escenas.reduce((s, e) => s + durDe(e), 0);

// ---------- Estilo del original ----------

const amarillo = "rgb(255,209,67)";
const inactivo = "rgb(44,78,146)";
const celesteTexto = "rgb(187,214,255)";
const fondoGrad =
  "linear-gradient(to bottom, rgb(31,67,137) 0%, rgb(26,56,121) 26%, rgb(19,48,107) 50%, rgb(17,40,94) 73%, rgb(15,36,86) 88%, rgb(14,30,80) 100%)";
const fuente = '"Montserrat", sans-serif';

const espera = delayRender("Montserrat para el video combinado");
Promise.all([
  ...["400", "500"].map((w) => {
    const ff = new FontFace(
      "Roboto",
      `url(${staticFile(`resenas/fonts/roboto-latin-${w}-normal.woff2`)})`,
      { weight: w },
    );
    return ff.load().then(() => {
      document.fonts.add(ff);
    });
  }),
  ...["500", "600", "700", "800"].map((w) => {
    const ff = new FontFace(
      "Montserrat",
      `url(${staticFile(`resenas/fonts/montserrat-latin-${w}-normal.woff2`)})`,
      { weight: w },
    );
    return ff.load().then(() => {
      document.fonts.add(ff);
    });
  }),
])
  .then(() => continueRender(espera))
  .catch((err) => cancelRender(err));

const sube = Easing.bezier(0.16, 1, 0.3, 1);
const iv = (
  f: number,
  de: number[],
  a: number[],
  ease: (t: number) => number = Easing.inOut(Easing.cubic),
) =>
  interpolate(f, de, a, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

// Entrada y salida como en el original: aparece al empezar, se va unos
// cuadros antes del corte y el fondo queda vacío.
const useVis = (dur: number, desde = 0) => {
  const f = useCurrentFrame();
  const e = iv(f, [desde, desde + 16], [0, 1], sube);
  const s = iv(f, [dur - 18, dur - 6], [0, 1]);
  return { e, s, o: e * (1 - s) };
};

const Titulo: React.FC<{
  readonly dur: number;
  readonly lineas: string[];
  readonly top?: number;
}> = ({ dur, lineas, top = 300 }) => {
  const { e, o: op } = useVis(dur);
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top,
        textAlign: "center",
        fontFamily: fuente,
        fontWeight: 800,
        fontSize: 80,
        lineHeight: 1.04,
        color: "white",
        opacity: op,
        transform: `translateY(${(1 - e) * 24}px)`,
      }}
    >
      {lineas.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
  );
};

const Bajada: React.FC<{
  readonly dur: number;
  readonly desde: number;
  readonly top: number;
  readonly children: React.ReactNode;
}> = ({ dur, desde, top, children }) => {
  const { e, o: op } = useVis(dur, desde);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top,
        textAlign: "center",
        fontFamily: fuente,
        fontWeight: 500,
        fontSize: 44,
        lineHeight: 1.3,
        color: celesteTexto,
        opacity: op,
        transform: `translateY(${(1 - e) * 16}px)`,
      }}
    >
      {children}
    </div>
  );
};

const PlacaReal: React.FC<{
  readonly dur: number;
  readonly w: number;
  readonly top: number;
  readonly desde?: number;
}> = ({ dur, w, top, desde = 6 }) => {
  const f = useCurrentFrame();
  const { e, o: op } = useVis(dur, desde);
  return (
    <div
      style={{
        position: "absolute",
        left: 540 - w / 2,
        top: top + Math.sin(f / 26) * 6,
        width: w,
        height: w,
        borderRadius: w * 0.078,
        overflow: "hidden",
        opacity: op,
        transform: `translateY(${(1 - e) * 50}px) scale(${0.92 + 0.08 * e}) rotate(${-2 + 2 * e}deg)`,
        boxShadow: "0 40px 80px rgba(3,10,30,0.5)",
      }}
    >
      <Img
        src={staticFile("resenas/placa.png")}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
    </div>
  );
};

// ---------- Escena propia: para qué sirven las reseñas ----------

const iconoTrazo = {
  fill: "none",
  stroke: "rgb(14,30,80)",
  strokeWidth: 2.2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const motivos: { icono: React.ReactNode; titulo: string; texto: string }[] = [
  {
    icono: (
      <>
        <path
          {...iconoTrazo}
          d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"
        />
        <circle {...iconoTrazo} cx="12" cy="9.5" r="2.5" />
      </>
    ),
    titulo: "Aparecés más arriba en Maps",
    texto: "Google tiene en cuenta las reseñas para mostrar los locales.",
  },
  {
    icono: (
      <path
        {...iconoTrazo}
        d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6zM9 12l2 2 4-4"
      />
    ),
    titulo: "Generás confianza",
    texto: "Entre dos locales, la gente elige el de mejores reseñas.",
  },
  {
    icono: (
      <>
        <circle {...iconoTrazo} cx="9" cy="8" r="3.2" />
        <path {...iconoTrazo} d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" />
        <path {...iconoTrazo} d="M18 8v6M15 11h6" />
      </>
    ),
    titulo: "Llegan clientes nuevos",
    texto: "Gente que no te conocía te encuentra y se anima a entrar.",
  },
  {
    icono: <path {...iconoTrazo} d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5" />,
    titulo: "Las críticas también suman",
    texto: "Una opinión constructiva te muestra qué mejorar.",
  },
];

const Beneficios: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = iv(f, [dur - 18, dur - 6], [0, 1]);
  return (
    <AbsoluteFill>
      <Titulo dur={dur} lineas={["¿Para qué te sirve", "sumar reseñas?"]} />
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 560,
          display: "flex",
          flexDirection: "column",
          gap: 26,
          fontFamily: fuente,
          opacity: 1 - s,
        }}
      >
        {motivos.map((m, i) => {
          const e = iv(f, [20 + i * 30, 20 + i * 30 + 20], [0, 1], sube);
          return (
            <div
              key={m.titulo}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                padding: "28px 32px",
                borderRadius: 30,
                background: "rgba(255,255,255,0.08)",
                border: "2px solid rgba(187,214,255,0.18)",
                opacity: e,
                transform: `translateX(${(1 - e) * 70}px)`,
              }}
            >
              <div
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: "50%",
                  background: amarillo,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width={56} height={56} viewBox="0 0 24 24">
                  {m.icono}
                </svg>
              </div>
              <div>
                <div
                  style={{
                    fontSize: 42,
                    fontWeight: 800,
                    color: "white",
                    lineHeight: 1.12,
                  }}
                >
                  {m.titulo}
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 32,
                    fontWeight: 500,
                    color: celesteTexto,
                    lineHeight: 1.3,
                  }}
                >
                  {m.texto}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- Escena propia: la placa real ----------

const Chip: React.FC<{
  readonly dur: number;
  readonly desde: number;
  readonly children: React.ReactNode;
}> = ({ dur, desde, children }) => {
  const { e, o: op } = useVis(dur, desde);
  return (
    <div
      style={{
        padding: "16px 34px",
        borderRadius: 40,
        background: amarillo,
        color: "rgb(14,30,80)",
        fontFamily: fuente,
        fontWeight: 800,
        fontSize: 38,
        opacity: op,
        transform: `translateY(${(1 - e) * 20}px) scale(${0.9 + 0.1 * e})`,
      }}
    >
      {children}
    </div>
  );
};

const LaPlaca: React.FC<{ readonly dur: number }> = ({ dur }) => (
  <AbsoluteFill>
    <Titulo dur={dur} lineas={["Así es la placa."]} top={330} />
    <PlacaReal dur={dur} w={560} top={500} />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1110,
        display: "flex",
        justifyContent: "center",
        gap: 18,
      }}
    >
      <Chip dur={dur} desde={22}>
        PVC
      </Chip>
      <Chip dur={dur} desde={28}>
        10 x 10 cm
      </Chip>
      <Chip dur={dur} desde={34}>
        Chip NFC
      </Chip>
    </div>
    <Bajada dur={dur} desde={44} top={1240}>
      Adhesiva, resistente y fácil de limpiar.
    </Bajada>
  </AbsoluteFill>
);

// ---------- Escena propia: cierre con precio ----------

const Etiqueta: React.FC<{
  readonly dur: number;
  readonly desde: number;
  readonly children: React.ReactNode;
}> = ({ dur, desde, children }) => {
  const { e, o: op } = useVis(dur, desde);
  return (
    <div
      style={{
        padding: "14px 30px",
        borderRadius: 40,
        border: `3px solid ${amarillo}`,
        color: "white",
        fontFamily: fuente,
        fontWeight: 700,
        fontSize: 36,
        opacity: op,
        transform: `translateY(${(1 - e) * 18}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Cierre: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = useVis(dur + 100, 26);
  const late = 1 + Math.sin(f / 7) * 0.012 * p.e;
  return (
    <AbsoluteFill>
      <Titulo dur={dur + 100} lineas={["Pedí la tuya", "esta semana."]} />
      <PlacaReal dur={dur + 100} w={440} top={510} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1000,
          display: "flex",
          justifyContent: "center",
          opacity: p.o,
          transform: `scale(${(0.85 + 0.15 * p.e) * late})`,
        }}
      >
        <div
          style={{
            padding: "12px 46px",
            borderRadius: 30,
            background: amarillo,
            color: "rgb(14,30,80)",
            fontFamily: fuente,
            fontWeight: 800,
            fontSize: 96,
            letterSpacing: -2,
          }}
        >
          $30.000
        </div>
      </div>
      <Bajada dur={dur + 100} desde={40} top={1170}>
        <span style={{ fontWeight: 700, color: "white" }}>
          Instalación y configuración incluidas
        </span>
      </Bajada>
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 1270,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 16,
        }}
      >
        {["Pago único", "Adhesiva", "Garantía 12 meses"].map((t, i) => (
          <Etiqueta key={t} dur={dur + 100} desde={54 + i * 6}>
            {t}
          </Etiqueta>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// El título original de la escena de Maps («El que tiene más reseñas se
// lleva al cliente») se tapa y se reemplaza: las reseñas pesan sobre todo en
// quien todavía no te conoce.
const NuevoTituloMaps: React.FC<{ readonly dur: number }> = ({ dur }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 250,
        height: 300,
        background: fondoGrad,
        backgroundSize: "1080px 1920px",
        backgroundPosition: "0 -250px",
      }}
    />
    <Titulo
      dur={dur}
      lineas={["Quien no te conoce,", "te elige por", "tus reseñas."]}
      top={282}
    />
  </>
);

// Agregado a la escena «¿Una mala reseña? También suma»: las opiniones
// constructivas son bienvenidas para mejorar.
const ExtraMala: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const { e, o: op } = useVis(dur, 50);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        right: 90,
        top: 1350,
        padding: "26px 34px",
        borderRadius: 28,
        background: "rgba(255,209,67,0.12)",
        border: `2px solid ${amarillo}`,
        textAlign: "center",
        fontFamily: fuente,
        fontWeight: 600,
        fontSize: 38,
        lineHeight: 1.3,
        color: "white",
        opacity: op,
        transform: `translateY(${(1 - e) * 18}px)`,
      }}
    >
      Una crítica constructiva{" "}
      <span style={{ color: amarillo, fontWeight: 800 }}>
        siempre es bienvenida
      </span>
      : te muestra qué mejorar.
    </div>
  );
};

// Parche del fondo: tapa una zona del video original con el mismo degradé.
const Parche: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}> = ({ x, y, w, h }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: fondoGrad,
      backgroundSize: "1080px 1920px",
      backgroundPosition: `${-x}px ${-y}px`,
    }}
  />
);

// Escena «Funciona con iPhone y Android»: bajada nueva que nombra el NFC.
const NuevaBajadaNfc: React.FC<{ readonly dur: number }> = ({ dur }) => (
  <>
    <Parche x={0} y={1150} w={1080} h={190} />
    <Bajada dur={dur} desde={14} top={1180}>
      Usa tecnología NFC, la misma con la que mucha gente ya paga con el celu.
    </Bajada>
  </>
);

// Escena «Yo me ocupo de todo»: la placa dibujada se cambia por la real.
const PlacaEnOcupo: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const { e, o: op } = useVis(dur, 4);
  const w = 360;
  return (
    <>
      <Parche x={50} y={600} w={440} h={450} />
      <div
        style={{
          position: "absolute",
          left: 261 - w / 2,
          top: 823 - w / 2,
          width: w,
          height: w,
          borderRadius: w * 0.078,
          overflow: "hidden",
          opacity: op,
          transform: `translateY(${(1 - e) * 30}px) scale(${0.92 + 0.08 * e})`,
          boxShadow: "0 30px 60px rgba(3,10,30,0.5)",
        }}
      >
        <Img
          src={staticFile("resenas/placa.png")}
          style={{ width: "100%", height: "100%", display: "block" }}
        />
      </div>
    </>
  );
};

// ---------- Escena propia: demostración con la placa real ----------

// Pantalla del celular: copia la página de reseña de Google a la que lleva el
// chip (modo oscuro, como la captura que mandó el cliente), con «TU LOCAL» y
// «CLIENTE» en lugar de los nombres reales.
const roboto = '"Roboto", sans-serif';
const textoResena = "¡Excelente atención! Volvemos seguro.";

const EstrellaG: React.FC<{ readonly tam: number; readonly lleno: number }> = ({
  tam,
  lleno,
}) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24">
    <path
      d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.8l-5.4 3 1.2-6.1-4.5-4.2 6.1-.7z"
      fill="none"
      stroke="#8E9196"
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
    <path
      d="M12 3.2l2.6 5.6 6.1.7-4.5 4.2 1.2 6.1L12 16.8l-5.4 3 1.2-6.1-4.5-4.2 6.1-.7z"
      fill="#FBBC04"
      style={{ transform: `scale(${lleno})`, transformOrigin: "12px 12px" }}
    />
  </svg>
);

const PantallaResena: React.FC<{ readonly desde: number }> = ({ desde }) => {
  const f = useCurrentFrame();
  const e = (a: number) => iv(f, [desde + a, desde + a + 12], [0, 1], sube);
  const letras = Math.round(
    iv(f, [desde + 56, desde + 92], [0, textoResena.length], Easing.linear),
  );
  const activo = iv(f, [desde + 90, desde + 96], [0, 1]);
  const aprieta = iv(f, [desde + 98, desde + 102, desde + 108], [0, 1, 0]);
  const listo = e(108);
  const gris = "#9AA0A6";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#1F1F1F",
        fontFamily: roboto,
        color: "#E3E3E3",
        opacity: e(0),
      }}
    >
      {/* Barra superior */}
      <div
        style={{
          position: "absolute",
          top: 62,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 24,
          fontWeight: 400,
          color: "#F1F1F1",
          letterSpacing: 0.5,
        }}
      >
        TU LOCAL
      </div>
      <svg
        width={26}
        height={26}
        viewBox="0 0 24 24"
        style={{ position: "absolute", top: 63, left: 16 }}
      >
        <path
          d="M20 12H5M11 5l-7 7 7 7"
          fill="none"
          stroke="#E3E3E3"
          strokeWidth={2}
        />
      </svg>
      {/* Quién publica */}
      <div
        style={{
          position: "absolute",
          top: 128,
          left: 26,
          right: 20,
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: "50%",
            background: "#8D6E63",
            color: "white",
            fontSize: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          C
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, color: "#F1F1F1" }}>CLIENTE</div>
          <div style={{ fontSize: 14, color: gris, marginTop: 2 }}>
            Se mostrará públicamente en Google
          </div>
        </div>
        <svg width={22} height={22} viewBox="0 0 24 24">
          <circle
            cx="12"
            cy="12"
            r="9.5"
            fill="none"
            stroke={gris}
            strokeWidth={1.8}
          />
          <path
            d="M12 11v6M12 7.5v.5"
            stroke={gris}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
      </div>
      {/* Estrellas */}
      <div
        style={{
          position: "absolute",
          top: 214,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 10,
        }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <EstrellaG
            key={i}
            tam={44}
            lleno={iv(
              f,
              [desde + 22 + i * 5, desde + 32 + i * 5],
              [0, 1],
              Easing.out(Easing.back(2.2)),
            )}
          />
        ))}
      </div>
      {/* Texto de la reseña */}
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 16,
          right: 16,
          height: 100,
          borderRadius: 6,
          border: `1.5px solid ${letras > 0 ? "#A8C7FA" : "#C4C7C5"}`,
          padding: "12px 14px",
          fontSize: 16,
          lineHeight: 1.35,
          color: letras > 0 ? "#E3E3E3" : gris,
        }}
      >
        {letras > 0
          ? textoResena.slice(0, letras)
          : "Comparte detalles sobre tu experiencia en este lugar"}
      </div>
      {/* Agregar fotos */}
      <div
        style={{
          position: "absolute",
          top: 418,
          left: 16,
          right: 16,
          height: 46,
          borderRadius: 23,
          background: "#2B303B",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontSize: 17,
          fontWeight: 500,
          color: "#E3E3E3",
        }}
      >
        <svg width={20} height={20} viewBox="0 0 24 24">
          <rect x="3" y="7" width="15" height="13" rx="2" fill="#A8C7FA" />
          <circle cx="10.5" cy="13.5" r="3" fill="#2B303B" />
          <path d="M20 3v6M17 6h6" stroke="#A8C7FA" strokeWidth={2} />
        </svg>
        Agregar fotos
      </div>
      {/* Publicar */}
      <div
        style={{
          position: "absolute",
          bottom: 22,
          left: 16,
          right: 16,
          height: 48,
          borderRadius: 24,
          background: activo > 0.5 ? "#A8C7FA" : "#353535",
          color: activo > 0.5 ? "#062E6F" : "#7A7A7A",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
          fontWeight: 500,
          transform: `scale(${1 - 0.06 * aprieta})`,
        }}
      >
        Publicar
      </div>
      {/* Reseña publicada */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "#1F1F1F",
          opacity: listo,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#F1F1F1",
        }}
      >
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: "50%",
            background: amarillo,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${iv(f, [desde + 112, desde + 128], [0.4, 1], Easing.out(Easing.back(2)))})`,
          }}
        >
          <svg width={64} height={64} viewBox="0 0 24 24">
            <path
              d="M5 12.5l4.5 4.5L19 7.5"
              fill="none"
              stroke="rgb(14,30,80)"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div style={{ marginTop: 24, fontSize: 26, fontWeight: 500 }}>
          ¡Reseña publicada!
        </div>
      </div>
    </div>
  );
};

const Demo: React.FC<{ readonly dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const w = 620;
  const top = 560;
  const nx = 540 - w / 2 + w * 0.165;
  const ny = top + w * 0.69;
  const fin = iv(f, [dur - 18, dur - 6], [0, 1]);
  // Ondas NFC antes de que llegue el celular.
  const ondas = [0, 1, 2].map((i) => {
    const t = ((((f - 24 + i * 10) % 30) + 30) % 30) / 30;
    const vis = iv(f, [24, 32, 66, 76], [0, 1, 1, 0]);
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: nx - 60 - t * 90,
          top: ny - 60 - t * 90,
          width: 120 + t * 180,
          height: 120 + t * 180,
          borderRadius: "50%",
          border: `6px solid ${amarillo}`,
          opacity: (1 - t) * vis,
        }}
      />
    );
  });
  // Celular: entra desde la derecha, se apoya sobre la placa y después se
  // acerca a la cámara para mostrar la pantalla.
  const llega = iv(f, [40, 76], [0, 1], sube);
  const muestra = iv(f, [96, 128], [0, 1]);
  const W = 380;
  const H = 780;
  const x0 = nx + 120;
  const y0 = ny - 40;
  const cx = 1350 + (x0 - 1350) * llega + (720 - x0) * muestra;
  const cy = y0 + (950 - y0) * muestra;
  const k = 1 + 0.1 * muestra;
  const rot = -14 * (1 - muestra) + 6 * (1 - llega);
  const toque = iv(f, [76, 82, 96], [0, 1, 0]);
  const encendida = f >= 80;
  return (
    <AbsoluteFill style={{ opacity: 1 - fin }}>
      <Titulo dur={dur + 100} lineas={["Acercan el celular.", "Nada más."]} />
      <PlacaReal dur={dur + 100} w={w} top={top} desde={4} />
      {ondas}
      {f >= 40 ? (
        <div
          style={{
            position: "absolute",
            left: cx - W / 2,
            top: cy - H / 2,
            width: W,
            height: H,
            transform: `rotate(${rot}deg) scale(${k})`,
            borderRadius: 64,
            background: "#0B0F17",
            padding: 14,
            boxShadow: "0 50px 90px rgba(3,10,30,0.55)",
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
            {encendida ? <PantallaResena desde={84} /> : null}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "white",
                opacity: toque * 0.9,
              }}
            />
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
      ) : null}
      <Bajada dur={100} desde={4} top={1430}>
        Sin apps. Sin escanear.
      </Bajada>
      <Bajada dur={dur + 100} desde={104} top={1430}>
        Se abre tu página de Google y en segundos dejan la reseña.
      </Bajada>
    </AbsoluteFill>
  );
};

// ---------- Pie con avance (reemplaza el del original) ----------

const Pie: React.FC<{ readonly actual: number }> = ({ actual }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1690,
        height: 130,
        background:
          "linear-gradient(to bottom, rgb(15,36,86), rgb(14,32,82) 60%, rgb(14,31,81))",
      }}
    />
    {escenas.map((_, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: 540 - (escenas.length * 54 - 10) / 2 + i * 54,
          top: 1712,
          width: 44,
          height: 8,
          borderRadius: 4,
          background: i <= actual ? amarillo : inactivo,
        }}
      />
    ))}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1757,
        textAlign: "center",
        fontFamily: fuente,
        fontWeight: 700,
        fontSize: 37,
        color: amarillo,
      }}
    >
      ★ Más reseñas para tu local ★
    </div>
  </>
);

export const PlacaCombinado: React.FC = () => {
  const f = useCurrentFrame();
  let actual = 0;
  inicios.forEach((ini, i) => {
    if (f >= ini) actual = i;
  });
  return (
    <AbsoluteFill style={{ background: fondoGrad }}>
      {escenas.map((e, i) => (
        <Sequence key={i} from={inicios[i]} durationInFrames={durDe(e)}>
          {e.tipo === "original" ? (
            <>
              <OffthreadVideo
                src={staticFile(ORIGINAL)}
                trimBefore={e.tramo[0]}
                muted
              />
              {e.tramo === o.maps ? <NuevoTituloMaps dur={durDe(e)} /> : null}
              {e.tramo === o.mala ? <ExtraMala dur={durDe(e)} /> : null}
              {e.tramo === o.celulares ? (
                <NuevaBajadaNfc dur={durDe(e)} />
              ) : null}
              {e.tramo === o.ocupo ? <PlacaEnOcupo dur={durDe(e)} /> : null}
            </>
          ) : e.cual === "beneficios" ? (
            <Beneficios dur={e.dur} />
          ) : e.cual === "demo" ? (
            <Demo dur={e.dur} />
          ) : e.cual === "placa" ? (
            <LaPlaca dur={e.dur} />
          ) : (
            <Cierre dur={e.dur} />
          )}
        </Sequence>
      ))}
      <Pie actual={actual} />
    </AbsoluteFill>
  );
};
