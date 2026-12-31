import { ExplorerPage } from "../components/ExplorerPage";
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Clock,
  ArrowRight,
} from 'lucide-react';
import { ImageWithFallback } from '../components/media/ImageWithFallback';
import { chardham as chardhamImage, kedarnath as kedarnathImage, kedarnathBadrinath as kedarBadriImage, badrinath as badrinathImage } from "../lib/images";
import { domesticPackages } from '../data/packages';
import { formatINR, perPerson, priceVaries, startingPrice } from '../lib/catalog';
import { HandoffNotice } from '../components/HandoffNotice';
import { NAME_PATTERN, PHONE_HINT, PHONE_PATTERN, inquiryMessage, todayISO, useHandoff } from '../lib/inquiry';
import { packageTitleToSlug } from '../data/packageRouting';

type CharDhamPackage = {
  title: string;
  pickup: string;
  pickupCity: 'Dehradun' | 'Haridwar' | 'Delhi';
  price: string;
  duration: string;
  route: string;
  category: string;
  image: string;
  link: string;
  transport: 'Helicopter' | 'Road Trip';
};

type DomesticPackage = (typeof domesticPackages)[number];
const packageByLink = new Map<string, DomesticPackage>(
  domesticPackages.map((pkg) => [`/packages/${packageTitleToSlug(pkg.title)}`, pkg]),
);

const getPackageTitle = (link: string, fallbackTitle: string) =>
  packageByLink.get(link)?.title ?? fallbackTitle;

const getPackagePrice = (link: string, fallbackPrice: string) =>
  packageByLink.get(link)?.price ?? fallbackPrice;

/** Lowest listed per-person price for the route, matching the cards elsewhere. */
const fromPrice = (link: string, fallback: string) => {
  const trip = packageByLink.get(link);
  const amount = trip ? startingPrice(trip) : null;
  return amount === null ? fallback.replace(/^Rs\s*/, "₹") : formatINR(amount);
};

/** The single-traveller price, shown beside the lowest tier so neither is mistaken for the other. */
const soloPrice = (link: string) => {
  const trip = packageByLink.get(link);
  const solo = trip && priceVaries(trip) ? perPerson(trip, 1) : null;
  return solo === null ? null : formatINR(solo);
};

const getPackageDuration = (link: string, fallbackDuration: string) =>
  packageByLink.get(link)?.duration ?? fallbackDuration;

const getPackageRoute = (link: string, fallbackRoute: string) =>
  packageByLink.get(link)?.location ?? fallbackRoute;

const getPackageImage = (link: string, fallbackImage: string) =>
  packageByLink.get(link)?.image ?? fallbackImage;

