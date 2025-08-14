import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import HexMapTile from "./hexMapTile";
import { loadHexMap } from "./hexMapSlice";
import { getOffsetCoords } from "./hexMapUtils";

import type { RootState, AppDispatch } from "../../app/store";
import type { OffsetCoords } from "./hexMapTypes"

import './hexMap.css';

// Creates a virtual grid of hex tiles based on the hexMap rows and columns. 
const HexMapGrid = () => {
  const dispatch: AppDispatch = useDispatch();
  const { cols, rows, zoom, margin, loading } = useSelector((state: RootState) => state.hexMap);

  // If the hex map is loading, dispatch the loadHexMap action to generate the hexes.
  useEffect(() => {
    if (loading) {
      dispatch(loadHexMap());
    }
  }, [dispatch, loading]);

  // CSS for the hex grid based on zoom and margin. https://css-tricks.com/hexagons-and-beyond-flexible-responsive-grid-patterns-sans-media-queries/ explains the math behind the hexagon layout.
  const css = 
    `.hex-map-grid .hex-map-grid-row:nth-child(odd) {
        margin-left: calc(${zoom}px / 2 + ${margin}px);
    }
    .hex-map-grid .hex {
        width: ${zoom}px;
        margin: ${margin}px ${margin}px calc(${margin}px - ${zoom}px * 0.2886 + 1px); 
        height: calc(${zoom}px * 1.1547);
    }`;

  // Get the offset coordinates of a virtual grid of hexes based on the number of columns and rows.
  const offsetCoordsArr: OffsetCoords[] = getOffsetCoords(cols, rows);

  // Group the offset coordinates by row to create a structured layout for rendering.
  const rowsOfCoords = offsetCoordsArr.reduce((acc: { [row: number]: OffsetCoords[] }, coord: OffsetCoords) => {
    if (!acc[coord.row]) {
      acc[coord.row] = []
    };
    acc[coord.row].push(coord);
    return acc;
  }, {} as { [row: number]: OffsetCoords[] });

  // Sort the rows by row number to maintain the correct order in the grid.
  const sortedRows: [string, OffsetCoords[]][] = Object.entries(rowsOfCoords).sort(
    ([rowA], [rowB]) => Number(rowA) - Number(rowB)
  );

  return (
    <div className="hex-map-grid-view-port">
      <div className="hex-map-grid">
        <style>
          {css}
        </style>
          
        {sortedRows.map(([rowNumber, cols]) => { // Render each row of hexes

          // Sort columns within the row
          const sortedCols = cols.sort((a, b) => a.col - b.col);

          return (
            <div key={rowNumber} className="hex-map-grid-row">
              {sortedCols.map(({ col, row }) => ( // Render each hex tile in the row
                <div key={`${col}_${row}_hex_wrapper`} className="hex-map-tile-wrapper">
                <HexMapTile
                  key={`${col}_${row}`}
                  id={`${col}_${row}`}
                  zoom={zoom}
                />
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  );

};

export default HexMapGrid;