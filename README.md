# Honey Bear
### A react implementation of the [Honeycomb library](https://abbekeultjes.nl/honeycomb/)

This app includes a Hex Map redux store that creates and controls a grid of hexagonal tiles using the coordinates system from Honeycomb. 

Given a number of columns and rows, the `defineGrids` function creates a virtual Honeycomb Grid of that size, and returns a grid of Honeycomb's Hex tiles. As those Hex tiles are classes in Honeycomb, the slice loops through the virtual Honeycomb Grid and creates redux toolkit entities called Hexes that store the offset coordinates. 

There is also a lightweight UI, `hexMapGrid` included that utilizes the same `defineGrids` function to create a grid of hex shaped divs; within each div is a `hexMapTile` component that displays the hex entities.