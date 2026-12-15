// Real GLB car models. `<id>.glb` is the full-detail version, `<id>-lo.glb` the light one for crowds.
export type CarId =
  | "gt500" | "mustang69" | "mustang05" | "mustang17" | "911" | "gt3rs" | "p930" | "p964" | "aventador" | "p1" | "senna"
  | "laferrari" | "f488" | "s500" | "miata" | "m2" | "m4" | "m5" | "chaser" | "concept";

export type Car = {
  id: CarId;
  name: string;
  paint: string;
  livery?: boolean; // painted race livery, so the paint can't be changed
  credit: { title: string; author: string; url: string; license: string; licenseUrl: string };
};

const BY = { license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" };
const BYSA = { license: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/" };

export const cars: Car[] = [
  { id: "gt500", name: "Shelby GT500", paint: "#0a3cc0", credit: { title: "Ford Mustang Shelby GT500", author: "Jiaxing", url: "https://sketchfab.com/3d-models/ford-mustang-shelby-gt500-0eaa7a16796540f29461ddae05ecdeb3", ...BY } },
  { id: "911", name: "Porsche 911", paint: "#8f969e", credit: { title: "(FREE) Porsche 911 Carrera 4S", author: "Karol Miklas", url: "https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf", ...BYSA } },
  { id: "aventador", name: "Aventador SVJ", paint: "#c93a00", credit: { title: "Lamborghini Aventador SVJ SDC", author: "SDC PERFORMANCE", url: "https://sketchfab.com/3d-models/lamborghini-aventador-svj-sdc-free-784e4656aca649cca55d6b18740a19b2", ...BY } },
  { id: "mustang69", name: "1969 Mustang", paint: "#b87a08", credit: { title: "Ford Mustang John Bowe 1969", author: "vecarz", url: "https://sketchfab.com/3d-models/ford-mustang-john-bowe-1969-wwwvecarzcom-91a5454aaf02492a9c7e959b8eb6db9f", ...BY } },
  { id: "m4", name: "BMW M4", paint: "#4b5a35", credit: { title: "BMW G82 M4 with Adro Kit 2022", author: "vecarz", url: "https://sketchfab.com/3d-models/bmw-g82-m4-with-adro-kit-2022-wwwvecarzcom-bdea1df6c22e4efd9b01a52034789fd7", ...BY } },
  { id: "m5", name: "BMW M5", paint: "#0b3fb5", credit: { title: "2013 BMW M5 (F10)", author: "DisneyCars", url: "https://sketchfab.com/3d-models/2013-bmw-m5-f10-4dbe6c6a8b0846e2830c08a1946daa3d", ...BY } },
  { id: "gt3rs", name: "911 GT3 RS", paint: "#e9ebee", credit: { title: "Porsche GT3 RS", author: "Black Snow", url: "https://sketchfab.com/BlackSnow02", ...BY } },
  { id: "p1", name: "McLaren P1", paint: "#ff7a00", credit: { title: "Mclaren P1", author: "vecarz", url: "https://sketchfab.com/heynic", ...BY } },
  { id: "laferrari", name: "LaFerrari", paint: "#b8060d", credit: { title: "Ferrari laferrari", author: "deepa.gurnani.ntpc", url: "https://sketchfab.com/deepa.gurnani.ntpc", ...BY } },
  { id: "senna", name: "McLaren Senna", paint: "#f2f3f5", credit: { title: "McLaren Senna Free", author: "Black Snow", url: "https://sketchfab.com/BlackSnow02", ...BY } },
  { id: "f488", name: "Ferrari 488 GT3", paint: "#ffffff", livery: true, credit: { title: "2018 Ferrari 488 GT3", author: "Ddiaz Design", url: "https://sketchfab.com/ddiaz-design", ...BY } },
  { id: "p930", name: "Porsche 930 Turbo", paint: "#9c1019", credit: { title: "FREE 1975 Porsche 911 (930) Turbo", author: "Karol Miklas", url: "https://sketchfab.com/karolmiklas", ...BY } },
  { id: "p964", name: "Porsche 964 wide body", paint: "#ffffff", livery: true, credit: { title: "Low poly Porsche 964 Wide Body", author: "All-Wide", url: "https://sketchfab.com/dsm350", ...BY } },
  { id: "m2", name: "BMW M2", paint: "#1f6fd6", credit: { title: "2023 BMW M2 G87 Adro Carbon Fiber Aero Body Kit", author: "Ddiaz Design", url: "https://sketchfab.com/ddiaz-design", ...BY } },
  { id: "mustang17", name: "Mustang GT 2017", paint: "#a3060c", credit: { title: "Ford Mustang GT 2017", author: "IsaacOldton", url: "https://sketchfab.com/IsaacOldton", ...BY } },
  { id: "mustang05", name: "Mustang GT 2005", paint: "#f0f1f3", credit: { title: "Ford Mustang 2005", author: "Ricy", url: "https://sketchfab.com/Ricy", ...BY } },
  { id: "s500", name: "Mercedes S500", paint: "#1a1c22", credit: { title: "Mercedes Benz S500 W222 S-class", author: "qfep", url: "https://sketchfab.com/xmitkogikerx", ...BY } },
  { id: "miata", name: "Mazda MX-5", paint: "#b30d12", credit: { title: "Mazda Miata MX-5 NA", author: "Lexyc16", url: "https://sketchfab.com/Lexyc16", ...BY } },
  { id: "chaser", name: "Toyota Chaser", paint: "#ffffff", livery: true, credit: { title: "Toyota Chaser TourerV", author: "Swiss_Fox", url: "https://sketchfab.com/Swiss_Fox", ...BY } },
  { id: "concept", name: "Car Concept", paint: "#8e0710", credit: { title: "Car Concept", author: "Eric Chadwick, Darmstadt Graphics Group", url: "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept", ...BY } },
];

export const carById = Object.fromEntries(cars.map((c) => [c.id, c])) as Record<CarId, Car>;

// 24 small rally castings in one shared file (castings.glb). They fill the shelves of
// marques that have no model with a commercial licence.
export type CastId = `rally_${string}`;
export const castingsCredit = { title: "Rally Cars Low Poly 3D Models", author: "Kayque Rotondo", url: "https://github.com/kayquer/rally-cars-low-poly-3d-models", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" };
export const peopleCredit = { title: "Microsoft Rocketbox avatars and animations (the people in the game)", author: "Microsoft", url: "https://github.com/microsoft/Microsoft-Rocketbox", license: "MIT", licenseUrl: "https://github.com/microsoft/Microsoft-Rocketbox/blob/master/LICENSE.md" };
export const toyCarCredit = { title: "Toy Car", author: "Guido Odendahl, materials by Eric Chadwick", url: "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar", license: "CC0 1.0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" };

export const paints = [
  { name: "Shelby Blue", c: "#0a3cc0" },
  { name: "Race Red", c: "#a3060c" },
  { name: "Spectraflame Orange", c: "#d24a00" },
  { name: "Super White", c: "#dfe2e6" },
  { name: "British Green", c: "#0d3a24" },
  { name: "Gold Rush", c: "#a8780f" },
  { name: "Midnight", c: "#0b0c10" },
];
