// SAMPLE DATA. Builders, projects, prices, RERA numbers and landmarks are made up.
const B = (founded, type, projects, area, presence, reputation, delivery) => ({
  founded, founder: "Sample founder", type, hq: "Bengaluru", projects, area, presence,
  awards: "Sample award 1, Sample award 2", landmarks: "Sample Heights, Sample Gardens, Sample Square",
  reputation, financials: "Sample figure", delivery });

export const BUILDER_PROFILES = {
  "Demo Builder A": B("1990 (sample)", "Listed (sample)", "120+ projects", "60M+ sq.ft", "Bangalore, Hyderabad, Chennai", "Large developer known for townships with many amenities.", "Usually on time for large projects."),
  "Demo Builder B": B("1996 (sample)", "Listed (sample)", "70+ projects", "40M+ sq.ft", "Bangalore, Mumbai, Pune", "Premium developer focused on low-density homes.", "Strong record, with careful finishing."),
  "Demo Builder C": B("2001 (sample)", "Private", "35+ projects", "20M+ sq.ft", "Bangalore", "Mid-segment developer known for value pricing.", "Good record in Bangalore."),
  "Demo Builder D": B("2006 (sample)", "Private", "18+ projects", "10M+ sq.ft", "Bangalore", "Villa specialist with gated, green communities.", "Good community upkeep after handover."),
  "Demo Builder E": B("2010 (sample)", "Private", "12+ projects", "6M+ sq.ft", "Bangalore, Hyderabad", "Newer developer with affordable first homes.", "Growing record on smaller projects."),
};

const money = v => v >= 100 ? `₹${+(v / 100).toFixed(2)}Cr` : `₹${v}L`;
let n = 0;
function project(name, builder, location, area, type, status, possession, q, units, homes, towers, land, emoji, tagline, highlights, pros, cons) {
  n += 1;
  const year = +(possession.match(/\d{4}/) || [2025])[0];
  const configs = units.map(u => u[0]);
  const from = money(Math.min(...units.map(u => u[2])));
  return {
    id: n, name, builder, location, area, type, status, possession, possessionYear: year, possessionQ: q,
    configPricing: units.map(([config, size, priceMin, priceMax]) => ({ config, size: `${size} sqft`, priceMin, priceMax, priceDisplay: `${money(priceMin)} – ${money(priceMax)}` })),
    rera: `SAMPLE-RERA-${String(n).padStart(3, "0")}`, totalUnits: homes, towers, landArea: land,
    sizeRange: `${units[0][1].split("–")[0]}–${units.at(-1)[1].split("–").at(-1)} sq.ft`,
    approxPSF: `~₹${(Math.round(units[0][2] * 100000 / +units[0][1].split("–")[0] / 100) * 100).toLocaleString("en-IN")}/sqft`,
    amenities: type === "Villa" ? "Clubhouse, Swimming Pool, Gym, Kids Play Area, Jogging Track, Private Garden per villa, Gated Community" : "Clubhouse, Swimming Pool, Gym, Kids Play Area, Sports Courts, Jogging Track, Landscaped Gardens, 24/7 Security",
    connectivity: `${area} | 10 min to the nearest metro (sample) | Easy access to the main ring road`,
    nearbyIT: "Sample Tech Park, Demo IT Campus", nearbySchools: "Sample Public School, Demo International School",
    nearbyHospitals: "Sample Hospital", nearbyMalls: "Demo Mall, Sample Plaza",
    highlights, pros, cons,
    pitch: `${emoji} ${name} – ${tagline}\n${from} onwards | ${configs.join(" / ")} | ${area}\n\n${highlights.slice(0, 3).map(h => `✅ ${h}`).join("\n")}\n📅 Possession: ${possession}`,
  };
}

