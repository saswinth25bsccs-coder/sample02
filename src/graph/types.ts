export interface Point {
  x: number;
  y: number;
}

export interface GraphPreset {
  id: string;
  name: string;
  description: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  fn: (x: number) => number;
}
