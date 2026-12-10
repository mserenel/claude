import { Composition, Still } from "remotion";
import { conMarca } from "./HerenciaPatria/brand";
import {
  FarmacityAftermovie,
  FARMACITY_FRAMES,
} from "./Novia/FarmacityAftermovie";
import { FarmacityNoche, NOCHE_FRAMES } from "./Novia/FarmacityNoche";
import {
  MatePersonalizado,
  PERSONALIZADO_FRAMES,
} from "./HerenciaPatria/Personalizado";
import { Codo3D, CODO3D_FRAMES } from "./Demos/Codo3D";
import { VULK_FRAMES, VulkDeserve } from "./Demos/VulkDeserve";
import { VENTAS_FRAMES, VentasPro } from "./Demos/VentasPro";
import { CODO_FRAMES, CodoAquasystem } from "./Demos/CodoAquasystem";
import {
  capuchino,
  CAPUCHINO_FRAMES,
  chemex,
  CHEMEX_FRAMES,
  GRANO_FRAMES,
  granoATaza,
  ProcesoCafe,
} from "./Cafe/CafeCapuchino";
import { CafeMolienda, MOLIENDA_FRAMES } from "./Cafe/CafeMolienda";
import { CafeReal } from "./Cafe/CafeReal";
import { CafeTostado, TOSTADO_FRAMES } from "./Cafe/CafeTostado";
import { CAFE_FRAMES, CafeTikTok } from "./Cafe/CafeTikTok";
import { Ad, AD_FRAMES } from "./HerenciaPatria/Ad";
import { Crudo, CRUDO_FRAMES, CRUDO_FRAMES_20 } from "./HerenciaPatria/Crudo";
import { Camionero, CAMIONERO_FRAMES } from "./HerenciaPatria/Camionero";
import { Balcon, BALCON_FRAMES } from "./HerenciaPatria/Balcon";
import {
  TorpedoVenta,
  TORPEDO_VENTA_FRAMES,
} from "./HerenciaPatria/TorpedoVenta";
import { MateNegro, MATE_NEGRO_FRAMES } from "./HerenciaPatria/MateNegro";
import { AnuncioEstatico, estaticos } from "./HerenciaPatria/Estaticos";
import { Cebar, CEBAR_FRAMES } from "./HerenciaPatria/Cebar";
import { Temperatura, TEMPERATURA_FRAMES } from "./HerenciaPatria/Temperatura";
import { TiposDeMate, TIPOS_FRAMES } from "./HerenciaPatria/TiposDeMate";
import { Curar, CURAR_FRAMES, PortadaCurar } from "./HerenciaPatria/Curar";
import { RetargetingOpcion } from "./HerenciaPatria/RetargetingOpciones";
import { Retargeting, RETARGETING_FRAMES } from "./HerenciaPatria/Retargeting";
import {
  BienvenidaHorizontal,
  BienvenidaPopup,
  BienvenidaVertical,
} from "./HerenciaPatria/Bienvenida";
import { DonPatricio, episodioFrames } from "./HerenciaPatria/DonPatricio";
import { agua, bombilla } from "./HerenciaPatria/patricioEpisodios";
import { Portada } from "./HerenciaPatria/Portada";
import { PortadaFeed } from "./HerenciaPatria/PortadaFeed";

// Cada <Composition> aparece en la barra lateral del Studio.

const cta = "Diseñá el tuyo en nuestra tienda online";

