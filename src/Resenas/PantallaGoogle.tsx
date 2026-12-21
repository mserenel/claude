import {
  cancelRender,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Pantalla del celular en los videos de la placa de reseñas: la página de
// reseña de Google a la que lleva el chip, con «TU LOCAL» y «CLIENTE».
// «vel» acelera la animación (1 = ritmo normal).

const amarillo = "rgb(255,209,67)";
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

const espera = delayRender("Roboto para la pantalla de Google");
Promise.all(
  ["400", "500"].map((w) => {
    const ff = new FontFace(
      "Roboto",
      `url(${staticFile(`resenas/fonts/roboto-latin-${w}-normal.woff2`)})`,
      { weight: w },
    );
    return ff.load().then(() => {
      document.fonts.add(ff);
    });
  }),
)
  .then(() => continueRender(espera))
  .catch((err) => cancelRender(err));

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

export const PantallaGoogle: React.FC<{
  readonly desde: number;
  readonly vel?: number;
  // Cuadro a usar en lugar del actual (para videos con pausas).
  readonly cuadro?: number;
}> = ({ desde, vel = 1, cuadro }) => {
  const actual = useCurrentFrame();
  const f = cuadro ?? actual;
  const e = (a: number) =>
    iv(f, [desde + a / vel, desde + (a + 12) / vel], [0, 1], sube);
  const letras = Math.round(
    iv(
      f,
      [desde + 56 / vel, desde + 92 / vel],
      [0, textoResena.length],
      Easing.linear,
    ),
  );
  const activo = iv(f, [desde + 90 / vel, desde + 96 / vel], [0, 1]);
  const aprieta = iv(
    f,
    [desde + 98 / vel, desde + 102 / vel, desde + 108 / vel],
    [0, 1, 0],
  );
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
              [desde + 22 / vel + i * 5, desde + 32 / vel + i * 5],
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
            transform: `scale(${iv(f, [desde + 112 / vel, desde + 128 / vel], [0.4, 1], Easing.out(Easing.back(2)))})`,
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
