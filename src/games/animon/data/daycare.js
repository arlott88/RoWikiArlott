// ESTIMACIÓN: la compatibilidad del Daycare la decide el servidor del juego y no está en los archivos del cliente.
// Cuando confirmes una pareja en el juego (COMPATIBLE / NO EFFECT), edita estas listas.
export const NO_BREED_SECTIONS = ["raid", "exclusive"]; // secciones que se asume que NO crían
export const NO_BREED_IDS = []; // ids concretos que NO crían
export const YES_BREED_IDS = []; // ids confirmados que SÍ crían (tienen prioridad)

export const canBreed = (a) =>
    YES_BREED_IDS.includes(a.id) || (!NO_BREED_SECTIONS.includes(a.section) && !NO_BREED_IDS.includes(a.id));