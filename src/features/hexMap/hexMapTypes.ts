export type HexMapState = {
  cols: number; // number of hex columns
  rows: number; // number of hex rows
  zoom: number; // adjusts the size of hex tiles in pixels
  batchSize: number; // number of hexes to update in a single batch. set this to cols * rows for a single pass, but this is not recommended for large maps. 
  margin: number; // margin between hex tiles in pixels. This might be better derived from zoom, particularly on smaller zoom levels.
  loading: boolean; // loading state for hexMap generation.
}

// these coordinates are used to position hexes in the grid, and are created by a virtual honeycomb grid.
export type OffsetCoords = {
  col: number;
  row: number;
};

export type Hex = {
  id: string; // unique identifier for the hex, in the format "col_row"
  offsetCoords: OffsetCoords; // the location of the hex in the grid
};