const charDhamPackages: CharDhamPackage[] = [
  {
    title: 'Chardham Yatra by Helicopter',
    pickup: 'Ex-Dehradun',
    pickupCity: 'Dehradun',
    price: getPackagePrice('/packages/chardham-yatra-by-helicopter', 'On Request'),
    duration: getPackageDuration('/packages/chardham-yatra-by-helicopter', '4 Nights / 5 Days'),
    route: getPackageRoute('/packages/chardham-yatra-by-helicopter', 'Yamunotri - Gangotri - Kedarnath - Badrinath'),
    category: 'All Inclusive',
    transport: 'Helicopter',
    image: getPackageImage('/packages/chardham-yatra-by-helicopter', chardhamImage),
    link: '/packages/chardham-yatra-by-helicopter',
  },
  {
    title: getPackageTitle('/packages/kedarnath-and-badrinath-package-haridwar-to-haridwar', 'Kedarnath & Badrinath Package'),
    pickup: 'Haridwar to Haridwar',
    pickupCity: 'Haridwar',
    price: getPackagePrice('/packages/kedarnath-and-badrinath-package-haridwar-to-haridwar', 'On Request'),
    duration: getPackageDuration('/packages/kedarnath-and-badrinath-package-haridwar-to-haridwar', '5 Nights / 6 Days'),
    route: getPackageRoute('/packages/kedarnath-and-badrinath-package-haridwar-to-haridwar', 'Sonprayag - Kedarnath - Badrinath - Rishikesh'),
    category: 'Breakfast & Dinner | Cab / Tempo Traveller | Mana Village',
    transport: 'Road Trip',
    image: getPackageImage('/packages/kedarnath-and-badrinath-package-haridwar-to-haridwar', kedarBadriImage),
    link: '/packages/kedarnath-and-badrinath-package-haridwar-to-haridwar',
  },
  {
    title: getPackageTitle('/packages/kedarnath-and-badrinath-package-delhi-to-delhi', 'Kedarnath & Badrinath Package'),
    pickup: 'Delhi to Delhi',
    pickupCity: 'Delhi',
    price: getPackagePrice('/packages/kedarnath-and-badrinath-package-delhi-to-delhi', 'On Request'),
    duration: getPackageDuration('/packages/kedarnath-and-badrinath-package-delhi-to-delhi', '6 Nights / 7 Days'),
    route: getPackageRoute('/packages/kedarnath-and-badrinath-package-delhi-to-delhi', 'Delhi - Haridwar - Sonprayag - Kedarnath - Badrinath - Rishikesh - Delhi'),
    category: 'Delhi Pickup | Meals Included | Ganga Aarti Visit',
    transport: 'Road Trip',
    image: getPackageImage('/packages/kedarnath-and-badrinath-package-delhi-to-delhi', kedarBadriImage),
    link: '/packages/kedarnath-and-badrinath-package-delhi-to-delhi',
  },
  {
    title: getPackageTitle('/packages/chardham-package-haridwar-to-haridwar', 'Chardham Package'),
    pickup: 'Haridwar to Haridwar',
    pickupCity: 'Haridwar',
    price: getPackagePrice('/packages/chardham-package-haridwar-to-haridwar', 'On Request'),
    duration: getPackageDuration('/packages/chardham-package-haridwar-to-haridwar', '9 Nights / 10 Days'),
    route: getPackageRoute('/packages/chardham-package-haridwar-to-haridwar', 'Yamunotri - Gangotri - Kedarnath - Badrinath'),
    category: 'Meals: Breakfast & Dinner | Cab / Tempo Traveller / Urbania / Bus',
    transport: 'Road Trip',
    image: getPackageImage('/packages/chardham-package-haridwar-to-haridwar', chardhamImage),
    link: '/packages/chardham-package-haridwar-to-haridwar',
  },
  {
    title: getPackageTitle('/packages/chardham-package-delhi-to-delhi', 'Chardham Package'),
    pickup: 'Delhi to Delhi',
    pickupCity: 'Delhi',
    price: getPackagePrice('/packages/chardham-package-delhi-to-delhi', 'On Request'),
    duration: getPackageDuration('/packages/chardham-package-delhi-to-delhi', '10 Nights / 11 Days'),
    route: getPackageRoute('/packages/chardham-package-delhi-to-delhi', 'Delhi - Haridwar - Barkot - Uttarkashi - Kedarnath - Badrinath - Delhi'),
    category: 'Delhi Pickup | Full Route Support | Kempty Falls Halt',
    transport: 'Road Trip',
    image: getPackageImage('/packages/chardham-package-delhi-to-delhi', chardhamImage),
    link: '/packages/chardham-package-delhi-to-delhi',
  },
  {
    title: getPackageTitle('/packages/gangotri-and-yamunotri-yatra-haridwar-to-haridwar', 'Gangotri & Yamunotri Yatra'),
    pickup: 'Haridwar to Haridwar',
    pickupCity: 'Haridwar',
    price: getPackagePrice('/packages/gangotri-and-yamunotri-yatra-haridwar-to-haridwar', 'On Request'),
    duration: getPackageDuration('/packages/gangotri-and-yamunotri-yatra-haridwar-to-haridwar', '4 Nights / 5 Days'),
    route: getPackageRoute('/packages/gangotri-and-yamunotri-yatra-haridwar-to-haridwar', 'Haridwar - Barkot - Uttarkashi - Harsil - Haridwar'),
    category: '2 Dham Circuit | Stay at Barkot & Harsil | Meals',
    transport: 'Road Trip',
    image: getPackageImage('/packages/gangotri-and-yamunotri-yatra-haridwar-to-haridwar', 'https://images.unsplash.com/photo-1713063968789-adf139c4a1eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW5hbGklMjB2YWxsZXklMjBuYXR1cmUlMjBtb3VudGFpbnxlbnwxfHx8fDE3NzA1NzQwMDV8MA&ixlib=rb-4.1.0&q=80&w=1080'),
    link: '/packages/gangotri-and-yamunotri-yatra-haridwar-to-haridwar',
  },
  {
    title: getPackageTitle('/packages/gangotri-and-yamunotri-yatra-delhi-to-delhi', 'Gangotri & Yamunotri Yatra'),
    pickup: 'Delhi to Delhi',
    pickupCity: 'Delhi',
    price: getPackagePrice('/packages/gangotri-and-yamunotri-yatra-delhi-to-delhi', 'On Request'),
    duration: getPackageDuration('/packages/gangotri-and-yamunotri-yatra-delhi-to-delhi', '5 Nights / 6 Days'),
    route: getPackageRoute('/packages/gangotri-and-yamunotri-yatra-delhi-to-delhi', 'Delhi - Haridwar - Barkot - Uttarkashi - Harsil - Delhi'),
    category: 'Delhi Departure | Scenic Mountain Route | Stay included',
    transport: 'Road Trip',
    image: getPackageImage('/packages/gangotri-and-yamunotri-yatra-delhi-to-delhi', 'https://images.unsplash.com/photo-1713063968789-adf139c4a1eb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW5hbGklMjB2YWxsZXklMjBuYXR1cmUlMjBtb3VudGFpbnxlbnwxfHx8fDE3NzA1NzQwMDV8MA&ixlib=rb-4.1.0&q=80&w=1080'),
    link: '/packages/gangotri-and-yamunotri-yatra-delhi-to-delhi',
  },
  {
    title: getPackageTitle('/packages/kedarnath-yatra-haridwar-to-haridwar', 'Kedarnath Yatra'),
    pickup: 'Haridwar to Haridwar',
    pickupCity: 'Haridwar',
    price: getPackagePrice('/packages/kedarnath-yatra-haridwar-to-haridwar', 'On Request'),
    duration: getPackageDuration('/packages/kedarnath-yatra-haridwar-to-haridwar', '3 Nights / 4 Days'),
    route: getPackageRoute('/packages/kedarnath-yatra-haridwar-to-haridwar', 'Haridwar - Guptkashi - Kedarnath - Haridwar'),
    category: 'Dedicated Kedarnath Trek | Guptkashi Stay | Meals',
    transport: 'Road Trip',
    image: getPackageImage('/packages/kedarnath-yatra-haridwar-to-haridwar', kedarnathImage),
    link: '/packages/kedarnath-yatra-haridwar-to-haridwar',
  },
  {
    title: getPackageTitle('/packages/kedarnath-yatra-delhi-to-delhi', 'Kedarnath Yatra'),
    pickup: 'Delhi to Delhi',
    pickupCity: 'Delhi',
    price: getPackagePrice('/packages/kedarnath-yatra-delhi-to-delhi', 'On Request'),
    duration: getPackageDuration('/packages/kedarnath-yatra-delhi-to-delhi', '4 Nights / 5 Days'),
    route: getPackageRoute('/packages/kedarnath-yatra-delhi-to-delhi', 'Delhi - Rishikesh - Phata/Sirsi - Kedarnath - Srinagar - Delhi'),
    category: 'Delhi Pickup | VIP Heli Assist Option | Phata Stay',
    transport: 'Road Trip',
    image: getPackageImage('/packages/kedarnath-yatra-delhi-to-delhi', kedarnathImage),
    link: '/packages/kedarnath-yatra-delhi-to-delhi',
  },
  {
    title: getPackageTitle('/packages/badrinath-yatra-delhi-to-delhi', 'Badrinath Yatra'),
    pickup: 'Delhi to Delhi',
    pickupCity: 'Delhi',
    price: getPackagePrice('/packages/badrinath-yatra-delhi-to-delhi', 'On Request'),
    duration: getPackageDuration('/packages/badrinath-yatra-delhi-to-delhi', '4 Nights / 5 Days'),
    route: getPackageRoute('/packages/badrinath-yatra-delhi-to-delhi', 'Delhi - Rudraprayag - Badrinath - Rishikesh - Delhi'),
    category: 'Delhi Pickup | Badrinath Focus | Tapt Kund Visit',
    transport: 'Road Trip',
    image: getPackageImage('/packages/badrinath-yatra-delhi-to-delhi', badrinathImage),
    link: '/packages/badrinath-yatra-delhi-to-delhi',
  },
  {
    title: getPackageTitle('/packages/badrinath-yatra-haridwar-to-haridwar', 'Badrinath Yatra'),
    pickup: 'Haridwar to Haridwar',
    pickupCity: 'Haridwar',
    price: getPackagePrice('/packages/badrinath-yatra-haridwar-to-haridwar', 'On Request'),
    duration: getPackageDuration('/packages/badrinath-yatra-haridwar-to-haridwar', '4 Nights / 5 Days'),
    route: getPackageRoute('/packages/badrinath-yatra-haridwar-to-haridwar', 'Haridwar - Rudraprayag - Badrinath - Rishikesh - Haridwar'),
    category: 'Early Darshan | Vyas Gufa Visit | Rishikesh Drop',
    transport: 'Road Trip',
    image: getPackageImage('/packages/badrinath-yatra-haridwar-to-haridwar', badrinathImage),
    link: '/packages/badrinath-yatra-haridwar-to-haridwar',
  },
];

