export interface ProblemStatement {
  id: string;
  title: string;
  category: 'Hardware' | 'Software';
  org: string;
  description: string;
}

export const problemStatements2024: ProblemStatement[] = [
  {
    id: "SIH1556",
    title: "Smart AI-integrated Yoga Mat with smartwatch sync and curated expert yoga content, built affordably",
    category: "Hardware",
    org: "Ministry of AYUSH",
    description: "Yoga has gained global recognition for its numerous health benefits, including physical fitness, mental well-being, and stress reduction. As part of India's ancient AYUSH heritage, this challenge asks for a Smart Yoga Mat that: (1) integrates with smartwatches to track heart rate, calories burned and workout duration in real time; (2) uses AI to analyze that data and deliver personalized routines, instructional videos, audio guidance and posture correction; (3) stays affordable enough for widespread adoption by AYUSH startups and everyday yoga enthusiasts. Expected output: a working prototype demonstrating all three — smartwatch sync, AI-driven personalization, and cost-effective manufacturing feasibility."
  },
  {
    id: "SIH1578",
    title: "Video call intercom based on analog/IP system with vibration sensor",
    category: "Hardware",
    org: "Ministry of Social Justice and Empowerment",
    description: "Deaf people rely on sign language, a visual language — so voice-based intercoms exclude them entirely. This problem asks for an internal video-call communication system (analog or IP-based) that lets people communicate desk-to-desk or floor-to-floor in offices, homes, shops, etc., paired with a vibration sensor to flag incoming calls or alerts for someone who can't hear a ring. The goal is to remove the physical/manpower burden of relaying messages (e.g. someone always having to walk to the boss's office) while making the system fully accessible to Deaf users, without needing extra manual power like a traditional telephone line."
  },
  {
    id: "SIH1579",
    title: "Writing pen and writing pad for children with Specific Learning Disability",
    category: "Hardware",
    org: "Ministry of Social Justice and Empowerment",
    description: "Children with Specific Learning Disabilities (SLD) struggle to write during exams and currently depend on human scribes — a system with real downsides: over-reliance that stunts independent writing skill, discomfort dictating answers, inconsistent scribe quality, and even misuse where the scribe is coached instead of the child. The ask is a cost-effective, easy-to-use hardware pen-and-pad tool that lets SLD children write independently, so exam accommodations stop being a crutch and instead build genuine capability — affordable enough for students across all economic backgrounds."
  },
  {
    id: "SIH1580",
    title: "Wearable sensor with AI for prevention of falls in elderly people",
    category: "Hardware",
    org: "Ministry of Social Justice and Empowerment",
    description: "Falls are the leading cause of injury-related death among older adults — one in three community-dwelling seniors falls each year, and a single fall roughly doubles the odds of a repeat fall, partly through a fear-driven spiral of reduced activity and weakening muscles. Supervised exercise programs (like Otago or Tai Ji Quan) cut fall risk by 35–55%, but they're geographically and logistically inaccessible for many. The ask: a wearable AI device with sensors that detect when a person's Line of Gravity shifts outside their Base of Support during daily activity (the most common precursor to a fall) and delivers tactile, visual or auditory feedback — effectively a digitally-delivered fall-prevention program that reaches people in-home, regardless of location or mobility barriers."
  },
  {
    id: "SIH1581",
    title: "Development of cost-effective myoelectric prosthesis",
    category: "Hardware",
    org: "Ministry of Social Justice and Empowerment",
    description: "Losing an upper limb makes daily activities far harder, and standard body-powered prostheses stop being viable at higher amputation levels — that's where myoelectric prostheses (controlled by the muscle's own electrical signal) become essential. But high-end myoelectric prostheses are expensive and largely inaccessible in India, while cheaper variants on the market have limited, imprecise grasping functionality. The challenge calls for a genuinely cross-disciplinary build — engineers designing the control circuitry and software, and prosthetists handling socket fabrication and fitting — to produce an affordable myoelectric hand with reliable, varied grasp patterns."
  },
  {
    id: "SIH1545",
    title: "Non-electrical device for tracking the sun's movement for solar panels",
    category: "Hardware",
    org: "Department of Science and Technology",
    description: "Solar panels are most efficient facing the sun directly, but the sun's position shifts throughout the day and across seasons, degrading fixed-panel output. Existing solar trackers solve this with electric motors — which add cost and maintenance burden. The ask is a non-electrical, non-motorized device that mechanically tracks the sun's movement and reorients the panel to maintain optimal exposure — reliable, low-maintenance, easy to install, and fully independent of external power sources."
  },
  {
    id: "SIH1546",
    title: "Innovative flushing system design for western toilets in public restrooms",
    category: "Hardware",
    org: "Department of Science and Technology",
    description: "Public toilets face heavy usage, high maintenance needs, and significant water wastage — a persistent hygiene challenge in urban India. The challenge calls for an innovative western-toilet flush design (mechanized, but explicitly non-electronic) where the flushing mechanism activates automatically after use and cleans the maximum usable surface area of the toilet — reducing manual cleaning dependency and water waste in high-traffic public restrooms."
  },
  {
    id: "SIH1549",
    title: "Non-electronic chemical strip for detecting high-temperature exposure in cold-chain transport",
    category: "Hardware",
    org: "Department of Science and Technology",
    description: "Cold-chain logistics for medicines, vaccines and FMCG goods depends on strict temperature control — a breach can compromise product safety and cause real financial or health harm. Electronic temperature loggers exist but are too costly to deploy across every shipment. The ask is a cheap, non-electronic chemical strip that visibly changes color when exposed to temperatures above a defined threshold — giving handlers and receivers an unmistakable, low-cost signal that a shipment's cold chain was broken in transit."
  },
  {
    id: "SIH1531",
    title: "Tech solution to boost the tourism industry",
    category: "Hardware",
    org: "AICTE, MIC-Student Innovation",
    description: "An open call for a solution or idea that can meaningfully boost the current state of India's tourism industry — spanning hotels, travel services, and adjacent sectors — left broad by design for student teams to identify and pitch their own angle, whether digital, experiential, or logistical."
  },
  {
    id: "SIH1533",
    title: "Drones and robots for emergencies and rescue",
    category: "Hardware",
    org: "AICTE, MIC-Student Innovation",
    description: "India needs purpose-built drones and robots capable of tackling pressing on-ground challenges — specifically called out are medical emergency response and search-and-rescue operations — where speed, terrain access, or human risk make traditional response methods inadequate."
  },
];

