import express from 'express';

const router = express.Router();

// A curated list of major cities worldwide for autocomplete
const CITIES = [
  // India
  'Mumbai, India', 'Delhi, India', 'Bangalore, India', 'Hyderabad, India',
  'Chennai, India', 'Kolkata, India', 'Pune, India', 'Ahmedabad, India',
  'Jaipur, India', 'Lucknow, India', 'Chandigarh, India', 'Kochi, India',
  'Indore, India', 'Nagpur, India', 'Coimbatore, India', 'Thiruvananthapuram, India',
  'Gurgaon, India', 'Noida, India', 'Mysore, India', 'Visakhapatnam, India',
  'Bhopal, India', 'Surat, India', 'Vadodara, India', 'Mangalore, India',
  // USA
  'San Francisco, CA, USA', 'New York, NY, USA', 'Los Angeles, CA, USA',
  'Seattle, WA, USA', 'Austin, TX, USA', 'Chicago, IL, USA',
  'Boston, MA, USA', 'Denver, CO, USA', 'Miami, FL, USA',
  'San Diego, CA, USA', 'Portland, OR, USA', 'Atlanta, GA, USA',
  'Dallas, TX, USA', 'Houston, TX, USA', 'Phoenix, AZ, USA',
  'San Jose, CA, USA', 'Raleigh, NC, USA', 'Nashville, TN, USA',
  'Minneapolis, MN, USA', 'Detroit, MI, USA', 'Washington, DC, USA',
  'Philadelphia, PA, USA', 'Salt Lake City, UT, USA', 'Charlotte, NC, USA',
  // Canada
  'Toronto, Canada', 'Vancouver, Canada', 'Montreal, Canada',
  'Ottawa, Canada', 'Calgary, Canada', 'Edmonton, Canada',
  // UK
  'London, UK', 'Manchester, UK', 'Birmingham, UK', 'Edinburgh, UK',
  'Bristol, UK', 'Cambridge, UK', 'Oxford, UK', 'Leeds, UK', 'Glasgow, UK',
  // Europe
  'Berlin, Germany', 'Munich, Germany', 'Hamburg, Germany', 'Frankfurt, Germany',
  'Paris, France', 'Lyon, France', 'Amsterdam, Netherlands', 'Rotterdam, Netherlands',
  'Dublin, Ireland', 'Stockholm, Sweden', 'Copenhagen, Denmark',
  'Oslo, Norway', 'Helsinki, Finland', 'Zurich, Switzerland',
  'Geneva, Switzerland', 'Vienna, Austria', 'Prague, Czech Republic',
  'Warsaw, Poland', 'Lisbon, Portugal', 'Madrid, Spain', 'Barcelona, Spain',
  'Milan, Italy', 'Rome, Italy', 'Brussels, Belgium',
  // Asia-Pacific
  'Singapore, Singapore', 'Tokyo, Japan', 'Osaka, Japan',
  'Seoul, South Korea', 'Hong Kong, China', 'Shanghai, China',
  'Beijing, China', 'Shenzhen, China', 'Sydney, Australia',
  'Melbourne, Australia', 'Auckland, New Zealand',
  'Bangkok, Thailand', 'Jakarta, Indonesia', 'Kuala Lumpur, Malaysia',
  'Ho Chi Minh City, Vietnam', 'Manila, Philippines',
  // Middle East & Africa
  'Dubai, UAE', 'Abu Dhabi, UAE', 'Tel Aviv, Israel',
  'Riyadh, Saudi Arabia', 'Cape Town, South Africa',
  'Nairobi, Kenya', 'Lagos, Nigeria',
  // South America
  'São Paulo, Brazil', 'Buenos Aires, Argentina', 'Bogotá, Colombia',
  'Santiago, Chile', 'Mexico City, Mexico', 'Lima, Peru',
  // Remote/Distributed
  'Remote',
];

// GET /api/locations?q=pun → returns matching cities
router.get('/', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q || q.length < 2) return res.json([]);
  const matches = CITIES.filter(c => c.toLowerCase().includes(q)).slice(0, 10);
  res.json(matches);
});

export default router;
