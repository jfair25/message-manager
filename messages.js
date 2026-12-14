// Hardcoded Core Categories Layout Fallback
const defaultCategories = [
  { id: "cat-onr", label: "ONR" },
  { id: "cat-mc", label: "Mission Control Alerts" },
  { id: "cat-gc", label: "Ground Control" },
  { id: "cat-misc", label: "Miscellaneous" }
];

export let categories = (() => {
  const savedCats = localStorage.getItem('customCategories');
  return savedCats ? JSON.parse(savedCats) : defaultCategories;
})();

// Hardcoded Default Locations Array Fallback
const defaultLocations = [
  { label: "Atlanta", className: "ATL", content: "🍑<b>ATL AVOS</b>- " },
  { label: "Austin", className: "AUS", content: "👢<b>AUS AVOS</b>- " },
  { label: "Castle", className: "CAS", content: "🏯<b>CAS AVOS</b>- " },
  { label: "Chicago", className: "CHI", content: "🌬️<b>CHI AVOS</b>- " },
  { label: "Dallas", className: "DAL", content: "✭<b>DAL AVOS</b>- " },
  { label: "Detroit", className: "DET", content: "🦁<b>DET AVOS</b>- " },
  { label: "Houston", className: "HOU", content: "🚀<b>HOU AVOS</b>- " },
  { label: "Los Angeles", className: "LAX", content: "🎥<b>LAX AVOS</b>- " },
  { label: "Las Vegas", className: "LAS", content: "🎰<b>LAS AVOS</b>- " },
  { label: "London", className: "LDN", content: "💂<b>LDN AVOS</b>- " },
  { label: "Minneapolis", className: "MSP", content: "🥶<b>MSP AVOS</b>- " },
  { label: "Mountain View", className: "MTV", content: "🗻<b>MTV AVOS</b>- " },
  { label: "Nashville", className: "NASH", content: "🎶<b>NASH AVOS</b>- " },
  { label: "New Orleans", className: "NOLA", content: "⚜️<b>NOLA AVOS</b>- " },
  { label: "Phoenix", className: "PHX", content: "🌞<b>PHX AVOS</b>- " },
  { label: "Portland", className: "PDX", content: "🌹<b>PDX AVOS</b>- " },
  { label: "Sacramento", className: "SAC", content: "👑<b>SAC AVOS</b>- " },
  { label: "San Antonio", className: "SAT", content: "🐂<b>SAT AVOS</b>- " },
  { label: "San Diego", className: "SAN", content: "🌊<b>SAN AVOS</b>- " },
  { label: "San Francisco", className: "SFO", content: "🌉<b>SFO AVOS</b>- " },
  { label: "Seattle", className: "SEA", content: "🌧️<b>SEA AVOS</b>- " },
  { label: "St. Louis", className: "STL", content: "🙃<b>STL AVOS</b>- " }
];

export let locations = (() => {
  const savedLocs = localStorage.getItem('customLocations');
  return savedLocs ? JSON.parse(savedLocs) : defaultLocations;
})();

