import { createSlice, createEntityAdapter, createAsyncThunk } from "@reduxjs/toolkit";
import { getOffsetCoords } from './hexMapUtils';

import type { HexMapState, Hex, OffsetCoords } from './hexMapTypes';
import type { PayloadAction, EntityState } from "@reduxjs/toolkit";
import type { RootState } from '../../app/store';


// this is used to generate the hex map and control its properties
const initialHexMapState: HexMapState = {
  cols: 20,
  rows: 20,
  zoom: 46, // if set lower than 46, the hexes will currently not display text per the check in hexMapTile.tsx
  batchSize: 20,
  margin: 5,
  loading: true,
}

 // create an entity adapter for Hex objects. The honeycomb lib uses Hex classes so this is mimicing that structure.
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

    // hexesToAdd will hold batches of hexes to be added to the hexMap slice.
    let hexesToAdd: Hex[] = [];

    const offsetCoordsArr:OffsetCoords[] = getOffsetCoords(cols, rows); // offset coordinates created by the honeycomb lib

    // batching logic
    const totalHexes = offsetCoordsArr.length;
    let generatedHexes = 0;

    return new Promise(() =>{
      const generateBatch = () => {
        let count = 0;
        while (count < batchSize && generatedHexes < totalHexes) {

          // create the hex meta data
          const offsetCoords:OffsetCoords = offsetCoordsArr[generatedHexes];
          const id: string = `${offsetCoords.col}_${offsetCoords.row}`;

          // generate the hex
          const hex: Hex = {
            id: id,
            offsetCoords: offsetCoords,
          };

          // more batching logic
          hexesToAdd.push(hex);
          generatedHexes++;
          count++;
        }

        if (hexesToAdd.length > 0) {
          dispatch(addHexes(hexesToAdd));
          hexesToAdd = [];
        }

        if (generatedHexes < totalHexes) {
          // paint the next batch
          requestAnimationFrame(generateBatch);
        } else {
          // Once the hexes are generated, set loading to false. Additional logic can be added here if needed.
          // const state = getState();
          dispatch(setLoading(false));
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
    // Reducers for hexMap state -- zoom is useful for testing even if not left in the final product.
    setZoom(state, action: PayloadAction<number>) {
      state.zoom = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    addHexes(state, action: PayloadAction<Hex[]>) {
      hexAdapter.addMany(state, action.payload);
    },
  },
});

export const {
  setZoom,
  setLoading,
  addHexes
} = hexMapSlice.actions;

export const { 
  selectById: selectHexById, 
  } =
  hexAdapter.getSelectors(
    (state: RootState) => state.hexMap as EntityState<Hex, string>
  );


export const hexMapReducer = hexMapSlice.reducer;