export const DEFAULT_PROJECTS = [
  project("Lakeside Commons", "Demo Builder A", "East Bangalore", "Lake Road", "Apartment", "New Launch", "Jun 2030", 2, [["1 BHK","640–900",85,125],["2 BHK","1150–1450",150,195],["3 BHK","1500–1950",200,270],["4 BHK","2200–2500",300,400]], 1800, "12 Towers, G+18 Floors", "22 Acres", "🏙️", "Township Living by the Lake", ["Part of a large township","Mostly open space","Walking track around the lake"], ["Many amenities","Wide choice of sizes","Good rental demand"], ["Long wait for possession","Busy road at peak hours"]),
  project("Runway Residences", "Demo Builder B", "North Bangalore", "Airport Avenue", "Apartment", "New Launch", "Dec 2030", 4, [["3 BHK","1500–1900",275,350],["3.5 BHK","2200",375,430],["4 BHK","2500",445,520]], 800, "9 Towers, G+15 Floors", "10 Acres", "✈️", "Low-Density Luxury Near the Airport", ["Only 4 homes per floor","Quick airport access","70% open space"], ["Low density","Suits NRI buyers"], ["High entry price","Area still developing"]),
  project("Skyline Terraces", "Demo Builder B", "North Bangalore", "Hilltop Road", "Apartment", "Luxury", "Sep 2030", 3, [["3 BHK","2050–2100",380,410],["3 BHK+Study","2450–2500",440,485],["4 BHK","2950–3000",515,560]], 600, "4 Towers, G+23 Floors", "10 Acres", "🌿", "An Exclusive City Address", ["High-rise views","Lake-facing homes available","Only 600 homes"], ["Premium location","Very low density"], ["Highest price in the list","Long wait for possession"]),
  project("The Atrium", "Demo Builder B", "East Bangalore", "Tech Park Road", "Apartment", "Luxury", "May 2031", 2, [["3 BHK","1900–2050",320,360],["3.5 BHK","2200",375,405],["4 BHK","2300–2550",400,465]], 210, "3 Wings, G+18 Floors", "3.5 Acres", "🏛️", "A Private Luxury Residence", ["Only 210 homes","Rooftop cinema and spa","10 ft ceilings"], ["Very private","Next to an IT park"], ["Very high price","Small land parcel"]),
  project("Metro City Homes", "Demo Builder C", "North Bangalore", "Station Road", "Apartment", "New Launch", "Mar 2028", 1, [["1 BHK","600–750",48,70],["2 BHK","900–1200",74,115],["3 BHK","1300–1600",105,152]], 1200, "10 Towers, G+15 Floors", "25 Acres", "🏡", "Affordable Homes in the North", ["Affordable entry price","Large township","Close to the metro"], ["Good value","Good rental demand"], ["Not a luxury project","Area still developing"]),
  project("Solace Court", "Demo Builder C", "East Bangalore", "Garden Cross", "Apartment", "Ready Soon", "Mar 2027", 1, [["2 BHK","1100–1350",105,140],["3 BHK","1600–2000",148,190]], 400, "4 Towers, G+14 Floors", "5 Acres", "⚡", "Ready Very Soon", ["Early possession","Near an IT hub"], ["Short wait","Strong rental demand"], ["Smaller land parcel","Fewer amenities"]),
  project("Primrose Park", "Demo Builder C", "East Bangalore", "Orchard Road", "Apartment", "New Launch", "Sep 2027", 3, [["2 BHK","900–1200",80,114],["3 BHK","1300–1600",115,152]], 500, "5 Towers, G+15 Floors", "6 Acres", "🌱", "Smart Value in the East", ["Affordable entry price","Access to three IT areas"], ["Affordable","Good rental demand"], ["Smaller project","Area still developing"]),
  project("Wonder Villas", "Demo Builder D", "South Bangalore", "Meadow Road", "Villa", "Luxury", "Jun 2027", 2, [["3 BHK Villa","2000–2500",172,235],["4 BHK Villa","2800–3500",245,305]], 200, "Independent Villas (G+1)", "25 Acres", "🏡", "Villa Living With a Garden", ["Private garden per villa","Gated community","Only 200 villas"], ["Independent home","More land per home"], ["Longer drive to offices","Few shops nearby"]),
  project("Parkshire Homes", "Demo Builder A", "East Bangalore", "Old Market Road", "Apartment", "New Launch", "Jun 2028", 2, [["1 BHK","550–700",52,66],["2 BHK","850–1100",71,100],["3 BHK","1100–1300",93,124]], 800, "8 Towers, G+12 Floors", "12 Acres", "💰", "A Known Brand at a Low Price", ["Lowest price from this builder","Good for first-time buyers"], ["Affordable","Good rental potential"], ["Edge of the city","Longer commute"]),
  project("Twilight Gardens", "Demo Builder C", "East Bangalore", "Palm Avenue", "Apartment", "New Launch", "Dec 2028", 4, [["2 BHK","1200–1400",124,157],["3 BHK","1600–2000",158,205],["4 BHK","2200–2500",210,240]], 600, "6 Towers, G+16 Floors", "8 Acres", "🍃", "Premium Living in the East", ["Rooftop amenity deck","Walk to the metro","Three home sizes"], ["Central location","Good rental demand"], ["Two-year wait","Higher price than nearby projects"]),
  project("South Park Homes", "Demo Builder E", "South Bangalore", "Temple Road", "Apartment", "Ready Soon", "Feb 2027", 1, [["2 BHK","950–1200",71,100],["3 BHK","1300–1500",105,133]], 350, "4 Towers, G+12 Floors", "4.5 Acres", "🏠", "Move In Soon", ["Possession very soon","Settled neighbourhood"], ["Affordable","Hospital and schools nearby"], ["Smaller builder","Fewer amenities"]),
  project("Greenleaf Residency", "Demo Builder E", "South Bangalore", "Nursery Road", "Apartment", "New Launch", "Dec 2027", 4, [["2 BHK","880–1100",66,90],["3 BHK","1150–1300",88,114]], 280, "3 Towers, G+12 Floors", "4 Acres", "🌿", "Green Living in the South", ["Organic garden","Solar-powered common areas"], ["Low entry price","Eco-friendly design"], ["Smaller builder","Small project"]),
  project("Harmony Township", "Demo Builder A", "South Bangalore", "Ring Road South", "Apartment", "Ready to Move", "Ready to Move", 0, [["1 BHK","650–800",57,83],["2 BHK","1000–1300",88,136],["3 BHK","1400–1800",123,171],["4 BHK","2000–2500",175,210]], 2400, "18 Towers, G+18 Floors", "60 Acres", "🔑", "READY TO MOVE!", ["Immediate possession","All amenities running","1 to 4 BHK available"], ["No waiting","Large township"], ["Ready homes cost more","Busy at peak hours"]),
  project("Forest Trail Villas", "Demo Builder D", "East Bangalore", "Forest Road", "Villa", "New Launch", "Dec 2027", 4, [["3 BHK Villa","2200–2800",190,282],["4 BHK Villa","3000–3800",296,382]], 150, "Independent Villas (G+1)", "20 Acres", "🌲", "Villas Amidst Nature", ["Forest theme","Private garden per villa","Only 150 villas"], ["Low density","Villa lifestyle"], ["High entry price","Busy approach road"]),
  project("Enclave Hyderabad", "Demo Builder E", "Hyderabad", "IT Corridor Road", "Apartment", "New Launch", "Jun 2028", 2, [["2 BHK","900–1200",76,110],["3 BHK","1300–1600",112,152]], 500, "5 Towers, G+14 Floors", "6 Acres", "🏢", "Quality Living Near the IT Hub", ["Near the IT corridor","Metro access"], ["Affordable","Good job access"], ["Outside Bangalore","Area still developing"]),
];