// Mismo tamaño y altura de título en todas las portadas de la serie. Arranca
// más abajo que el ícono de Reels, que en la grilla va arriba a la derecha.
const tituloPortada = { top: 430, titleScale: 0.92 };
// Descuento de bienvenida: a confirmar por la marca (porcentaje y código del
// cupón creado en la tienda).
const bienvenida = {
  descuento: "15% OFF",
  detalle: "en tu primera compra",
  codigo: "HERENCIA15",
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* npx remotion render HP-Reel-A out/herencia-patria-A.mp4 */}
      <Composition
        id="HP-Reel-A"
        component={conMarca(Ad)}
        durationInFrames={AD_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ hook: "A" as const, cta }}
      />
      <Composition
        id="HP-Reel-B"
        component={conMarca(Ad)}
        durationInFrames={AD_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ hook: "B" as const, cta }}
      />
      {/* npx remotion render HP-Crudo-A out/herencia-patria-crudo-A.mp4 */}
      {(["A", "B"] as const).map((hook) => (
        <Composition
          key={hook}
          id={`HP-Crudo-${hook}`}
          component={conMarca(Crudo)}
          durationInFrames={CRUDO_FRAMES}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{
            hook,
            cta: "Tradición que se lleva en las manos.",
          }}
        />
      ))}
      {/* npx remotion render HP-Torpedo-Retargeting entregas/torpedo-retargeting.mp4 */}
      <Composition
        id="HP-Torpedo-Retargeting"
        component={conMarca(Retargeting)}
        durationInFrames={RETARGETING_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render HP-Torpedo-Venta entregas/torpedo-venta.mp4 */}
      <Composition
        id="HP-Torpedo-Venta"
        component={conMarca(TorpedoVenta)}
        durationInFrames={TORPEDO_VENTA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render HP-Torpedo-Venta-4x5 entregas/torpedo-venta-4x5.mp4 */}
      <Composition
        id="HP-Torpedo-Venta-4x5"
        component={conMarca(TorpedoVenta)}
        durationInFrames={TORPEDO_VENTA_FRAMES}
        fps={30}
        width={1080}
        height={1350}
      />
      {/* npx remotion render HP-Crudo-A-20s out/herencia-patria-crudo-A-20s.mp4 */}
      <Composition
        id="HP-Crudo-A-20s"
        component={conMarca(Crudo)}
        durationInFrames={CRUDO_FRAMES_20}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          hook: "A20" as const,
          cta: "Tradición que se lleva en las manos.",
        }}
      />
      {/* npx remotion still HP-Portada-Raiz entregas/portada-reel-raiz.jpg */}
      <Still
        id="HP-Portada-Raiz"
        component={conMarca(Portada)}
        width={1080}
        height={1920}
        defaultProps={{
          src: "portada-raiz.jpg",
          lines: ["Hay piezas", "que llevan", "nuestra esencia."],
        }}
      />
      <Still
        id="HP-Portada-Tronco"
        component={conMarca(Portada)}
        width={1080}
        height={1920}
        defaultProps={{
          src: "portada-tronco.jpg",
          lines: ["Hay piezas", "que llevan", "nuestra esencia."],
          titleSize: 88,
          top: 250,
        }}
      />
      {/* npx remotion render HP-Camionero entregas/herencia-patria-camionero.mp4 */}
      <Composition
        id="HP-Camionero"
        component={conMarca(Camionero)}
        durationInFrames={CAMIONERO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ cta: "Calidad que se aprecia." }}
      />
      {/* npx remotion render HP-MateNegro entregas/herencia-patria-mate-negro.mp4 */}
      <Composition
        id="HP-MateNegro"
        component={conMarca(MateNegro)}
        durationInFrames={MATE_NEGRO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ cta: "Tradición que se lleva en las manos." }}
      />
      {/* npx remotion render HP-Balcon entregas/herencia-patria-balcon.mp4 */}
      <Composition
        id="HP-Balcon"
        component={conMarca(Balcon)}
        durationInFrames={BALCON_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ tagline: "Tradición que se lleva en las manos." }}
      />
      {/* npx remotion render HP-DonPatricio-Bombilla entregas/don-patricio-bombilla.mp4 */}
      <Composition
        id="HP-DonPatricio-Bombilla"
        component={conMarca(DonPatricio)}
        durationInFrames={episodioFrames(bombilla)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ep: bombilla }}
      />
      {/* npx remotion render HP-DonPatricio-Agua entregas/don-patricio-agua.mp4 */}
      <Composition
        id="HP-DonPatricio-Agua"
        component={conMarca(DonPatricio)}
        durationInFrames={episodioFrames(agua)}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ep: agua }}
      />
      {/* npx remotion still HP-Estatico-Materiales-4x5 entregas/estatico-materiales-4x5.jpg */}
      {Object.entries(estaticos).flatMap(([nombre, props]) =>
        (
          [
            ["4x5", 1350],
            ["9x16", 1920],
          ] as const
        ).map(([formato, alto]) => (
          <Still
            key={`${nombre}-${formato}`}
            id={`HP-Estatico-${nombre}-${formato}`}
            component={conMarca(AnuncioEstatico)}
            width={1080}
            height={alto}
            defaultProps={props}
          />
        )),
      )}
      {(["minimal", "cupon"] as const).flatMap((estilo) =>
        ["mano", "mesa", "tronco"].flatMap((foto) =>
          (
            [
              ["4x5", 1350],
              ["9x16", 1920],
            ] as const
          ).map(([formato, alto]) => (
            <Still
              key={`${estilo}-${foto}-${formato}`}
              id={`HP-RT-${estilo}-${foto}-${formato}`}
              component={conMarca(RetargetingOpcion)}
              width={1080}
              height={alto}
              defaultProps={{ estilo, foto }}
            />
          )),
        ),
      )}
      {/* npx remotion render HP-Temperatura entregas/temperatura-del-agua.mp4 */}
      <Composition
        id="HP-Temperatura"
        component={conMarca(Temperatura)}
        durationInFrames={TEMPERATURA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render HP-Tipos entregas/tipos-de-mate.mp4 */}
      <Composition
        id="HP-Tipos"
        component={conMarca(TiposDeMate)}
        durationInFrames={TIPOS_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render HP-Curar entregas/como-curar-un-mate.mp4 */}
      <Composition
        id="HP-Curar"
        component={conMarca(Curar)}
        durationInFrames={CURAR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion still HP-Curar-Portada entregas/portada-como-curar.jpg */}
      <Still
        id="HP-Curar-Portada"
        component={conMarca(PortadaCurar)}
        width={1080}
        height={1920}
      />
      {/* bash tools/clips_cafe.sh && npx remotion render Cafe-Capuchino entregas/cafe-capuchino.mp4 */}
      <Composition
        id="Cafe-Capuchino"
        component={ProcesoCafe}
        durationInFrames={CAPUCHINO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ r: capuchino }}
      />
      {/* bash tools/clips_cafe.sh && npx remotion render Cafe-Molienda entregas/cafe-tipos-de-molienda.mp4 */}
      <Composition
        id="Cafe-Molienda"
        component={CafeMolienda}
        durationInFrames={MOLIENDA_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* bash tools/clips_cafe.sh && npx remotion render Cafe-Grano entregas/cafe-del-grano-a-la-taza.mp4 */}
      <Composition
        id="Cafe-Grano"
        component={ProcesoCafe}
        durationInFrames={GRANO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ r: granoATaza }}
      />
      {/* bash tools/clips_cafe.sh && npx remotion render Cafe-Chemex entregas/cafe-chemex.mp4 */}
      <Composition
        id="Cafe-Chemex"
        component={ProcesoCafe}
        durationInFrames={CHEMEX_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ r: chemex }}
      />
      {/* bash tools/clips_cafe.sh && npx remotion render Cafe-08-Tostado entregas/cafe-08-tostado-cafeina.mp4 */}
      <Composition
        id="Cafe-08-Tostado"
        component={CafeTostado}
        durationInFrames={TOSTADO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* bash tools/clips_cafe.sh && npx remotion render Cafe-Real entregas/cafe-tiktok-real.mp4 */}
      <Composition
        id="Cafe-Real"
        component={CafeReal}
        durationInFrames={CAFE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* bash tools/clips_ventas.sh && npx remotion render Ventas-App entregas/ventas-app.mp4 */}
      <Composition
        id="Ventas-App"
        component={VentasPro}
        durationInFrames={VENTAS_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
      {/* npx remotion render ML-Vulk-Deserve entregas/ml-vulk-deserve.mp4 */}
      <Composition
        id="ML-Vulk-Deserve"
        component={VulkDeserve}
        durationInFrames={VULK_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render Demo-Codo-20-3D entregas/demo-codo-20-realista.mp4 --gl=swangle */}
      <Composition
        id="Demo-Codo-20-3D"
        component={Codo3D}
        durationInFrames={CODO3D_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render Demo-Codo-20 entregas/demo-codo-20.mp4 */}
      <Composition
        id="Demo-Codo-20"
        component={CodoAquasystem}
        durationInFrames={CODO_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render Cafe-TikTok entregas/cafe-tiktok.mp4 */}
      <Composition
        id="Cafe-TikTok"
        component={CafeTikTok}
        durationInFrames={CAFE_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render HP-Cebar entregas/como-cebar-un-mate.mp4 */}
      <Composition
        id="HP-Cebar"
        component={conMarca(Cebar)}
        durationInFrames={CEBAR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* npx remotion render HP-Personalizado-A-9x16 entregas/personalizado-A-emocional-9x16.mp4 */}
      {(["A", "B", "C"] as const).map((version) =>
        (["9x16", "4x5"] as const).map((formato) => (
          <Composition
            key={`${version}-${formato}`}
            id={`HP-Personalizado-${version}-${formato}`}
            component={conMarca(MatePersonalizado)}
            durationInFrames={PERSONALIZADO_FRAMES}
            fps={30}
            width={1080}
            height={formato === "9x16" ? 1920 : 1350}
            defaultProps={{ version, formato }}
          />
        )),
      )}
      {/* Igual, con tipografías provisorias (mientras no estén las de la marca) */}
      {(["A", "B", "C"] as const).map((version) =>
        (["9x16", "4x5"] as const).map((formato) => (
          <Composition
            key={`prov-${version}-${formato}`}
            id={`HP-Personalizado-${version}-${formato}-provisoria`}
            component={MatePersonalizado}
            durationInFrames={PERSONALIZADO_FRAMES}
            fps={30}
            width={1080}
            height={formato === "9x16" ? 1920 : 1350}
            defaultProps={{ version, formato, provisoria: true }}
          />
        )),
      )}
      {/* npx remotion still HP-Bienvenida-Popup entregas/popup-tiendanube.png */}
      <Still
        id="HP-Bienvenida-Popup"
        component={conMarca(BienvenidaPopup)}
        width={1035}
        height={570}
        defaultProps={bienvenida}
      />
      {/* npx remotion still HP-Bienvenida-Vertical entregas/bienvenida-celular.png */}
      <Still
        id="HP-Bienvenida-Vertical"
        component={conMarca(BienvenidaVertical)}
        width={1080}
        height={1350}
        defaultProps={bienvenida}
      />
      {/* npx remotion still HP-Bienvenida-Horizontal entregas/bienvenida-compu.png */}
      <Still
        id="HP-Bienvenida-Horizontal"
        component={conMarca(BienvenidaHorizontal)}
        width={1536}
        height={1024}
        defaultProps={bienvenida}
      />
      {/* npx remotion still HP-Portada-Feed entregas/portada-reel-feed.jpg */}
      <Still
        id="HP-Portada-Feed"
        component={conMarca(PortadaFeed)}
        width={1080}
        height={1920}
        defaultProps={{
          src: "portada-raiz-feed.png",
          kicker: "Mate",
          name: "TORPEDO",
          sub: "Cuero Crudo",
          family: "caslon" as const,
          ...tituloPortada,
        }}
      />
      {/* npx remotion still HP-Portada-Camionero entregas/portada-camionero.png */}
      <Still
        id="HP-Portada-Camionero"
        component={conMarca(PortadaFeed)}
        width={1080}
        height={1920}
        defaultProps={{
          src: "portada-camionero.png",
          kicker: "Mate",
          name: "CAMIONERO",
          sub: "Cuero Crudo",
          family: "caslon" as const,
          logoSide: "left" as const,
        }}
      />
      {/* npx remotion still HP-Portada-Camionero-Volcado entregas/portada-camionero-volcado.png */}
      <Still
        id="HP-Portada-Camionero-Volcado"
        component={conMarca(PortadaFeed)}
        width={1080}
        height={1920}
        defaultProps={{
          src: "portada-camionero-volcado.png",
          kicker: "Mate",
          name: "CAMIONERO",
          sub: "Volcado · Cuero Crudo",
          family: "caslon" as const,
          logoSide: "right" as const,
          ...tituloPortada,
          zoom: 1.3,
          focusX: 40,
        }}
      />
      {/* npx remotion render Farmacity-Aftermovie entregas/farmacity-aftermovie.mp4 */}
      <Composition
        id="Farmacity-Aftermovie"
        component={FarmacityAftermovie}
        durationInFrames={FARMACITY_FRAMES}
        fps={30}
        width={1080}
        height={1080}
      />
      {/* npx remotion render Farmacity-Noche entregas/farmacity-noche.mp4 */}
      <Composition
        id="Farmacity-Noche"
        component={FarmacityNoche}
        durationInFrames={NOCHE_FRAMES}
        fps={30}
        width={1080}
        height={1080}
      />
    </>
  );
};
