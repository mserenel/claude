import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  b,
  cargarFuentes,
  Collage,
  DIR,
  Media,
  PlacaFirmas,
  Titulo,
  Toma,
} from "./FarmacityAftermovie";

// Segundo aftermovie, mismo estilo que el del Centro de Distribución: la
// fiesta de noche (banda en vivo, parrilla, picada, brindis y fotos
// grupales). 1080 × 1080, ~55 s. Reutiliza título, collage y placa final del
// primero, la misma canción y la misma grilla (119 BPM).
//
// Material en public/novia/farmacity-noche/ (no va al repositorio):
//   v/v1..v4.mp4         videos de WhatsApp (derechos, 30 fps, 1080 px)
//   crudo/fNN-image.jpg  fotos
// Las fotos apaisadas de grupo van «enteras» (sobre su propia copia
// desenfocada) para no dejar a nadie afuera del cuadrado.

const BASE = "novia/farmacity-noche/";

// La luz de la fiesta ya es de color (violetas, azules): sólo un toque de
// contraste y brillo, sin calentar, para no ensuciar los tonos.
const GRADO_NOCHE = "saturate(1.04) contrast(1.06) brightness(1.07)";

const FIN_TOMAS = 98; // en tiempos
const PLACA_FIRMAS = 12;
export const NOCHE_FRAMES = b(FIN_TOMAS + PLACA_FIRMAS);

const t = (x: Omit<Toma, "base" | "grado">): Toma => ({
  ...x,
  base: BASE,
  grado: GRADO_NOCHE,
});

// Cada momento aparece una sola vez.
const tomas: Toma[] = [
  // Apertura: el escenario con la pantalla; el título va arriba
  t({ desde: 0, hasta: 8, src: "v4", video: true, inicio: 0, pos: "50% 55%" }),
  // Comida: parrilla y picada
  t({
    desde: 8,
    hasta: 14,
    src: "v2",
    video: true,
    inicio: 0.2,
    pos: "50% 55%",
  }),
  t({
    desde: 14,
    hasta: 20,
    src: "v3",
    video: true,
    inicio: 1.6,
    pos: "50% 50%",
  }),
  // Encuentro
  t({ desde: 20, hasta: 26, src: "f12", entera: true }),
  t({ desde: 26, hasta: 32, src: "f05", pos: "50% 45%" }),
  // Banda en vivo y el compañero cantando
  t({
    desde: 32,
    hasta: 38,
    src: "v1",
    video: true,
    inicio: 0.3,
    pos: "50% 55%",
  }),
  t({
    desde: 38,
    hasta: 46,
    src: "v1",
    video: true,
    inicio: 21.5,
    pos: "50% 45%",
  }),
  // 46–54: collage (ver abajo)
  t({ desde: 54, hasta: 60, src: "f02", pos: "50% 60%" }),
  t({ desde: 60, hasta: 66, src: "f01", pos: "50% 72%" }),
  t({
    desde: 66,
    hasta: 72,
    src: "v4",
    video: true,
    inicio: 14.0,
    pos: "50% 50%",
  }),
  // Momento lento: risas con un trago en la mano
  t({
    desde: 72,
    hasta: 80,
    src: "v4",
    video: true,
    inicio: 9.2,
    vel: 0.55,
    pos: "50% 45%",
  }),
  // Fotos grupales, completas
  t({ desde: 80, hasta: 84, src: "f09", entera: true }),
  t({ desde: 84, hasta: 88, src: "f08", entera: true }),
  t({ desde: 88, hasta: 92, src: "f11", entera: true }),
  t({
    desde: 92,
    hasta: FIN_TOMAS,
    src: "f04",
    entera: true,
    zoom: [1.04, 1.0],
  }),
];

export const FarmacityNoche: React.FC<{
  linea1?: string;
  linea2?: string;
}> = ({ linea1 = "Fiesta de fin de año", linea2 = "Farmacity" }) => {
  cargarFuentes();
  const frame = useCurrentFrame();
  const volumen = interpolate(
    frame,
    [0, 6, NOCHE_FRAMES - 70, NOCHE_FRAMES - 4],
    [0, 0.9, 0.9, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const firmasDesde = b(FIN_TOMAS);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {tomas.map((x) => (
        <Sequence
          key={`${x.src}-${x.desde}`}
          from={b(x.desde)}
          durationInFrames={b(x.hasta) - b(x.desde)}
        >
          <Media t={x} dur={b(x.hasta) - b(x.desde)} />
        </Sequence>
      ))}

      <Sequence from={b(46)} durationInFrames={b(54) - b(46)}>
        <Collage
          fotos={[
            ["f03", "50% 40%"],
            ["f06", "50% 35%"],
            ["f07", "50% 45%"],
          ]}
          dur={b(54) - b(46)}
          base={BASE}
          grado={GRADO_NOCHE}
        />
      </Sequence>

      <Sequence from={4} durationInFrames={b(8) - 4}>
        <Titulo dur={b(8) - 4} linea1={linea1} linea2={linea2} />
      </Sequence>

      <Sequence from={firmasDesde}>
        <PlacaFirmas dur={NOCHE_FRAMES - firmasDesde} />
      </Sequence>

      <Audio
        src={staticFile(`${DIR}musica/one-day.mp3`)}
        trimBefore={Math.round(0.2554 * 30)}
        volume={volumen}
      />
    </AbsoluteFill>
  );
};
