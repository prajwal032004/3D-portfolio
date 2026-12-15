export type Pen = { name: string; body: string; trim: string; metal?: boolean; ink: string; nib: number };

export const PENS: Pen[] = [
  { name: "Black & Gold ballpoint", body: "#0d0d0f", trim: "#d4a845", ink: "#14203f", nib: 4.2 },
  { name: "Brushed gold", body: "#c99a3e", trim: "#e8c46a", metal: true, ink: "#5a2c12", nib: 5 },
  { name: "Red & chrome", body: "#a3121d", trim: "#d9dde2", ink: "#b0101e", nib: 4.2 },
  { name: "Stainless with gold ring", body: "#b9bec6", trim: "#d4a845", metal: true, ink: "#1238a8", nib: 4.6 },
  { name: "Burgundy roller", body: "#6e0f1e", trim: "#d9dde2", ink: "#6b1538", nib: 5.6 },
  { name: "Matte black & chrome", body: "#1b1c20", trim: "#d9dde2", ink: "#17171a", nib: 6.4 },
  { name: "Classic red", body: "#c0182a", trim: "#d9dde2", ink: "#0f6a4a", nib: 4.8 },
  { name: "Steel & black", body: "#8d939b", trim: "#1b1c20", metal: true, ink: "#5a2aa8", nib: 5.2 },
];
