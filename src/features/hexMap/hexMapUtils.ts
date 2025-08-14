import { defineHex, Grid, rectangle, hexToOffset } from "honeycomb-grid";

import type { Hex as HCHex } from "honeycomb-grid";
import type { OffsetCoords } from "./hexMapTypes";


function defineGrids(cols: number, rows: number): Grid<HCHex> {
    // create virtual hexes to populate the virtual grid 
    const virtualHex = defineHex()

    // create the virtual grid
    const virtualGrid = new Grid(virtualHex, rectangle({start: [0,0], width: cols, height: rows })) // TODO bring in other shape options?

    // create a traverser to traverse the virtual grid
    const worldTraverser = rectangle({start: [0,0], width: cols, height: rows })

    // traverse the virtual grid and create an array of QR coords for our hexes
    return virtualGrid.traverse(worldTraverser)
}

// returns an array of offset coordinates for the hexes in the grid
function getOffsetCoords(cols: number, rows: number): OffsetCoords[] {
    const grid = defineGrids(cols, rows)
    let offsetCoordsArr: OffsetCoords[] = [];
    grid.forEach(hex=>{
        const offsetCoords: OffsetCoords = {col: hexToOffset(hex).col, row: hexToOffset(hex).row};
        offsetCoordsArr.push(offsetCoords);
    })
    return offsetCoordsArr
}

export { getOffsetCoords };