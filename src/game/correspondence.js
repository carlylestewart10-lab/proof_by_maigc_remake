// Both sides are drawn upright in their own local coordinate system.
// Reflect through the midpoint of the island, independent of camera zoom.
export function opposite({width,height},{x,y}){
  return {x:width-x,y:height-y};
}

// A linked location may be moved to suit the terrain on either side.
// Keep this lookup independent of the loaded map and its save.
export function pairedSites(bounds,sites){
  const above={},below={};
  for(const [name,{surface,underside}] of Object.entries(sites)){
    above[name]=surface;
    below[name]=underside??opposite(bounds,surface);
  }
  return {above,below};
}
