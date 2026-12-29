// Sample data. Every project, builder, price and landmark here is made up.
// Prices are in lakhs (100 lakh = 1 crore).
const PROJECTS = [
  { id: 1, name: "Neem Grove", builder: "Sample Builder A", zone: "East", area: "Lakeside Road", type: "Apartment", status: "New Launch", possession: "2030-06",
    units: [["1 BHK", 650, 62, 74], ["2 BHK", 1150, 98, 122], ["3 BHK", 1600, 142, 175]],
    highlights: ["Walking track around a lake", "Large clubhouse", "Close to an IT park"], watchouts: ["Long wait for possession", "Busy road at peak hours"] },
  { id: 2, name: "Skyline Court", builder: "Sample Builder B", zone: "North", area: "Airport Avenue", type: "Apartment", status: "New Launch", possession: "2029-12",
    units: [["3 BHK", 1800, 245, 290], ["4 BHK", 2450, 340, 410]],
    highlights: ["Four homes per floor", "Quick airport access", "Mostly open space"], watchouts: ["High entry price", "Area is still developing"] },
  { id: 3, name: "Maple Rows", builder: "Sample Builder C", zone: "South", area: "Orchard Layout", type: "Villa", status: "Under Construction", possession: "2028-03",
    units: [["3 BHK", 2200, 185, 230], ["4 BHK", 3000, 260, 325]],
    highlights: ["Private garden with every villa", "Gated community"], watchouts: ["Longer drive to offices", "Few shops nearby"] },
  { id: 4, name: "Metro Nest", builder: "Sample Builder A", zone: "East", area: "Station Road", type: "Apartment", status: "Ready to Move", possession: "ready",
    units: [["1 BHK", 580, 55, 64], ["2 BHK", 980, 84, 99]],
    highlights: ["Move in now", "Walk to the metro", "Good fit for renting out"], watchouts: ["Fewer amenities", "Limited parking"] },
  { id: 5, name: "Cedar Heights", builder: "Sample Builder D", zone: "North", area: "Hill View Road", type: "Apartment", status: "Under Construction", possession: "2027-09",
    units: [["2 BHK", 1100, 92, 118], ["3 BHK", 1500, 128, 158]],
    highlights: ["Early possession", "Two schools nearby"], watchouts: ["Smaller clubhouse"] },
  { id: 6, name: "Banyan Park", builder: "Sample Builder B", zone: "South", area: "Temple Road", type: "Apartment", status: "Ready to Move", possession: "ready",
    units: [["2 BHK", 1250, 108, 130], ["3 BHK", 1700, 150, 182], ["4 BHK", 2300, 215, 250]],
    highlights: ["Move in now", "Clubhouse already running", "Hospital close by"], watchouts: ["Older layout", "Higher maintenance"] },
  { id: 7, name: "Coral Lanes", builder: "Sample Builder C", zone: "West", area: "Garden Cross", type: "Villa", status: "New Launch", possession: "2029-03",
    units: [["4 BHK", 3400, 390, 470]],
    highlights: ["Only 60 villas", "Private terrace"], watchouts: ["High entry price", "Long wait for possession"] },
  { id: 8, name: "Starter Homes", builder: "Sample Builder D", zone: "West", area: "Mill Road", type: "Apartment", status: "Under Construction", possession: "2028-06",
    units: [["1 BHK", 520, 38, 46], ["2 BHK", 860, 58, 72]],
    highlights: ["Lowest entry price in the list", "Suits first-time buyers"], watchouts: ["Basic amenities", "Area is still developing"] }
];