export function CharDhamPage() {
  type PackageType = 
    | 'Chardham-Helicopter' 
    | 'kedarBadri' 
    | 'chardham'
    | 'gangotriYamunotri'
    | 'kedarnath'
    | 'badrinath';
  type PickupFilter = 'All' | 'Dehradun' | 'Haridwar' | 'Delhi';

  const availablePickups: Record<PackageType, string[]> = {
    'Chardham-Helicopter': ['Dehradun'],
    kedarBadri: ['Haridwar', 'Delhi'],
    chardham: ['Haridwar', 'Delhi'],
    gangotriYamunotri: ['Haridwar', 'Delhi'],
    kedarnath: ['Haridwar', 'Delhi'],
    badrinath: ['Haridwar', 'Delhi'],
  };

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    adults: '2',
    departure: '',
    pickupPoint: 'Dehradun',
    packageType: 'Chardham-Helicopter' as PackageType,
    message: '',
  });
  const [pickupFilter, setPickupFilter] = useState<PickupFilter>('All');

  const { sentUrl, send, reset } = useHandoff();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const packageNames = {
      'Chardham-Helicopter': 'Chardham Yatra by Helicopter',
      kedarBadri: 'Kedarnath & Badrinath Package',
      chardham: 'Chardham Package',
      gangotriYamunotri: 'Gangotri & Yamunotri Yatra',
      kedarnath: 'Kedarnath Yatra',
      badrinath: 'Badrinath Yatra',
    };
    send(inquiryMessage(`Hi GoAventra! I'm interested in ${packageNames[formData.packageType]}`, [
      ['Full Name', formData.name],
      ['Email', formData.email],
      ['Phone', formData.phone],
      ['Number of People', formData.adults],
      ['Preferred Departure Date', formData.departure],
      ['Pickup Point', formData.pickupPoint],
      ['Special Requests', formData.message],
    ]));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    reset();
    if (e.target.name === 'packageType') {
      const selected = e.target.value as PackageType;
      const pickups = availablePickups[selected];
      
      setFormData({
        ...formData,
        packageType: selected,
        pickupPoint: pickups.includes(formData.pickupPoint) ? formData.pickupPoint : pickups[0],
      });
      return;
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const pickupFilters: PickupFilter[] = ['All', 'Dehradun', 'Haridwar', 'Delhi'];
  const visiblePackages = useMemo(
    () =>
      pickupFilter === 'All'
        ? charDhamPackages
        : charDhamPackages.filter((pkg) => pkg.pickupCity === pickupFilter),
    [pickupFilter]
  );

  return (
    <ExplorerPage variant="chardham" photo="temple" label="Uttarakhand · Pilgrimage"
      title="Char Dham" accent="Yatra" intro="Compare routes, departure cities and prices for the four Himalayan shrines.">

      {/* Packages & Pricing Section */}
      <section className="py-16 md:py-20 bg-sand">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="mb-7"
          >
            <p className="kicker">Choose a departure city</p>
            <h2>Packages &amp; pricing</h2>
          </motion.div>

          <div className="flex flex-wrap items-center gap-2 mb-8">
            {pickupFilters.map((filter) => (
              <button
                key={filter}
                aria-pressed={pickupFilter === filter}
                type="button"
                onClick={() => setPickupFilter(filter)}
                className={`rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  pickupFilter === filter
                    ? 'bg-forest text-white shadow-md shadow-forest/20'
                    : 'bg-white text-forest border border-gray-200 hover:border-forest/30 hover:shadow-sm hover:-translate-y-0.5'
                }`}
              >
                {filter === 'All' ? 'All Pickups' : `From ${filter}`}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {visiblePackages.map((pkg, index) => {
              const tiers = pkg.category
                .split('|')
                .map((item) => item.trim())
                .filter(Boolean);

              return (
              <motion.div
                key={`${pkg.title}-${pkg.pickup}-${index}`}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.42, delay: (index % 3) * 0.055 }}
                className="h-full"
              >
                <Link
                  to={pkg.link}
                  className="trip h-full"
                >
                  <div className="cover">
                    <ImageWithFallback src={pkg.image} alt="" />
                    <span><Clock size={14}/> {pkg.duration}</span>
                  </div>
                  <div className="copy">
                    <p className="kicker">{pkg.transport} · {pkg.pickup}</p>
                    <h3>{pkg.title}</h3>
                    <p className="text-sm text-gray-600 mb-4">{pkg.route}</p>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {tiers.slice(0, 2).map((tier) => (
                        <span
                          key={tier}
                          className="text-xs px-2.5 py-1 rounded-full bg-forest/8 text-forest font-medium"
                        >
                          {tier}
                        </span>
                      ))}
                      {tiers.length > 2 && (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">
                          +{tiers.length - 2} more
                        </span>
                      )}
                    </div>

                  </div>
                  <div className="fare">
                    <span>
                      From <b>{fromPrice(pkg.link, pkg.price)}</b> / person
                      {soloPrice(pkg.link) && <small>{soloPrice(pkg.link)} for 1 traveller</small>}
                    </span>
                    <strong>View trip <ArrowRight size={17}/></strong>
                  </div>
                </Link>
              </motion.div>
            )})}
          </div>
        </div>
      </section>

      {/* Booking Form Section */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
            className="bg-white rounded-2xl p-8 md:p-10 shadow-sm border border-gray-100 text-forest relative overflow-hidden"
          >
            {/* Orange accent bar */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-cta" />
            <p className="text-ember font-medium tracking-wider uppercase text-sm mb-2 text-center">Book Now</p>
            <h2 className="mb-2 text-center">Plan your yatra</h2>
            <p className="text-center mb-8 text-gray-500">Fill in the form, then send the prepared message in WhatsApp</p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="yatra-name" className="block text-gray-700 mb-2">Full Name *</label>
                  <input
                    type="text"
                    id="yatra-name"
                    name="name"
                    autoComplete="name"
                    pattern={NAME_PATTERN}
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="yatra-phone" className="block text-gray-700 mb-2">Phone *</label>
                  <input
                    type="tel"
                    id="yatra-phone"
                    name="phone"
                    inputMode="tel"
                    autoComplete="tel"
                    pattern={PHONE_PATTERN}
                    title={PHONE_HINT}
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="yatra-email" className="block text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    id="yatra-email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                    placeholder="your@email.com (Optional)"
                  />
                </div>
                <div>
                  <label htmlFor="yatra-adults" className="block text-gray-700 mb-2">Number of People *</label>
                  <input
                    type="number"
                    id="yatra-adults"
                    name="adults"
                    max={99}
                    inputMode="numeric"
                    required
                    min={1}
                    value={formData.adults}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                    placeholder="e.g., 4"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="yatra-packageType" className="block text-gray-700 mb-2">Package Type *</label>
                  <select
                    id="yatra-packageType"
                    name="packageType"
                    required
                    value={formData.packageType}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  >
                    <option value="Chardham-Helicopter">Chardham Yatra by Helicopter</option>
                    <option value="kedarBadri">Kedarnath & Badrinath Package</option>
                    <option value="chardham">Chardham Package</option>
                    <option value="gangotriYamunotri">Gangotri & Yamunotri Yatra</option>
                    <option value="kedarnath">Kedarnath Yatra</option>
                    <option value="badrinath">Badrinath Yatra</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="yatra-pickupPoint" className="block text-gray-700 mb-2">Pickup Point *</label>
                  <select
                    id="yatra-pickupPoint"
                    name="pickupPoint"
                    required
                    value={formData.pickupPoint}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  >
                    {availablePickups[formData.packageType].map(pickup => (
                      <option key={pickup} value={pickup}>{pickup}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="yatra-departure" className="block text-gray-700 mb-2">Preferred Departure Date *</label>
                <input
                  id="yatra-departure"
                  type="date"
                  name="departure"
                  required
                  min={todayISO()}
                  aria-describedby="yatra-departure-note"
                  value={formData.departure}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                />
                <p id="yatra-departure-note" className="mt-1 text-sm text-gray-600">
                  Dates for the next season are not published yet. Tell us when you would like to travel; availability is subject to confirmation.
                </p>
              </div>

              <div>
                <label htmlFor="yatra-message" className="block text-gray-700 mb-2">Special Requests</label>
                <textarea
                  id="yatra-message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sea focus:border-transparent outline-none transition-all"
                  placeholder="Any special requirements..."
                />
              </div>

              <div className="flex justify-center">
                <button
                  type="submit"
                  className="px-10 bg-cta text-ink h-14 rounded-full hover:bg-cta-hover transition-colors inline-flex items-center justify-center text-base group"
                >
                  Continue to WhatsApp
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              {sentUrl && <HandoffNotice url={sentUrl} />}
            </form>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-[#063d3b] relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.42 }}
          >
            <h2 className="text-2xl md:text-4xl font-bold mb-4 text-white">Ready to Begin Your Divine Journey?</h2>
            <p className="text-lg md:text-xl mb-10 text-gray-200 max-w-2xl mx-auto">
              Reserve your seat today and experience a peaceful, well-planned pilgrimage.
            </p>
            <a
              href="https://wa.me/917819812625"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-whatsapp text-white h-14 px-8 rounded-full text-base font-semibold hover:bg-whatsapp-dark transition-all shadow-sm hover:shadow-sm hover:-translate-y-0.5"
            >
              Ask about your yatra on WhatsApp
              <ArrowRight className="ml-2 w-5 h-5" />
            </a>
          </motion.div>
        </div>
      </section>
    </ExplorerPage>
  );
}
