import { createSlice, createEntityAdapter, createAsyncThunk } from "@reduxjs/toolkit";
import { getOffsetCoords, getAxialCoords } from './hexMapUtils';

import type { HexMapState, Hex, OffsetCoords, AxialCoords } from './hexMapTypes';
import type { PayloadAction, EntityState } from "@reduxjs/toolkit";
import type { RootState } from '../../app/store';


// this is used to generate the hex map and control its properties
const initialHexMapState: HexMapState = {
  cols: 40, // number of hex columns
  rows: 40, // number of hex rows
  zoom: 15, // adjusts the size of hex tiles in pixels
  batchSize: 40, // number of hexes to generate per batch
  margin: 5, // margin between hex tiles in pixels
  loading: true, // loading state for hexMap generation
}

 // create an entity adapter for Hex objects. The honeycomb lib uses classes, so we're mimicing them to a degree here.
const hexAdapter = createEntityAdapter<Hex>({ 
  sortComparer: (a:Hex, b:Hex) => b.offsetCoords.col - a.offsetCoords.col || b.offsetCoords.row - a.offsetCoords.row,
})

type HexMapEntityState = EntityState<Hex, string> & HexMapState;

const initialState: HexMapEntityState = hexAdapter.getInitialState(initialHexMapState);

export const loadHexMap = createAsyncThunk<
  void,
  void,
  { state: RootState }
>(
  'hexMap/loadHexMap',
  async (_arg, {dispatch, getState}) => {
    const state = getState() as RootState;

    const { cols, rows, batchSize } = state.hexMap as HexMapState;

    // hexesToAdd will hold batches of hexes to be added to the hexMap
    let hexesToAdd: Hex[] = [];

    const offsetCoordsArr:OffsetCoords[] = getOffsetCoords(cols, rows); // offset coordinates created by the honeycomb lib
    const axialCoordsArr:AxialCoords[] = getAxialCoords(cols, rows); // axial coordinates created by the honeycomb lib
    // batching logic
    const totalHexes = offsetCoordsArr.length;
    let generatedHexes = 0;

    return new Promise(() =>{
      const generateBatch = () => {
        let count = 0;
        while (count < batchSize && generatedHexes < totalHexes) {
          const offsetCoords:OffsetCoords = offsetCoordsArr[generatedHexes];
          const axialCoords:AxialCoords = axialCoordsArr[generatedHexes];
          
          const id: string = `${offsetCoords.col}_${offsetCoords.row}`;

          // generate the hex
          const hex: Hex = {
            id: id,
            offsetCoords: offsetCoords,
            axialCoords: axialCoords
          };

          hexesToAdd.push(hex);
          generatedHexes++;
          count++;
        }

        if (hexesToAdd.length > 0) {
          dispatch(upsertHexes(hexesToAdd));
          hexesToAdd = [];
        }

        if (generatedHexes < totalHexes) {
          requestAnimationFrame(generateBatch);
        } else {
          // Second pass: neighbor-based adjustment
          // const state = getState();

        }
      };
      requestAnimationFrame(generateBatch);
    })
  }
);

const hexMapSlice = createSlice({
  name: "hexMap",
  initialState: initialState,
  reducers: {
    // Reducers for hexMap state -- these are useful for testing.
    setZoom(state, action: PayloadAction<number>) {
      state.zoom = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    // hex reducers
    upsertHex(state, action: PayloadAction<Hex>) {
      hexAdapter.upsertOne(state, action.payload);  
    },
    upsertHexes(state, action: PayloadAction<Hex[]>) {
      hexAdapter.upsertMany(state, action.payload);
    },
  },
});

export const {
  setZoom,
  setLoading,
  upsertHex,
  upsertHexes
} = hexMapSlice.actions;

export const { 
  selectAll: selectAllHexes,
  selectById: selectHexById,
  selectIds: selectHexIds, 
  } =
  hexAdapter.getSelectors(
    (state: RootState) => state.hexMap as EntityState<Hex, string>
  );


export const hexMapReducer = hexMapSlice.reducer;