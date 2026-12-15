import type { CarId } from "@/data/cars";

/** v changes whenever a model file is rewritten, so no browser keeps an old copy. Kept apart from the 3D code so the loader can use it. */
export const carUrl = (id: CarId, lo = false) => `/models/${id}${lo ? "-lo" : ""}.glb?v=2`;
