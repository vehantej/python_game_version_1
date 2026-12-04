export interface Zone {
  id: number;
  name: string;
  lessonRange: [number, number];
  background: string;
  midground: string;
}

export const ZONES: Zone[] = [
  { id: 1, name: "Hatchling Jungle", lessonRange: [1, 2], background: "/assets/path-map/zones/bg-zone-1.jpg", midground: "/assets/path-map/zones/mid-zone-1.png" },
  { id: 2, name: "Crossroads", lessonRange: [3, 4], background: "/assets/path-map/zones/bg-zone-2.jpg", midground: "/assets/path-map/zones/mid-zone-1.png" },
  { id: 3, name: "Treasure Caves", lessonRange: [5, 7], background: "/assets/path-map/zones/bg-zone-3.jpg", midground: "/assets/path-map/zones/mid-zone-3.png" },
  { id: 4, name: "Builder's Temple", lessonRange: [8, 11], background: "/assets/path-map/zones/bg-zone-4.jpg", midground: "/assets/path-map/zones/mid-zone-4.png" },
  { id: 5, name: "Dragon Peak", lessonRange: [12, 15], background: "/assets/path-map/zones/bg-zone-5.jpg", midground: "/assets/path-map/zones/mid-zone-5.png" },
];
