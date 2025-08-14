import { useSelector } from "react-redux";
import { selectHexById } from "./hexMapSlice";

import type { RootState } from "../../app/store";
import type { Hex } from "./hexMapTypes";

type HexMapTileProps = {
  id: string;
  zoom: number;
};

// The actual hex entity is selected here. zoom is only for display logic, not for the hex entity itself.
const HexMapTile = ({ id, zoom }: HexMapTileProps) => {

  // Get the hex tile by its ID from the Redux store.
  const hex = useSelector((state: RootState) => selectHexById(state, id)) as Hex;

  // for tailwind, add 'flex justify-center items-center relative' to .hex 
  return (
    <div className="hex">
        {hex && zoom > 45 && ( // making sure there's room for the text for now
          <p>{hex.offsetCoords.col}, {hex.offsetCoords.row}</p>
        )}
    </div>
  )
};

export default HexMapTile;
