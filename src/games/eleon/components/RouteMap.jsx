import map from "../assets/maps/everdant.webp";

// Posición (en %) de cada marcador dentro de la imagen del mapa
const PINS = {
    "Lush Longtrail": { left: 3, top: 28.7, width: 17.4, height: 11.3 },
    "Bloombright Ruins": { left: 30.8, top: 24.2, width: 20.7, height: 11.2 },
    "Hollow Overgrown": { left: 64.1, top: 43, width: 20.5, height: 11 },
};

export const onMap = (route) => route in PINS;

// Mapa de Everdant Wilds con las rutas donde aparece el Eleon resaltadas
export default function RouteMap({ routes, label, here }) {
    const active = routes.filter(onMap);
    return (
        <figure className="el-map">
            <figcaption>Everdant Wilds</figcaption>
            <div className="el-map-scroll">
                <div className="el-map-img">
                    <img src={map} alt={label} width="1214" height="520" loading="lazy" />
                    {active.map((r) => {
                        const { left, top, width, height } = PINS[r];
                        return (
                            <span key={r} className="el-pin" aria-hidden="true"
                                  style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}>
                                <b>{here}</b>
                                {/* Recorte del mapa a todo color sobre el fondo oscurecido */}
                                <span style={{
                                    backgroundImage: `url(${map})`,
                                    backgroundSize: `${10000 / width}% ${10000 / height}%`,
                                    backgroundPosition: `${(left / (100 - width)) * 100}% ${(top / (100 - height)) * 100}%`,
                                }} />
                            </span>
                        );
                    })}
                </div>
            </div>
        </figure>
    );
}