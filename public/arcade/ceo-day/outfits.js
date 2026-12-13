// CEO for a Day: the outfits Ivan can wear. Each one comes from a photo in the gallery on ivandubovyi.com.
// "mint" is the original set and lives in ./art; every other outfit has its own folder of the same pictures.
export const OUTFITS = [
  { id: "mint", name: "Mint polo", from: "From the meetup photos", dir: "", model: "ivan" },
  { id: "sweats", name: "Grey sweats", from: "Heading out with a backpack", dir: "sweats/", model: "ivan-sweats" },
  { id: "navy", name: "Quarter-zip", from: "In the auditorium", dir: "navy/", model: "ivan-navy" },
  { id: "neon", name: "Neon tee", from: "At the park after a game", dir: "neon/", model: "ivan-neon" },
  { id: "tux", name: "The tux", from: "Dressed up", dir: "tux/", model: "ivan-tux" },
];
export const outfitById = (id) => OUTFITS.find((o) => o.id === id) || OUTFITS[0];
/** Pictures that show Ivan, so they change with the outfit. Everything else is shared. */
export const WEARS = /^(card-|out-|ivan-|end-|list-echo$|title$)/;
