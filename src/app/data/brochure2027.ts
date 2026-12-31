/**
 * Trips added from the GoAventra 2027 brochure and price list.
 *
 * Only the starting price, the minimum duration and (from the brochure's planner) the best
 * season are known. No itinerary, inclusions, group size or "was" price is stated for them.
 * To give one a full page, add its details to packageDetails.ts and remove `brochureOnly`.
 */
import mountains from "../photos/web/art-mountains.svg";
import coast from "../photos/web/art-coast.svg";
import {
  brochureEurope,
  brochureKerala,
  brochureMaldives,
  brochureRajasthan,
  brochureUttarakhand,
  kashmir,
  kedarnath,
} from "../lib/images";

const NOT_LISTED = "On request";
const MIDDLE_EAST = "January to March and November to December";

type Row = [
  id: number,
  title: string,
  location: string,
  nights: number,
  price: string,
  description: string,
  season: string,
  image: string,
];

const listing = (category: string) => ([id, title, location, nights, price, description, season, image]: Row) => ({
  id,
  title,
  location,
  duration: `${nights} Nights / ${nights + 1} Days`,
  groupSize: "On Request",
  price,
  originalPrice: "",
  departure: "On your preferred date",
  image,
  inclusions: [] as string[],
  category,
  featured: false,
  description,
  season,
  brochureOnly: true,
});

export const brochureSpiritual = ([
  [101, "12 Jyotirlinga Darshan", "Across India", 24, "Rs 1,49,999", "The twelve Jyotirlinga shrines in one pilgrimage", "January to March and October to December", kedarnath],
  [102, "Amarnath Yatra", "Jammu & Kashmir", 4, "Rs 24,999", "Pilgrimage to the holy Amarnath cave", "July to August", mountains],
  [103, "Shakti Peeth Circuit", "Across India", 18, "Rs 99,999", "A circuit of the sacred Shakti Peeths", NOT_LISTED, mountains],
] as Row[]).map(listing("Spiritual"));

export const brochureDomestic = ([
  [104, "Uttarakhand Holiday", "Uttarakhand", 5, "Rs 12,999", "Spiritual and scenic retreats", "March to June and September to November", brochureUttarakhand],
  [105, "Kashmir Holiday", "Jammu & Kashmir", 5, "Rs 26,999", "Paradise on Earth", "April to June and September to October", kashmir],
  [106, "Rajasthan Holiday", "Rajasthan", 6, "Rs 22,999", "Heritage and royal experiences", "January to March and October to December", brochureRajasthan],
  [107, "Kerala Holiday", "Kerala", 5, "Rs 24,999", "Backwaters and wellness escapes", "January to March and September to December", brochureKerala],
  [108, "North-East India Holiday", "North-East India", 6, "Rs 29,999", "Untouched natural beauty and living cultures", "January to April and October to December", mountains],
] as Row[]).map(listing("India Tours"));

export const brochureInternational = ([
  [109, "Abu Dhabi Holiday", "Abu Dhabi, UAE", 4, "Rs 39,999", "A Middle East city break", MIDDLE_EAST, coast],
  [110, "Oman Holiday", "Oman", 5, "Rs 59,999", "A Middle East holiday in Oman", MIDDLE_EAST, coast],
  [111, "Thailand Holiday", "Thailand", 4, "Rs 29,999", "A South-East Asia holiday in Thailand", MIDDLE_EAST, coast],
  [112, "Malaysia Holiday", "Malaysia", 5, "Rs 39,999", "A South-East Asia holiday in Malaysia", NOT_LISTED, coast],
  [113, "Bali Holiday", "Bali, Indonesia", 5, "Rs 49,999", "An island holiday in Bali", "April to October", coast],
  [114, "Maldives Holiday", "Maldives", 4, "Rs 69,999", "An Indian Ocean island escape", "January to April and November to December", brochureMaldives],
  [115, "Mauritius Holiday", "Mauritius", 5, "Rs 89,999", "An Indian Ocean holiday in Mauritius", NOT_LISTED, coast],
  [116, "Sri Lanka Holiday", "Sri Lanka", 5, "Rs 49,999", "An Indian Ocean holiday in Sri Lanka", NOT_LISTED, coast],
  [117, "Europe Highlights", "France, Switzerland, Italy, Germany, Netherlands, United Kingdom", 9, "Rs 1,99,999", "Paris, Switzerland, Italy and more of Europe", "April to June and September to October", brochureEurope],
  [118, "Japan Holiday", "Japan", 6, "Rs 1,49,999", "An Asia-Pacific holiday in Japan", "March to May and October to November", mountains],
  [119, "South Korea Holiday", "South Korea", 6, "Rs 1,39,999", "An Asia-Pacific holiday in South Korea", NOT_LISTED, mountains],
  [120, "Australia Holiday", "Australia", 7, "Rs 1,99,999", "An Asia-Pacific holiday in Australia", "March to May and September to November", coast],
] as Row[]).map(listing("International"));
