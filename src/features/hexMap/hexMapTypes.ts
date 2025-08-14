export type HexMapState = {
  cols: number;
  rows: number;
  zoom: number;
  batchSize: number; 
  margin: number;
  loading: boolean;
}

export type AxialCoords = {
  q: number;
  r: number;
};

export type OffsetCoords = {
  col: number;
  row: number;
};

export type Hex = {
  id: string;
  axialCoords: AxialCoords;
  offsetCoords: OffsetCoords;
};