export const problemStatements2025: ProblemStatement[] = [
  {
    id: "SIH25001",
    title: "Smart Community Health Monitoring and Early Warning System for Water-Borne Diseases in Rural Northeast India",
    category: "Software",
    org: "Ministry of Development of North Eastern Region",
    description: "Water-borne diseases like diarrhea, cholera, typhoid and hepatitis A are common across rural and tribal belts of the Northeast, especially during monsoon, largely due to contaminated water sources and weak sanitation infrastructure. The ask is a Smart Health Surveillance and Early Warning System that: collects health data from local clinics, ASHA workers and community volunteers via mobile app or SMS; applies AI/ML to detect outbreak patterns from symptoms, water-quality reports and seasonal trends; integrates with water-testing kits or IoT sensors monitoring turbidity, pH and bacterial presence; pushes real-time alerts to district health officials; offers a multilingual interface for community reporting; and gives health departments a dashboard to visualize hotspots and allocate resources."
  },
  {
    id: "SIH25002",
    title: "Smart Tourist Safety Monitoring & Incident Response System using AI, Geo-Fencing, and Blockchain-based Digital ID",
    category: "Software",
    org: "Ministry of Development of North Eastern Region",
    description: "The system should issue a secure blockchain-based Digital Tourist ID at entry points (airports, hotels, check-posts) — including KYC (Aadhaar/passport), trip itinerary and emergency contacts, valid only for the visit duration. A companion tourist mobile app assigns a dynamic Safety Score based on travel patterns and area risk, triggers geo-fencing alerts on entering restricted zones, includes a panic button with live location sharing to police and emergency contacts, and offers opt-in real-time tracking. AI-based anomaly detection flags sudden location drop-offs, prolonged inactivity, or route deviation. A tourism-department/police dashboard visualizes tourist clusters and risk heat-maps in real time."
  },
  {
    id: "SIH25003",
    title: "Low-Cost smart transportation solution for Agri produce from remote farms to nearest motorable road in NER Region",
    category: "Hardware",
    org: "Ministry of Development of North Eastern Region",
    description: "The Northeast struggles to build and maintain rural roads connecting remote farms to motorable roads, due to difficult terrain, high rainfall, and limited access to conventional materials — while plastic waste management is a separate, growing regional problem. The ask combines both: prefabricated modular road panels reinforced with bamboo mesh or strips (abundant locally, high tensile strength) and infused with processed plastic waste (LDPE/HDPE) for water resistance and flexibility, plus built-in drainage, slope adaptation and anti-slip surfacing — producing durable, erosion-resistant rural roads from two otherwise under-used local resources."
  },
  {
    id: "SIH25004",
    title: "Image based breed recognition for cattle and buffaloes of India",
    category: "Software",
    org: "Ministry of Fisheries, Animal Husbandry & Dairying",
    description: "Under the Bharat Pashudhan App (BPA), Field Level Workers record breeding, health and nutrition data for dairy animals — but breed misidentification is a persistent, training-resistant problem given India's huge diversity of indigenous and crossbred cattle and buffalo breeds. Incorrect entries undermine data used for genetic improvement, nutrition planning, and disease control. The ask is an AI-driven image-recognition system that identifies an animal's breed from a photo, replacing manual and subjective FLW judgment with a standardized, accurate classification."
  },
  {
    id: "SIH25005",
    title: "Image based Animal Type Classification for cattle and buffaloes",
    category: "Software",
    org: "Ministry of Fisheries, Animal Husbandry & Dairying",
    description: "Animal Type Classification (ATC) — scoring an animal's body structure to predict longevity, productivity and reproductive efficiency — is currently done manually via visual inspection and physical measurement, which is subjective and error-prone even among trained staff. Under the Rashtriya Gokul Mission's Progeny Testing and Pedigree Selection programs, standardized data quality matters directly for breeding outcomes. The ask is an AI and image-processing system that automates ATC scoring from images, removing observer bias and standardizing the data used for breed conservation and milk-productivity improvement."
  },
  {
    id: "SIH25006",
    title: "Development of a Digital Farm Management Portal for Implementing Biosecurity Measures in Pig and Poultry Farms",
    category: "Software",
    org: "Ministry of Fisheries, Animal Husbandry & Dairying",
    description: "Disease outbreaks like Avian Influenza and African Swine Fever cause major economic damage and threaten food security, yet smallholder pig and poultry farmers rarely have practical access to biosecurity protocols, risk-assessment tools, or compliance guidance. The ask is a digital platform offering: customizable risk-assessment tools tuned to local epidemiological conditions; interactive training modules and best-practice guides for pig and poultry systems; compliance tracking aligned to regulatory frameworks working toward disease-free compartment recognition; and real-time outbreak and biosecurity-breach alerts and monitoring dashboards."
  },
  {
    id: "SIH25007",
    title: "Development of a Digital Farm Management Portal for Monitoring Maximum Residue Limits (MRL) and Antimicrobial Usage (AMU) in Livestock",
    category: "Software",
    org: "Ministry of Fisheries, Animal Husbandry & Dairying",
    description: "Overuse of antimicrobials in livestock leaves harmful residues in animal-derived food and fuels antimicrobial resistance (AMR) — a serious public-health threat. The ask is a centralized digital portal that: records the type, dosage, frequency and reason for antimicrobial use, whether treatment- or feed-based; integrates with vet prescriptions and treatment logs for compliance tracking; alerts on withdrawal periods and MRL compliance before animal products are sold or processed; and gives dashboards for AMU and MRL data visualization and analysis."
  },
  {
    id: "SIH25008",
    title: "Disaster Preparedness and Response Education System for Schools and Colleges",
    category: "Software",
    org: "Government of Punjab",
    description: "Indian schools and colleges are largely unprepared for earthquakes, floods and fires — emergency guidelines exist on paper but disaster education isn't structured into curricula, digital simulation and drill tools don't exist, and regional-specific awareness is low, leading to infrequent, poorly coordinated manual drills. Poor preparedness means panic and potentially fatal outcomes when disaster strikes. The ask is a digital platform or app that builds structured, curriculum-integrated disaster education with simulated scenarios and virtual drills, tailored to regional risk, to genuinely build life-saving instinct in students and staff — not just paper knowledge."
  },
  {
    id: "SIH25009",
    title: "Gamified Environmental Education Platform for Schools and Colleges",
    category: "Software",
    org: "Government of Punjab",
    description: "Environmental education in Indian schools stays largely textbook-based, disconnected from real-world application, local ecological issues, or students' own responsibility — leaving little behind in terms of actual behavior change. Without engaging tools, we risk a generation that understands climate change conceptually but doesn't act on it. The ask is a gamified mobile/web platform that teaches environmental concepts through interactive, practical engagement — aligned with SDG goals and NEP 2020's push toward experiential learning — aiming for real behavioral change that ripples out to families and communities."
  },
  {
    id: "SIH25010",
    title: "Smart Crop Advisory System for Small and Marginal Farmers",
    category: "Software",
    org: "Government of Punjab",
    description: "Most small and marginal Indian farmers rely on traditional knowledge, local shopkeepers, or guesswork for crop selection, pest control and fertilizer use — with no personalized, real-time advisory accounting for their specific soil, weather, and crop history. This leads to poor yield, wasted input costs, and chemical overuse; language barriers and low digital literacy compound the gap. The ask is a multilingual, AI-based mobile app or chatbot delivering real-time, location-specific crop advisory — including soil-health recommendations, fertilizer guidance, and weather-based predictive alerts — in the farmer's own language."
  },
];

// Configure your Google Form URL here:
export const GOOGLE_FORM_BASE_URL = "https://forms.gle/g37bqhU9UHZQpHqe8";

/**
 * Builds the Google Form URL with optional pre-fill query parameter.
 * Customize the entry ID (e.g. entry.123456789) to match your Google Form prefill field.
 */
export const buildFormUrl = (psId: string, entryId: string = "entry.123456789"): string => {
  // If using shortened forms.gle link, open it directly or attach prefill if expanded
  if (GOOGLE_FORM_BASE_URL.includes("forms.gle")) {
    return GOOGLE_FORM_BASE_URL;
  }
  return `${GOOGLE_FORM_BASE_URL}?usp=pp_url&${entryId}=${encodeURIComponent(psId)}`;
};