// Hardcoded Default Messages with Categorized Mappings 
export const messages = [
  { "label": "Ground Checks In Field", "className": "GroundField", "misc": "1", "geo_on": "0", "content": "🚨<b>CCOS Request</b>- Car#{car} headed to depot. Please keep an eye out. Review, action and resolve NRRs/Vehicle Needs. Do not relaunch vehicle without resolving NRRs/Vehicle Needs.", "hkMod": "", "hkKey": "", "category": "cat-gc" },
  { "label": "Ground Checks In Depot", "className": "GroundDepot", "misc": "1", "geo_on": "0", "content": "🚨<b>CCOS Request</b>- Car#{car} review, action and resolve NRRs/Vehicle Needs. Do not relaunch vehicle without resolving NRRs/Vehicle Needs.", "hkMod": "none", "hkKey": "", "category": "cat-gc" },
  { "label": "Route to Tech", "className": "Custom", "misc": "1", "geo_on": "1", "content": "{geo}🚨 Tech Requested Vehicle routed <br>Car#{car} <br>ETA - [#] miles - Notes", "category": "cat-gc", "hkMod": "none", "hkKey": "" },
  { "label": "Unable to Route to Tech", "className": "RouteTech", "misc": "1", "geo_on": "0", "content": "🚨<b>CCOS Request</b>- The following vehicles car#{car} require Transport or Tow per tech request; please review and action as soon as possible (See in thread for more info):", "category": "cat-gc", "hkMod": "none", "hkKey": "" },
  { "label": "Parked in Production", "className": "Parked", "misc": "3", "geo_on": "1", "content": "{geo}<b>Parked in Production</b>- car#{car}, {ldap}, {date}. Please reach out to driver to update mission.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Parked in Production Ping", "className": "ParkedPing", "misc": "0", "geo_on": "0", "content": "Hello, I'm [Your Name] from the Command Center got an alert for Parked in Production longer than 15 minutes. Reaching out to see if everything is okay.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Modem Down", "className": "Modem", "misc": "1", "geo_on": "1", "content": "{geo}<b>Modem_Down</b> for car#{car}. Please have fds perform a deep pc, once the vehicle returns to the depot. Vehicle appears to be in route to depot", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Very Long Break", "className": "LongBreak", "misc": "3", "geo_on": "1", "content": "{geo}<b>Very Long Break</b> car#{car}, {ldap}, {date}. Please reach out to driver to update mission.", "hkMod": "none", "hkKey": "" },
  { "label": "Hand Placement", "className": "HandPlacement", "misc": "3", "geo_on": "1", "content": "{geo}<b>Hand Placement Violation</b>- car#{car}, {ldap}, {date}. Driver has been flagged for a TP Hand Placement Violation. Please review the following footage and follow up as necessary. \nDMM Link", "category": "cat-mc", "hkMod": "none", "hkKey": "" },
  { "label": "Charge Too High", "className": "High", "misc": "2", "geo_on": "1", "content": "{geo}<b>Charge Too High</b> for car#{car}. Charge: {charge}%. Please unplug ASAP.", "hkMod": "none", "hkKey": "" },
  { "label": "Charge Too Low", "className": "Low", "misc": "2", "geo_on": "1", "content": "{geo}🚨<b>Extremely Low Energy</b> for car#{car} 🚨{charge}%", "hkMod": "none", "hkKey": "" },
  { "label": "Mobile Device Policy Violation", "className": "DeviceViolation", "misc": "3", "geo_on": "1", "content": "{geo}<b>Mobile Device Policy Violation</b>- car#{car}, {ldap}, {date}. Driver has been flagged for a TP Mobile Device Policy Violation. Please review the following footage and follow up as necessary.", "category": "cat-mc", "hkMod": "none", "hkKey": "" },
  { "label": "Double ONR", "className": "ONR ONR", "misc": "0", "geo_on": "0", "content": "ONR ONR - Two IMPAIRED Alert Meter test scores within the last 60 minutes and should be removed from driving missions (Double ONR). Please ensure the driver waits 1 hour before retaking the Alert Meter test. They are not cleared to operate a vehicle (including any driving for FDS/SC) until they retake and get an OK or Guarded.", "hkMod": "", "hkKey": "", "category": "cat-onr" },
  { "label": "Double ONR Driver Ping", "className": "Custom", "misc": "0", "geo_on": "0", "content": "Hi, you have received two impaired results for your Alert Meter. Please retake your Alert Meter 1 hr after your second impaired test.\n \nYou are not cleared to operate a vehicle (including any driving for FDS/SC) until you receive an OK or guarded result on your Alert Meter 1 hour after your last impaired score.", "category": "cat-onr", "hkMod": "none", "hkKey": "" },
  { "label": "Still at Shift Start Location", "className": "ShiftStart", "misc": "3", "geo_on": "1", "content": "{geo}<b>Vehicle Still at Shift Start Location</b> for car#{car}, {ldap}, {date}. Can we please follow up with the driver at the moment they dont appear to be logging a mission.", "category": "cat-mc", "hkMod": "none", "hkKey": "" },
  { "label": "Fatigue Removal", "className": "Fatigue", "misc": "3", "geo_on": "1", "content": "{geo}<b>Fatigue Removal Determined</b>- car#{car}, {ldap}, {date}. CAFE has recommended a Fatigue Removal is necessary. Please review the following footage and coordinate a rescue. <br>DMM Link", "category": "cat-mc", "hkMod": "none", "hkKey": "" },
  { "label": "Single ONR", "className": "Custom", "misc": "0", "geo_on": "0", "content": "Single ONR. Please have EE retest ASAP.", "category": "cat-onr", "hkMod": "none", "hkKey": "" },
  { "label": "Single ONR Driver Ping", "className": "Custom", "misc": "0", "geo_on": "0", "content": "Hello. Please retake your Alert Meter ASAP.", "category": "cat-onr", "hkMod": "none", "hkKey": "" },
  { "label": "Dual Driver Double ONR", "className": "Custom", "misc": "0", "geo_on": "0", "content": "ONR ONR - Two IMPAIRED Alert Meter test scores within the last 60 minutes and should be removed from driving missions (Double ONR). Please ensure the driver waits 15 minutes before retaking the Alert Meter test. They are not cleared to operate a vehicle (including any driving for FDS/SC) until they retake and get an OK or Guarded.", "category": "cat-onr", "hkMod": "none", "hkKey": "" },
  { "label": "Dual Driver Double ONR Driver Ping", "className": "Custom", "misc": "0", "geo_on": "0", "content": "Hi, you have received two impaired results for your Alert Meter. Please retake your Alert Meter 15 min after your second impaired test.\n \nYou are not cleared to operate a vehicle (including any driving for FDS/SC) until you receive an OK or guarded result on your Alert Meter 15 minutes after your last impaired score.", "category": "cat-onr", "hkMod": "none", "hkKey": "" },
  { "label": "Outside Normal Range", "className": "OutsideRange", "misc": "0", "geo_on": "1", "content": "{geo}<b>Outside Normal Range (ONR)</b>-", "hkMod": "", "hkKey": "", "category": "cat-onr" },
  { "label": "Fatigue Break", "className": "FatigueBreak", "misc": "3", "geo_on": "1", "content": "{geo} Fatigue Break Determined - car#{car}, {ldap}, {date} CAFE has recommended a Fatigue Break is necessary. Please review the following footage and follow up as necessary. <br>DMM Link", "category": "cat-mc", "hkMod": "", "hkKey": "" },
  { "label": "High PFS", "className": "PFS", "misc": "0", "geo_on": "1", "content": "{geo} High PFS-", "hkMod": "", "hkKey": "", "category": "cat-misc" },
  { "label": "High PFS Ping", "className": "PFSPing", "misc": "0", "geo_on": "0", "content": "We received notification that you submitted a level [#] fatigue for your survey. How are you feeling? are you having fatigue issues? \n \nPlease take a 15 minute fatigue break. After your fatigue break resubmit another PFS through your Waymo Opps App and <b>let me know</b> what number you submitted. \n \nA response containing the number you resubmitted with is mandatory based on the Fatigue Policy", "hkMod": "", "hkKey": "", "category": "cat-misc" },
  { "label": "Geo Blank", "className": "Geo", "misc": "0", "geo_on": "1", "content": "{geo}", "hkMod": "", "hkKey": "", "category": "cat-misc" },
  { "label": "Very Long Break Ping", "className": "BreakPing", "misc": "0", "geo_on": "0", "content": "Hello, I'm [Your Name] from the Command Center. We received an alert that you have logged in Meal Break on your Ops App for over 70 minutes. Is everything okay?", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Still at Shift Start Location Ping", "className": "ShiftStartPing", "misc": "0", "geo_on": "0", "content": "Hello, I'm [Your Name] from the Command Center got an alert that your vehicle is still at your shift start location for 30 minutes. Reaching out to see if everything is okay.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Cleaning Pump Pressure", "className": "CleaningPump", "misc": "1", "geo_on": "1", "content": "{geo}<b>Cleaning Pump Pressure -</b> car#{car} has detected a cleaning pump pressure failure, which may be a leak in the cleaning system. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Window Heater Failure", "className": "WindowHeater", "misc": "1", "geo_on": "1", "content": "{geo}<b>Window Heater Failure -</b> car#{car} has detected a camera window heater failure, which may be due to a damaged or cracked camera window. Car has been routed to base for tech. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Ybr Fouling Validation", "className": "YbrFouling", "misc": "1", "geo_on": "1", "content": "{geo}<b>YBR Fouling Validation -</b> car#{car} has been routed to base for a sensor protector inspection. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Ybr Grime Buildup", "className": "YbrGrime", "misc": "1", "geo_on": "1", "content": "{geo}<b>YBR Grime Buildup -</b> car#{car} Ybr has been fouled and needs a Sensor Cleaning. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
    { "label": "Ybr Laser Safety Interlock", "className": "YbrLaserInterlock", "misc": "1", "geo_on": "1", "content": "{geo}YBR Laser Safety Interlock car#{car} has a YBr laser safety interlock fall back please pull bfl and upload as HP.", "hkMod": "", "hkKey": "", "category": "cat-mc" }
];

export function retreiveGlobalMsg() {
  const date = new Date().toLocaleDateString();
  const misc = localStorage.getItem("globalMisc") || "0";
  const usesLdap = misc === "3" || misc === "4";
  const ldap = (usesLdap && localStorage.getItem("globalLdap")) ? localStorage.getItem("globalLdap") : "no driver";
  const car = localStorage.getItem("globalCar") || "N/A";
  const charge = localStorage.getItem("globalCharge") || "0";
  const label = localStorage.getItem("globalLabel");
  const geo = localStorage.getItem("globalGeo") || "";

  const savedData = localStorage.getItem('customMessages');
  const activeMessages = savedData ? JSON.parse(savedData) : messages;
  const matchedMessage = activeMessages.find(m => m.label === label);

  let isolatedMsg = "";
  if (matchedMessage && matchedMessage.content) {
    isolatedMsg = matchedMessage.content
      .replace(/{geo}/g, geo)
      .replace(/{car}/g, car)
      .replace(/{ldap}/g, ldap)
      .replace(/{charge}/g, charge)
      .replace(/{date}/g, date);
  }
  localStorage.setItem("globalMsg", `${isolatedMsg}`);
}

export const depots = [
  {
    name: "Toland Depot",
    coords: [
      "37.745067, -122.395189",
      "37.746008, -122.396938",
      "37.745228, -122.397589",
      "37.744293, -122.395919"
    ]
  },
  {
    name: "Seaport Depot",
    coords: [
      "37.515635, -122.202560",
      "37.513979, -122.197690",
      "37.509795, -122.201198",
      "37.511646, -122.206430"
    ]
  },
  {
    name: "Brannan Depot",
    coords: [
      "37.779685, -122.398030",
      "37.778405, -122.396485",
      "37.776590, -122.398791",
      "37.777752, -122.400422"
    ]
  },
  {
    name: "Rails Depot",
    coords: [
      "37.410371, -122.106652",
      "37.409664, -122.105365",
      "37.408837, -122.106062",
      "37.409536, -122.107028"
    ]
  },
  {
    name: "Granville Depot",
    coords: [
      "34.035897, -118.452143",
      "34.034503, -118.451011",
      "34.033969, -118.451914",
      "34.035338, -118.453098"
    ]
  },
  {
    name: "Brodway Depot",
    coords: [
      "34.022367, -118.484501",
      "34.021875, -118.484065",
      "34.021148, -118.485125",
      "34.021501, -118.485591"
    ]
  },
  {
    name: "Tanager Depot",
    coords: [
      "33.990818, -118.128962",
      "33.990044, -118.127278",
      "33.988514, -118.128040",
      "33.989306, -118.129906"
    ]
  },
  {
    name: "McKinnon Depot",
    coords: [
      "37.742477, -122.397284",
      "37.741476, -122.395535",
      "37.740102, -122.396801",
      "37.741128, -122.398539"
    ]
  },
  {
    name: "Harbor Way Depot",
    coords: [
      "37.650388, -122.400101",
      "37.650439, -122.399018",
      "37.649342, -122.398941",
      "37.649263, -122.400104"
    ]
  },
  {
    name: "Bay Depot",
    coords: [
      "37.806519, -122.413744",
      "37.806706, -122.412231",
      "37.805926, -122.412028",
      "37.805748, -122.413562"
    ]
  },
  {
    name: "Santa Fe Depot",
    coords: [
      "34.039219, -118.231636",
      "34.039288, -118.230690",
      "34.038828, -118.230658",
      "34.038755, -118.231526"
    ]
  },
  {
    name: "Corinth Depot",
    coords: [
      "34.037379, -118.440642",
      "34.036702, -118.440145",
      "34.036196, -118.440917",
      "34.036871, -118.441518"
    ]
  },
  {
    name: "700 1st Ave. Depot",
    coords: [
      "37.416672, -122.026413",
      "37.416131, -122.024974",
      "37.415372, -122.025200",
      "37.415755, -122.027148"
    ]
  },
  {
    name: "14th st. Depot",
    coords: [
      "37.769186, -122.417729",
      "37.769340, -122.415757",
      "37.768612, -122.415764",
      "37.768474, -122.417702"
    ]
  },
  {
    name: "Beverly Depot",
    coords: [
      "34.076014, -118.361274",
      "34.076014, -118.359928",
      "34.075113, -118.360127",
      "34.075081, -118.361323"
    ]
  },
  {
    name: "Century Depot",
    coords: [
      "33.945329, -118.359070",
      "33.945329, -118.357030",
      "33.944596, -118.357022",
      "33.944570, -118.359132"
    ]
  },
  {
    name: "Normandie Depot",
    coords: [
      "34.019024, -118.300100",
      "34.019032, -118.299123",
      "34.018428, -118.299134",
      "34.018417, -118.300077"
    ]
  },
  {
    name: "Zeem Depot",
    coords: [
      "33.956249, -118.375294",
      "33.956276, -118.374307",
      "33.955368, -118.374307",
      "33.955386, -118.375283"
    ]
  },
  {
    name: "Spruce Goose Depot",
    coords: [
      "33.977826, -118.411892",
      "33.978270, -118.410636",
      "33.977443, -118.410154",
      "33.976980, -118.411334"
    ]
  },
  {
    name: "Pacific Depot",
    coords: [
      "37.798382, -122.402134",
      "37.798526, -122.401169",
      "37.797704, -122.400986",
      "37.797594, -122.401984"
    ]
  },
  {
    name: "Mission Depot",
    coords: [
      "37.780020, -122.412050",
      "37.779223, -122.411052",
      "37.778053, -122.412500",
      "37.778874, -122.413467"
    ]
  },
  {
    name: "Aviation Depot",
    coords: [
      "33.957536, -118.378787",
      "33.957482, -118.377124",
      "33.955596, -118.377060",
      "33.955453, -118.378841"
    ]
  },
  {
    name: "Main st. Depot",
    coords: [
      "34.039156, -118.258913",
      "34.038613, -118.257754",
      "34.038035, -118.258215",
      "34.038569, -118.259299"
    ]
  },
  {
    name: "7th st. Depot",
    coords: [
      "34.051639, -118.266316",
      "34.051109, -118.265029",
      "34.050565, -118.265429",
      "34.051043, -118.266698"
    ]
  },
  {
    name: "Venice Depot",
    coords: [
      "34.028279, -118.394666",
      "34.028307, -118.392899",
      "34.028105, -118.390867",
      "34.026650, -118.393374"
    ]
  }
];


 know</b> what number you submitted. \n \nA response containing the number you resubmitted with is mandatory based on the Fatigue Policy", "hkMod": "", "hkKey": "", "category": "cat-misc" },
  { "label": "Geo Blank", "className": "Geo", "misc": "0", "geo_on": "1", "content": "{geo}", "hkMod": "", "hkKey": "", "category": "cat-misc" },
  { "label": "Very Long Break Ping", "className": "BreakPing", "misc": "0", "geo_on": "0", "content": "Hello, I'm [Your Name] from the Command Center. We received an alert that you have logged in Meal Break on your Ops App for over 70 minutes. Is everything okay?", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Still at Shift Start Location Ping", "className": "ShiftStartPing", "misc": "0", "geo_on": "0", "content": "Hello, I'm [Your Name] from the Command Center got an alert that your vehicle is still at your shift start location for 30 minutes. Reaching out to see if everything is okay.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Cleaning Pump Pressure", "className": "CleaningPump", "misc": "1", "geo_on": "1", "content": "{geo}<b>Cleaning Pump Pressure -</b> car#{car} has detected a cleaning pump pressure failure, which may be a leak in the cleaning system. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Window Heater Failure", "className": "WindowHeater", "misc": "1", "geo_on": "1", "content": "{geo}<b>Window Heater Failure -</b> car#{car} has detected a camera window heater failure, which may be due to a damaged or cracked camera window. Car has been routed to base for tech. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Ybr Fouling Validation", "className": "YbrFouling", "misc": "1", "geo_on": "1", "content": "{geo}<b>YBR Fouling Validation -</b> car#{car} has been routed to base for a sensor protector inspection. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Ybr Grime Buildup", "className": "YbrGrime", "misc": "1", "geo_on": "1", "content": "{geo}<b>YBR Grime Buildup -</b> car#{car} Ybr has been fouled and needs a Sensor Cleaning. Please action when it arrives at depot.", "hkMod": "", "hkKey": "", "category": "cat-mc" },
  { "label": "Ybr Laser Safety Interlock", "className": "YbrLaserInterlock", "misc": "1", "geo_on": "1", "content": "{geo}<b>YBR Laser Safety Interlock</b> car#{car} has a YBr laser safety interlock fall back please pull bfl and upload as HP.", "hkMod": "", "hkKey": "", "category": "cat-mc" }
];

export function retreiveGlobalMsg() {
  const date = new Date().toLocaleDateString();
  const ldap = localStorage.getItem("globalLdap") || "no driver";
  const car = localStorage.getItem("globalCar") || "N/A";
  const charge = localStorage.getItem("globalCharge") || "0";
  const label = localStorage.getItem("globalLabel");
  const geo = localStorage.getItem("globalGeo") || "";

  const savedData = localStorage.getItem('customMessages');
  const activeMessages = savedData ? JSON.parse(savedData) : messages;
  const matchedMessage = activeMessages.find(m => m.label === label);

  let isolatedMsg = "";
  if (matchedMessage && matchedMessage.content) {
    isolatedMsg = matchedMessage.content
      .replace(/{geo}/g, geo)
      .replace(/{car}/g, car)
      .replace(/{ldap}/g, ldap)
      .replace(/{charge}/g, charge)
      .replace(/{date}/g, date);
  }
  localStorage.setItem("globalMsg", `${isolatedMsg}`);
}
