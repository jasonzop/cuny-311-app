// src/data.ts

import type { Campus, MainCategoryId } from "./types";

/* ================================
   Campuses
================================ */

export const CAMPUSES: Campus[] = [
  "Baruch College",
  "Borough of Manhattan Community College (BMCC)",
  "Bronx Community College",
  "Brooklyn College",
  "City College of New York (CCNY)",
  "College of Staten Island (CSI)",
  "CUNY Graduate Center",
  "CUNY School of Law",
  "CUNY School of Labor and Urban Studies",
  "CUNY School of Professional Studies (SPS)",
  "Guttman Community College",
  "Hostos Community College",
  "Hunter College",
  "John Jay College of Criminal Justice",
  "Kingsborough Community College",
  "LaGuardia Community College",
  "Lehman College",
  "Medgar Evers College",
  "New York City College of Technology (City Tech)",
  "Queens College",
  "Queensborough Community College",
  "York College",
  "Macaulay Honors College",
  "Craig Newmark Graduate School of Journalism",
  "CUNY Graduate School of Public Health & Health Policy",
  "CUNY Graduate School of Nursing",
];

/* ================================
   Main Categories
================================ */

export const MAIN_CATEGORIES: {
  id: MainCategoryId;
  title: string;
  description: string;
  color: string;
  compact?: boolean;
}[] = [
  {
    id: "campusFacilities",
    title: "Campus & Facilities",
    description:
      "Leaks, heating/cooling, broken fixtures, pests, construction, grounds, restrooms.",
    color: "bg-yellow-500",
  },
  {
    id: "techAccess",
    title: "Technology & Access",
    description:
      "WiFi, portals, computer labs, classroom tech, accounts, ID card access.",
    color: "bg-blue-700",
  },
  {
    id: "safetyConduct",
    title: "Safety & Conduct",
    description:
      "Security, harassment, discrimination, noise, Title IX, threats or concerning behavior.",
    color: "bg-rose-700",
  },
  {
    id: "campusLife",
    title: "Campus Life & Services",
    description:
      "Housing, dining, student services, transportation, events, campus experience issues.",
    color: "bg-emerald-700",
  },
  {
    id: "suggestions",
    title: "Suggestions & Concerns",
    description: "Share ideas or non-urgent concerns to improve your campus.",
    color: "bg-purple-700",
    compact: true,
  },
];

/* ================================
   Subcategories
================================ */

export const SUBCATEGORIES: Record<MainCategoryId, string[]> = {
  campusFacilities: [
    "Facilities / Maintenance",
    "Custodial / Cleaning",
    "Plumbing",
    "Heating / Cooling",
    "Restrooms",
    "Pest / Rodent Issue",
    "Construction / Renovation",
    "Grounds / Outdoors",
    "Other Facilities Issue",
  ],
  techAccess: [
    "WiFi / Network",
    "Computer Labs",
    "Classroom Technology",
    "Login / Portal Issue",
    "ID / Card Access",
    "Other Technology Issue",
  ],
  safetyConduct: [
    "Security / Public Safety",
    "Noise Complaint",
    "Bullying / Harassment (Non-Sexual)",
    "Discrimination / Bias Incident",
    "Sexual Misconduct / Harassment (Title IX)",
    "Stalking / Threatening Behavior",
    "Other Safety / Conduct Concern",
  ],
  campusLife: [
    "Housing / Dorms",
    "Dining Services",
    "Transportation / Parking",
    "Student Services / Advising",
    "Events / Campus Culture",
    "Mental Health & Wellness Support",
    "Other Campus Life Issue",
  ],
  suggestions: [
    "Campus Improvement Idea",
    "Academic / Classroom Experience",
    "Accessibility Improvement",
    "Dining / Food Options",
    "Sustainability / Green Campus",
    "Mental Health & Wellness Resources",
    "Digital Experience / Portals / Apps",
    "Other Suggestion / Concern",
  ],
};
