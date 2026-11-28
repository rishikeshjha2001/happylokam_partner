import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StatusBar,
  BackHandler,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import {
  ArrowLeft,
  Tag,
  DollarSign,
  Users,
  MapPin,
  Sparkles,
  FileCheck,
  CheckCircle2,
  Building2,
  Plus,
  Trash2,
  Package,
  Layers,
  Navigation,
  Car,
  Music,
  Utensils,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Wind,
  Zap,
  Wine,
  Bed,
  Camera,
  Image as ImageIcon,
  X,
  Video,
  Disc,
  Flower2,
  Palette,
  Flame,
  Clock,
  BookOpen,
  Check,
} from 'lucide-react-native';
import { PARTNER_API } from '../constants/api';
import PartnerDatabase, { PartnerServiceItem, PartnerServicePackage, PartnerAddOnService, VenueAmenitiesPolicy } from '../services/partnerDatabase';
import CustomAlert from '../components/CustomAlert';
import PartnerClassificationSection from '../components/PartnerClassificationSection';
import { pickAndUploadPhoto, resolvePhotoUri } from '../utils/photo';

export const PHOTO_PRESETS: Array<{ label: string; url: string }> = [];

export const CELEBRATION_TYPES = [
  { id: 'WEDDING', label: '💍 Wedding & Reception', icon: '💍' },
  { id: 'HALDI_SANGEET', label: '💛 Haldi & Sangeet', icon: '💛' },
  { id: 'BIRTHDAY', label: '🎂 Birthday Party', icon: '🎂' },
  { id: 'ANNIVERSARY', label: '🥂 Anniversary Celebration', icon: '🥂' },
  { id: 'OFFICE_EVENTS', label: '🏢 Corporate / Office Events', icon: '🏢' },
  { id: 'COCKTAIL_PARTY', label: '🍸 Cocktail & DJ Night', icon: '🍸' },
  { id: 'BACHELOR_PARTY', label: '🕺 Bachelor / Bachelorette Party', icon: '🕺' },
  { id: 'KITTY_PARTY', label: '🐱 Kitty Party', icon: '🐱' },
  { id: 'POOL_PARTY', label: '🏊 Pool Party', icon: '🏊' },
  { id: 'BABY_SHOWER', label: '👶 Baby Shower & Godh Bharai', icon: '👶' },
  { id: 'NAMING_CEREMONY', label: '🪔 Naming Ceremony', icon: '🪔' },
  { id: 'FESTIVE', label: '🌸 Festive Puja / Katha', icon: '🌸' },
  { id: 'REUNION', label: '🎓 Reunion & Farewell', icon: '🎓' },
];

export const CATEGORIES = [
  { id: 'VENUE', label: '🏰 Banquet & Venue', desc: 'Banquet Hall, Resort, Lawn, Farmhouse' },
  { id: 'RESTAURANT', label: '🍽️ Restro, Cafe & Lounge', desc: 'Fine Dining, Rooftop Lounge, Party Cafe, Private Cabins' },
  { id: 'CATERING', label: '🍽️ Food & Catering', desc: 'Buffet, Live Counters, Traditional Feasts' },
  { id: 'PHOTOGRAPHY', label: '📸 Photography & Video', desc: 'Pre-wedding, 4K Cinema, Candid, Drone' },
  { id: 'DJ_MUSIC', label: '🎶 DJ, Sound & FX', desc: 'Stage Sound, Cold Pyro, Dry Ice, LED Floor' },
  { id: 'DECORATION', label: '🌸 Stage & Theme Decor', desc: 'Floral Mandap, Backdrops, Neon Signs' },
  { id: 'MAKEUP', label: '💄 Bridal Makeup & Mehendi', desc: 'HD/Airbrush Makeup, Family Party Makeup' },
  { id: 'PRIEST_PANDIT', label: '🪔 Vedic Priest & Pandit', desc: 'Vivah Sanskar, Griha Pravesh, Katha' },
  { id: 'OTHER', label: '✨ Other Celebration Service', desc: 'Choreography, Anchor, Chariot & More' },
];

export const normalizeCategory = (cat: string = '') => {
  const c = cat.toUpperCase();
  if (c.includes('RESTRO') || c.includes('RESTAURANT') || c.includes('CAFE') || c.includes('LOUNGE') || c.includes('DINING')) return 'RESTAURANT';
  if (c.includes('VENUE') || c.includes('BANQUET') || c.includes('HALL') || c.includes('RESORT') || c.includes('LAWN')) return 'VENUE';
  if (c.includes('CATER') || c.includes('BUFFET') || c.includes('FOOD')) return 'CATERING';
  if (c.includes('PHOTO') || c.includes('CINEMA') || c.includes('VIDEO')) return 'PHOTOGRAPHY';
  if (c.includes('DJ') || c.includes('MUSIC') || c.includes('SOUND') || c.includes('AUDIO')) return 'DJ_MUSIC';
  if (c.includes('DECOR') || c.includes('FLORAL') || c.includes('MANDAP') || c.includes('STAGE')) return 'DECORATION';
  if (c.includes('MAKEUP') || c.includes('BEAUTY') || c.includes('MEHENDI') || c.includes('MEHNDI')) return 'MAKEUP';
  if (c.includes('PRIEST') || c.includes('PANDIT') || c.includes('PUJA') || c.includes('PUROHIT')) return 'PRIEST_PANDIT';
  return 'OTHER';
};

export const FAST_PRESETS = [
  {
    id: 'p_venue',
    icon: '🏰',
    title: 'Royal AC Banquet',
    cat: 'VENUE',
    name: 'Grand Royal Banquet & AC Lawn',
    sub: 'Grand AC Banquet with Valet',
    desc: 'Luxurious air-conditioned banquet hall with dedicated bridal suites, generator backup, and parking for lavish celebrations.',
    features: 'Centralized AC, 100% DG Power Backup, 2 Bridal Suites, Valet Parking, Dedicated Security',
    basePrice: '35000',
    vegPrice: '850',
    nonVegPrice: '1150',
    minG: '50',
    maxG: '600',
    cars: '50',
    bikes: '100',
  },
  {
    id: 'p_restro',
    icon: '🍽️',
    title: 'Rooftop Sky Restro',
    cat: 'RESTAURANT',
    name: 'Skyline Rooftop Restro & Party Lounge',
    sub: 'Rooftop Restro & Private Dining',
    desc: 'Vibrant rooftop restaurant and lounge with panoramic city views, private family cabins, AC dining section, and DJ sound setup.',
    features: 'Rooftop Open Sky Seating, AC Family Dining Hall, Private Party Cabin, Multi-Cuisine Menu, Mocktail Bar, Ambient Sound',
    basePrice: '15000',
    vegPrice: '550',
    nonVegPrice: '750',
    minG: '15',
    maxG: '150',
    cars: '25',
    bikes: '50',
  },
  {
    id: 'p_cater',
    icon: '🍽️',
    title: 'Royal Buffet Feast',
    cat: 'CATERING',
    name: 'Royal Heritage Feast Catering',
    sub: 'Multi-Cuisine Buffet & Live Counters',
    desc: 'Lavish celebration catering with live tandoor, chaat stalls, bone china crockery, and royal desserts.',
    features: 'Uniformed Service Waiters, Live Chaat Counter, Royal Bone China, Hygiene Inspected Food Prep',
    basePrice: '45000',
    vegPrice: '750',
    nonVegPrice: '1050',
    minG: '50',
    maxG: '1000',
    cars: '0',
    bikes: '0',
  },
  {
    id: 'p_photo',
    icon: '📸',
    title: '4K Cinema & Drone',
    cat: 'PHOTOGRAPHY',
    name: '4K Cinematic Wedding & Drone Photography',
    sub: 'Candid & Pre-Wedding Cinema',
    desc: 'Full cinematic video coverage, candid frames, licensed 4K aerial drone, and 40-sheet handcrafted album.',
    features: 'Licensed Drone Pilot, 4K Teaser Reel, Hardcover 40-sheet Album, Full RAW Files Provided',
    basePrice: '35000',
    vegPrice: '0',
    nonVegPrice: '0',
    minG: '1',
    maxG: '500',
    cars: '0',
    bikes: '0',
  },
  {
    id: 'p_dj',
    icon: '🎶',
    title: 'DJ & Sound System',
    cat: 'DJ_MUSIC',
    name: 'High-Voltage DJ & Stage Sound Setup',
    sub: 'Dual Bass Subs & Cold Pyro Sparklers',
    desc: 'Top-tier celebration sound with JBL dual tops & subs, moving beam lights, dry ice smoke machine, and cold pyro.',
    features: 'Dual JBL Subs, Moving Head Lights, Wireless Shure Mics, Cold Pyro Sparklers Included',
    basePrice: '18000',
    vegPrice: '0',
    nonVegPrice: '0',
    minG: '1',
    maxG: '500',
    cars: '0',
    bikes: '0',
  },
  {
    id: 'p_decor',
    icon: '🌸',
    title: 'Floral Stage Decor',
    cat: 'DECORATION',
    name: 'Royal Floral Stage & Mandap Decor',
    sub: 'Fresh Flowers & Customized Neon Sign',
    desc: 'Grand customized celebration theme decor with fresh imported flowers, stage lighting, red carpet, and couple neon sign.',
    features: 'Fresh Exotic Flowers, Customized Neon Sign, Stage Lighting, Red Carpet Entrance Runner',
    basePrice: '28000',
    vegPrice: '0',
    nonVegPrice: '0',
    minG: '1',
    maxG: '500',
    cars: '0',
    bikes: '0',
  },
  {
    id: 'p_makeup',
    icon: '💄',
    title: 'HD Bridal Makeover',
    cat: 'MAKEUP',
    name: 'Luxury HD Bridal Makeover & Hair Styling',
    sub: 'HD / Airbrush Bridal Glow',
    desc: 'High-definition bridal makeover with professional hair styling, 3D lashes, jewelry setting, and dupatta draping.',
    features: 'HD Airbrushing Technique, 3D Mink Lashes, Doorstep/Venue Availability, Saree & Lehenga Draping',
    basePrice: '15000',
    vegPrice: '0',
    nonVegPrice: '0',
    minG: '1',
    maxG: '50',
    cars: '0',
    bikes: '0',
  },
];

export default function AddServiceScreen() {
  // Hardware Back Button Handler
  useEffect(() => {
    const onBackPress = () => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(tabs)');
      }
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('VENUE');
  const [subCategory, setSubCategory] = useState('');
  const [tagsList, setTagsList] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [availableCities, setAvailableCities] = useState('');
  const [location, setLocation] = useState('');
  const [features, setFeatures] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [detectingGps, setDetectingGps] = useState(false);
  const [blackoutDatesInput, setBlackoutDatesInput] = useState('');
  const [autoAccept, setAutoAccept] = useState(true);

  // Photos & Media Gallery Manager (start clean; partners upload authentic photos)
  const [images, setImages] = useState<string[]>([]);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Supported Celebrations
  const [supportedCelebrations, setSupportedCelebrations] = useState<string[]>([
    'WEDDING',
    'BIRTHDAY',
    'OFFICE_EVENTS',
  ]);

  // 1. VENUE SPECIFIC STATE
  const [venueBookingMode, setVenueBookingMode] = useState<'PER_PLATE' | 'FULL_VENUE' | 'BOTH'>('BOTH');
  const [hallIncludedWithPlates, setHallIncludedWithPlates] = useState(true);
  const [baseHallPrice, setBaseHallPrice] = useState('25000');
  const [pricePerPlateVeg, setPricePerPlateVeg] = useState('750');
  const [pricePerPlateNonVeg, setPricePerPlateNonVeg] = useState('1050');
  const [minGuests, setMinGuests] = useState('50');
  const [maxGuests, setMaxGuests] = useState('500');
  const [capacity, setCapacity] = useState('500');
  const [parkingCars, setParkingCars] = useState('100');
  const [parkingBikes, setParkingBikes] = useState('200');
  const [valetAvailable, setValetAvailable] = useState(true);
  const [centralAc, setCentralAc] = useState(true);
  const [powerBackup, setPowerBackup] = useState('100% DG Generator Backup');
  const [bridalRooms, setBridalRooms] = useState('2');
  const [guestRooms, setGuestRooms] = useState('4');
  const [cateringPolicy, setCateringPolicy] = useState('In-house Catering Available');
  const [djPolicy, setDjPolicy] = useState('In-house DJ Permitted');
  const [djCutoffTime, setDjCutoffTime] = useState('11:00 PM');
  const [outsideDecoratorAllowed, setOutsideDecoratorAllowed] = useState(true);
  const [cctvSecurity, setCctvSecurity] = useState(true);
  const [celebrationPricing, setCelebrationPricing] = useState<Record<string, { baseHallPrice?: string; pricePerPlateVeg?: string; pricePerPlateNonVeg?: string }>>({
    WEDDING: { baseHallPrice: '75000', pricePerPlateVeg: '850', pricePerPlateNonVeg: '1100' },
    BIRTHDAY: { baseHallPrice: '25000', pricePerPlateVeg: '550', pricePerPlateNonVeg: '750' },
    OFFICE_EVENTS: { baseHallPrice: '35000', pricePerPlateVeg: '650', pricePerPlateNonVeg: '850' },
  });
  const [showCelebPricingMatrix, setShowCelebPricingMatrix] = useState(false);

  // 1.5. RESTRO & DINING SPECIFIC STATE
  const [restroSeatingCapacity, setRestroSeatingCapacity] = useState('80');
  const [restroMinBill, setRestroMinBill] = useState('500');
  const [restroPerHeadVeg, setRestroPerHeadVeg] = useState('450');
  const [restroPerHeadNonVeg, setRestroPerHeadNonVeg] = useState('650');
  const [restroHasPrivateCabin, setRestroHasPrivateCabin] = useState(true);
  const [restroPrivateCabinCapacity, setRestroPrivateCabinCapacity] = useState('25');
  const [restroHasAcDining, setRestroHasAcDining] = useState(true);
  const [restroHasRooftop, setRestroHasRooftop] = useState(true);
  const [restroHasOutdoorSeating, setRestroHasOutdoorSeating] = useState(false);
  const [restroHasBarMocktail, setRestroHasBarMocktail] = useState(true);
  const [restroHasDjSound, setRestroHasDjSound] = useState(true);
  const [restroCuisines, setRestroCuisines] = useState<string[]>([
    'North Indian',
    'Chinese',
    'Italian & Continental',
    'Fast Food & Shakes',
    'Mughlai',
  ]);

  // 2. CATERING SPECIFIC STATE
  const [cateringVegPlate, setCateringVegPlate] = useState('650');
  const [cateringNonVegPlate, setCateringNonVegPlate] = useState('850');
  const [cateringMinGuests, setCateringMinGuests] = useState('50');
  const [cateringMaxGuests, setCateringMaxGuests] = useState('2000');
  const [cateringCuisines, setCateringCuisines] = useState<string[]>([
    'North Indian',
    'South Indian',
    'Mughlai',
    'Live Chaat & Street Food',
    'Desserts & Ice Cream',
  ]);
  const [cateringLiveTandoor, setCateringLiveTandoor] = useState(true);
  const [cateringBuffetSetup, setCateringBuffetSetup] = useState(true);
  const [cateringBoneChina, setCateringBoneChina] = useState(true);
  const [cateringWaiters, setCateringWaiters] = useState(true);

  // 3. PHOTOGRAPHY SPECIFIC STATE
  const [photoBasePrice, setPhotoBasePrice] = useState('35000');
  const [photoAlbumPages, setPhotoAlbumPages] = useState('40 Sheets (80 Pages)');
  const [photoHas4KTeaser, setPhotoHas4KTeaser] = useState(true);
  const [photoHasFullFilm, setPhotoHasFullFilm] = useState(true);
  const [photoHasDrone, setPhotoHasDrone] = useState(true);
  const [photoHasCandid, setPhotoHasCandid] = useState(true);
  const [photoHasRawFiles, setPhotoHasRawFiles] = useState(true);
  const [photoTeamSize, setPhotoTeamSize] = useState('2 Photographers + 1 Cinematographer + 1 Drone Pilot');
  const [photoDeliveryWeeks, setPhotoDeliveryWeeks] = useState('3 Weeks');

  // 4. DJ & MUSIC SPECIFIC STATE
  const [djBasePrice, setDjBasePrice] = useState('15000');
  const [djSoundTier, setDjSoundTier] = useState('Grand Banquet Setup (Dual Tops + Dual Subs)');
  const [djIncludedHours, setDjIncludedHours] = useState('4 Hours');
  const [djColdPyroPrice, setDjColdPyroPrice] = useState('4000');
  const [djDryIcePrice, setDjDryIcePrice] = useState('5000');
  const [djLedFloorPrice, setDjLedFloorPrice] = useState('12000');
  const [djDholTeamPrice, setDjDholTeamPrice] = useState('5000');

  // 5. DECORATION SPECIFIC STATE
  const [decorBasePrice, setDecorBasePrice] = useState('25000');
  const [decorFloralType, setDecorFloralType] = useState('Fresh Exotic Flowers');
  const [decorStageDimensions, setDecorStageDimensions] = useState('24 ft × 12 ft Stage Backdrop');
  const [decorHasNeonSign, setDecorHasNeonSign] = useState(true);
  const [decorIncludesAmbientTruss, setDecorIncludesAmbientTruss] = useState(true);
  const [decorIncludesCoupleSofa, setDecorIncludesCoupleSofa] = useState(true);
  const [decorIncludesEntranceArch, setDecorIncludesEntranceArch] = useState(true);

  // 6. MAKEUP & MEHENDI SPECIFIC STATE
  const [makeupBridalPrice, setMakeupBridalPrice] = useState('15000');
  const [makeupTechnique, setMakeupTechnique] = useState('HD Bridal Makeup');
  const [makeupDoorstepAvailable, setMakeupDoorstepAvailable] = useState(true);
  const [makeupFamilyRatePerPerson, setMakeupFamilyRatePerPerson] = useState('2500');
  const [makeupIncludesHairstyling, setMakeupIncludesHairstyling] = useState(true);
  const [makeupIncludesDraping, setMakeupIncludesDraping] = useState(true);
  const [makeupIncludesLenses, setMakeupIncludesLenses] = useState(true);

  // 7. PRIEST & PANDIT SPECIFIC STATE
  const [panditDakshina, setPanditDakshina] = useState('5100');
  const [panditCeremonies, setPanditCeremonies] = useState<string[]>([
    'Vivah Sanskar (Wedding)',
    'Satyanarayan Katha',
    'Griha Pravesh',
    'Engagement / Roka',
  ]);
  const [panditHawanKitIncluded, setPanditHawanKitIncluded] = useState(true);
  const [panditHawanKitPrice, setPanditHawanKitPrice] = useState('2500');
  const [panditLanguages, setPanditLanguages] = useState('Hindi & Sanskrit (Vedic Traditions)');

  // 8. OTHER SERVICE GENERIC PRICING
  const [pricing, setPricing] = useState('10000');
  const [pricingUnit, setPricingUnit] = useState('PER_EVENT');

  // Add-ons list
  const [addOnServices, setAddOnServices] = useState<PartnerAddOnService[]>([
    { id: 'addon_1', name: 'DJ & High-Bass Sound Setup', price: 12000, description: 'Dual JBL subs + wireless mics' },
    { id: 'addon_2', name: 'Royal Stage & Floral Entrance Decor', price: 25000, description: 'Fresh flowers and warm amber lighting' },
  ]);
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState('');
  const [addonDesc, setAddonDesc] = useState('');
  const [showAddonForm, setShowAddonForm] = useState(false);

  // Packages list
  const [packages, setPackages] = useState<PartnerServicePackage[]>([]);
  const [pkgName, setPkgName] = useState('');
  const [pkgGuests, setPkgGuests] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [showAddPackage, setShowAddPackage] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    type?: any;
    title: string;
    message: string;
    onClose?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const catType = normalizeCategory(category);

  // Auto configure default presets when category switches
  const handleSelectCategory = (catId: string) => {
    setCategory(catId);
    const n = normalizeCategory(catId);
    if (n === 'PHOTOGRAPHY' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: 'Extra Premium Wedding Album Copy', price: 4500, description: 'Hardcover 40-sheet traditional heirloom album' },
        { id: `add_${Date.now()}_2`, name: 'Pre-Wedding Outdoor Shoot', price: 15000, description: 'Scenic location shoot with 3 outfit changes + teaser' },
        { id: `add_${Date.now()}_3`, name: 'Same-Day Instagram 4K Reel Edits', price: 3500, description: '3 curated viral reel cuts ready for celebration night' },
      ]);
    } else if (n === 'DJ_MUSIC' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: '4 Cold Pyro Sparkler Entry Shots', price: 4000, description: 'Smokeless cold sparkular fountains for couple entry' },
        { id: `add_${Date.now()}_2`, name: 'Dry Ice Low-Fog Smoke Cloud', price: 5000, description: 'Dense white cloud floor effect during ring ceremony & first dance' },
        { id: `add_${Date.now()}_3`, name: 'Interactive LED Dance Floor (16x16 ft)', price: 12000, description: 'Glass sound-responsive RGB party floor' },
        { id: `add_${Date.now()}_4`, name: 'Live Punjabi Dhol Duo (2 Dholis)', price: 5000, description: 'High-energy traditional live dhol beats for Baraat' },
      ]);
    } else if (n === 'CATERING' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: 'Live Italian Pasta & Pizza Counter', price: 6000, description: 'Fresh made-to-order red & white pasta with toppings' },
        { id: `add_${Date.now()}_2`, name: 'Exotic Mocktail & Smoothie Bar', price: 8000, description: 'Refreshing welcome drinks, mojitos & shakes' },
        { id: `add_${Date.now()}_3`, name: 'Royal Shahi Paan Counter', price: 3500, description: 'Assorted Meetha, Fire & Chocolate Paan varieties' },
      ]);
    } else if (n === 'DECORATION' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: 'LED Pathway Tunnel Lighting', price: 8000, description: 'Illuminated fairy light arches from entrance to main hall' },
        { id: `add_${Date.now()}_2`, name: 'Photo Booth with Celebration Props', price: 6000, description: 'Customised photo backdrop with quirky celebration placards' },
        { id: `add_${Date.now()}_3`, name: 'Fresh Rose Petal Shower Machine', price: 3500, description: 'Continuous petal blast during varmala & entry' },
      ]);
    } else if (n === 'MAKEUP' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: 'Groom Makeup & Hair Styling', price: 3500, description: 'Subtle photo-ready groom touch-up & turban styling' },
        { id: `add_${Date.now()}_2`, name: 'Pre-Bridal Glow Facial & Cleanup', price: 4500, description: 'Hydrating prep treatment 2 days prior to wedding' },
      ]);
    } else if (n === 'PRIEST_PANDIT' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: 'Complete Pure Ghee Hawan Kit', price: 2500, description: 'Desi ghee, pure herbs, dry fruits & samagri' },
        { id: `add_${Date.now()}_2`, name: 'Kundali Milan & Lagna Patrika', price: 1500, description: 'Auspicious muhurat calculation & horoscope check' },
      ]);
    } else if (n === 'RESTAURANT' && addOnServices.length <= 2) {
      setAddOnServices([
        { id: `add_${Date.now()}_1`, name: 'Private Sound-Proof Karaoke Cabin', price: 2500, description: 'Exclusive 2-hour karaoke access with dual wireless mics' },
        { id: `add_${Date.now()}_2`, name: 'Custom Birthday / Anniversary Cake Table Setup', price: 1500, description: 'Decorated table with celebration props, lights & knife' },
        { id: `add_${Date.now()}_3`, name: 'Unlimited Mocktail Bar Upgrade', price: 3500, description: 'Free-flowing exotic mojitos, blue lagoon & shakes' },
      ]);
    }
  };

  const applyFastPreset = (preset: any) => {
    handleSelectCategory(preset.cat);
    setName(preset.name);
    setSubCategory(preset.sub);
    setDescription(preset.desc);
    setFeatures(preset.features);
    setBaseHallPrice(preset.basePrice);
    setPricePerPlateVeg(preset.vegPrice);
    setPricePerPlateNonVeg(preset.nonVegPrice);
    setMinGuests(preset.minG);
    setMaxGuests(preset.maxG);
    setCapacity(preset.maxG);
    setParkingCars(preset.cars);
    setParkingBikes(preset.bikes);
    if (preset.cat === 'RESTAURANT') {
      setRestroSeatingCapacity(preset.maxG || '80');
      setRestroMinBill(preset.basePrice || '500');
      setRestroPerHeadVeg(preset.vegPrice || '450');
      setRestroPerHeadNonVeg(preset.nonVegPrice || '650');
    }
    setAlertConfig({
      visible: true,
      type: 'success',
      title: 'Preset Applied! ⚡',
      message: `Loaded full ${preset.title} specifications & celebration pricing in 1 tap!`,
    });
  };

  const handleToggleCelebration = (celebId: string) => {
    if (supportedCelebrations.includes(celebId)) {
      if (supportedCelebrations.length === 1) {
        setAlertConfig({
          visible: true,
          type: 'warning',
          title: 'Minimum Celebration Required',
          message: 'Please keep at least one supported celebration type selected.',
        });
        return;
      }
      setSupportedCelebrations(supportedCelebrations.filter((c) => c !== celebId));
    } else {
      setSupportedCelebrations([...supportedCelebrations, celebId]);
    }
  };

  const updateCelebPrice = (
    celebId: string,
    field: 'baseHallPrice' | 'pricePerPlateVeg' | 'pricePerPlateNonVeg',
    val: string
  ) => {
    setCelebrationPricing((prev) => ({
      ...prev,
      [celebId]: {
        ...(prev[celebId] || {}),
        [field]: val,
      },
    }));
  };

  const handlePickPhoto = async (source: 'gallery' | 'camera') => {
    try {
      setUploadingPhoto(true);
      const session = await PartnerDatabase.getSession();
      const url = await pickAndUploadPhoto(source, session?.token);
      if (url && !images.includes(url)) {
        setImages((prev) => [...prev, url]);
      }
    } catch (e: any) {
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'Photo Upload Failed',
        message: e?.message || 'Unable to upload photo right now.',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAddCustomImage = () => {
    const trimmed = customImageUrl.trim();
    if (!trimmed) return;
    if (images.includes(trimmed)) {
      setAlertConfig({ visible: true, type: 'info', title: 'Already Added', message: 'This image is already in your gallery.' });
      return;
    }
    setImages([...images, trimmed]);
    setCustomImageUrl('');
  };

  const handleTogglePresetImage = (url: string) => {
    if (images.includes(url)) {
      if (images.length === 1) {
        setAlertConfig({ visible: true, type: 'warning', title: 'Photo Required', message: 'Please keep at least one photo for your listing.' });
        return;
      }
      setImages(images.filter((img) => img !== url));
    } else {
      setImages([...images, url]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleAddAddon = () => {
    if (!addonName.trim() || !addonPrice.trim()) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Add-on Details Needed',
        message: 'Please provide both a name and price for the add-on service.',
      });
      return;
    }
    const newAddon: PartnerAddOnService = {
      id: `add_${Date.now()}`,
      name: addonName.trim(),
      price: parseFloat(addonPrice) || 5000,
      description: addonDesc.trim() || undefined,
    };
    setAddOnServices([...addOnServices, newAddon]);
    setAddonName('');
    setAddonPrice('');
    setAddonDesc('');
    setShowAddonForm(false);
  };

  const handleRemoveAddon = (addonId: string) => {
    setAddOnServices(addOnServices.filter((a) => a.id !== addonId));
  };

  const handleAddPackage = () => {
    if (!pkgName.trim() || !pkgPrice.trim()) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Package Info Needed',
        message: 'Please provide at least a package name and price.',
      });
      return;
    }
    const newPkg: PartnerServicePackage = {
      name: pkgName.trim(),
      guests: parseInt(pkgGuests) || 100,
      price: parseFloat(pkgPrice) || 50000,
      description: pkgDesc.trim() || undefined,
    };
    setPackages([...packages, newPkg]);
    setPkgName('');
    setPkgGuests('');
    setPkgPrice('');
    setPkgDesc('');
    setShowAddPackage(false);
  };

  const handleRemovePackage = (index: number) => {
    setPackages(packages.filter((_, i) => i !== index));
  };

  const handleDetectGps = async () => {
    try {
      setDetectingGps(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setAlertConfig({
          visible: true,
          type: 'warning',
          title: 'Permission Denied',
          message: 'Please grant location permissions in device settings to detect venue GPS coordinates.',
        });
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const lat = loc.coords.latitude;
      const lon = loc.coords.longitude;
      setLatitude(String(lat));
      setLongitude(String(lon));
      if (!mapUrl) {
        setMapUrl(`https://www.google.com/maps/search/?api=1&query=${lat},${lon}`);
      }
      try {
        const [addr] = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
        if (addr) {
          const detectedLoc = [addr.name, addr.street, addr.district || addr.subregion].filter(Boolean).join(', ');
          if (detectedLoc && !location) {
            setLocation(detectedLoc);
          }
          if (addr.city && !city) {
            setCity(addr.city);
          }
        }
      } catch (revErr) { }
      setAlertConfig({
        visible: true,
        type: 'success',
        title: '📍 GPS Location Detected',
        message: `Coordinates verified: ${lat.toFixed(5)}, ${lon.toFixed(5)}. Google Maps link created.`,
      });
    } catch (e: any) {
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'GPS Detection Failed',
        message: e?.message || 'Unable to fetch current GPS coordinates. Please enter manually.',
      });
    } finally {
      setDetectingGps(false);
    }
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Service Name Required',
        message: 'Please enter a name for your celebration service offering.',
      });
      return;
    }

    if (!description.trim()) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Description Required',
        message: 'Please provide a short description or list of inclusions.',
      });
      return;
    }

    if (!city.trim() || !location.trim()) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'City & Address Required',
        message: 'Please enter both City and Street Address / Area so customers can find you.',
      });
      return;
    }

    if (images.length === 0) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Real Photo Required 📸',
        message: 'Please upload at least 1 real photo from your gallery, camera, or paste an HTTPS image URL.',
      });
      return;
    }

    // Category-specific effective pricing calculation
    let effectivePricing = 0;
    let finalBaseHallPrice: number | undefined = undefined;
    let finalPricePerPlateVeg: number | undefined = undefined;
    let finalPricePerPlateNonVeg: number | undefined = undefined;
    let finalMinGuests = 1;
    let finalMaxGuests = 1000;

    if (catType === 'VENUE') {
      const parsedHall = baseHallPrice ? parseFloat(baseHallPrice) : 0;
      const parsedVeg = pricePerPlateVeg ? parseFloat(pricePerPlateVeg) : 0;
      const parsedNonVeg = pricePerPlateNonVeg ? parseFloat(pricePerPlateNonVeg) : 0;
      finalMinGuests = Math.max(1, parseInt(minGuests) || 50);
      finalMaxGuests = Math.max(finalMinGuests, parseInt(maxGuests) || 500);

      if (venueBookingMode === 'FULL_VENUE') {
        finalBaseHallPrice = parsedHall;
        finalPricePerPlateVeg = 0;
        finalPricePerPlateNonVeg = 0;
        effectivePricing = finalBaseHallPrice;
      } else if (venueBookingMode === 'PER_PLATE') {
        finalBaseHallPrice = hallIncludedWithPlates ? 0 : parsedHall;
        finalPricePerPlateVeg = parsedVeg;
        finalPricePerPlateNonVeg = parsedNonVeg;
        effectivePricing = (finalPricePerPlateVeg || finalPricePerPlateNonVeg) * finalMinGuests + finalBaseHallPrice;
      } else {
        finalBaseHallPrice = parsedHall;
        finalPricePerPlateVeg = parsedVeg;
        finalPricePerPlateNonVeg = parsedNonVeg;
        effectivePricing = finalBaseHallPrice > 0
          ? finalBaseHallPrice
          : (finalPricePerPlateVeg || finalPricePerPlateNonVeg) * finalMinGuests;
      }
    } else if (catType === 'RESTAURANT') {
      finalPricePerPlateVeg = restroPerHeadVeg ? parseFloat(restroPerHeadVeg) : 0;
      finalPricePerPlateNonVeg = restroPerHeadNonVeg ? parseFloat(restroPerHeadNonVeg) : 0;
      finalMinGuests = 1;
      finalMaxGuests = parseInt(restroSeatingCapacity) || 100;
      effectivePricing = restroMinBill ? parseFloat(restroMinBill) : 0;
      finalBaseHallPrice = 0;
    } else if (catType === 'CATERING') {
      finalPricePerPlateVeg = cateringVegPlate ? parseFloat(cateringVegPlate) : 0;
      finalPricePerPlateNonVeg = cateringNonVegPlate ? parseFloat(cateringNonVegPlate) : 0;
      finalMinGuests = Math.max(1, parseInt(cateringMinGuests) || 50);
      finalMaxGuests = Math.max(finalMinGuests, parseInt(cateringMaxGuests) || 2000);
      effectivePricing = (finalPricePerPlateVeg || finalPricePerPlateNonVeg) * finalMinGuests;
      finalBaseHallPrice = 0;
    } else if (catType === 'PHOTOGRAPHY') {
      effectivePricing = photoBasePrice ? parseFloat(photoBasePrice) : 0;
      finalBaseHallPrice = 0;
    } else if (catType === 'DJ_MUSIC') {
      effectivePricing = djBasePrice ? parseFloat(djBasePrice) : 0;
      finalBaseHallPrice = 0;
    } else if (catType === 'DECORATION') {
      effectivePricing = decorBasePrice ? parseFloat(decorBasePrice) : 0;
      finalBaseHallPrice = 0;
    } else if (catType === 'MAKEUP') {
      effectivePricing = makeupBridalPrice ? parseFloat(makeupBridalPrice) : 0;
      finalBaseHallPrice = 0;
    } else if (catType === 'PRIEST_PANDIT') {
      effectivePricing = panditDakshina ? parseFloat(panditDakshina) : 0;
      finalBaseHallPrice = 0;
    } else {
      effectivePricing = pricing ? parseFloat(pricing) : 0;
      finalBaseHallPrice = 0;
    }

    if (isNaN(effectivePricing) || effectivePricing <= 0) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Valid Pricing Required',
        message: 'Please provide a valid price amount for this service.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const session = await PartnerDatabase.getSession();
      const featureList = features
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);

      const citiesList = availableCities
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean);

      const parsedCelebPricing: Record<string, { baseHallPrice?: number; pricePerPlateVeg?: number; pricePerPlateNonVeg?: number }> = {};
      Object.entries(celebrationPricing).forEach(([k, v]) => {
        parsedCelebPricing[k] = {
          baseHallPrice: v.baseHallPrice ? parseFloat(v.baseHallPrice) : undefined,
          pricePerPlateVeg: v.pricePerPlateVeg ? parseFloat(v.pricePerPlateVeg) : undefined,
          pricePerPlateNonVeg: v.pricePerPlateNonVeg ? parseFloat(v.pricePerPlateNonVeg) : undefined,
        };
      });

      // Pack comprehensive category metadata into amenitiesPolicy
      const amenitiesPolicy: VenueAmenitiesPolicy = {
        categoryType: catType,
        subCategory: subCategory.trim() || undefined,
        tags: tagsList,
        features: featureList,
        // Venue Booking Mode
        venueBookingMode: catType === 'VENUE' ? venueBookingMode : undefined,
        hallIncludedWithPlates: catType === 'VENUE' ? hallIncludedWithPlates : undefined,
        // Venue
        parkingType: valetAvailable ? 'Valet & Dedicated Parking' : 'Dedicated Parking Lot',
        parkingCapacityCars: parseInt(parkingCars) || 100,
        parkingCapacityBikes: parseInt(parkingBikes) || 200,
        valetAvailable,
        centralAc,
        powerBackup,
        bridalRoomsCount: parseInt(bridalRooms) || 2,
        guestRoomsCount: parseInt(guestRooms) || 4,
        cateringPolicy,
        djPolicy,
        djCutoffTime,
        outsideDecoratorAllowed,
        cctvSecurity,

        // Restro & Dining
        restroSeatingCapacity: parseInt(restroSeatingCapacity) || 80,
        restroMinBill: parseFloat(restroMinBill) || 500,
        restroHasPrivateCabin,
        restroPrivateCabinCapacity: parseInt(restroPrivateCabinCapacity) || 25,
        restroHasAcDining,
        restroHasRooftop,
        restroHasOutdoorSeating,
        restroHasBarMocktail,
        restroHasDjSound,
        restroCuisines,

        // Catering
        cuisines: cateringCuisines,
        setupTypes: [
          cateringBuffetSetup ? 'Royal Buffet Setup' : '',
          cateringLiveTandoor ? 'Live Tandoor Counters' : '',
          cateringBoneChina ? 'Bone China Crockery' : '',
          cateringWaiters ? 'Uniformed Service Waiters' : '',
        ].filter(Boolean),
        minDiningGuests: finalMinGuests,

        // Photography
        deliverablesPhoto: {
          albumPages: parseInt(photoAlbumPages) || 40,
          has4kTeaser: photoHas4KTeaser,
          hasFullFilm: photoHasFullFilm,
          hasDrone: photoHasDrone,
          hasCandid: photoHasCandid,
          hasRawFiles: photoHasRawFiles,
        },
        teamSizePhoto: photoTeamSize,
        deliveryWeeksPhoto: parseInt(photoDeliveryWeeks) || 3,

        // DJ & Music
        soundSetupTier: djSoundTier,
        eventHoursDJ: parseInt(djIncludedHours) || 4,
        specialFxRates: {
          coldPyroPrice: parseFloat(djColdPyroPrice) || 4000,
          dryIcePrice: parseFloat(djDryIcePrice) || 5000,
          ledFloorPrice: parseFloat(djLedFloorPrice) || 12000,
          dholTeamPrice: parseFloat(djDholTeamPrice) || 5000,
        },

        // Decoration
        floralType: decorFloralType,
        stageDimensions: decorStageDimensions,
        hasCustomNeonSign: decorHasNeonSign,
        customNeonText: 'Personalized Couple Neon Sign',

        // Makeup
        makeupTechnique,
        isDoorstepAvailable: makeupDoorstepAvailable,
        familyMakeupRatePerPerson: parseFloat(makeupFamilyRatePerPerson) || 2500,

        // Priest / Pandit
        supportedCeremonies: panditCeremonies,
        hawanSamagriIncluded: panditHawanKitIncluded,
        hawanSamagriPrice: parseFloat(panditHawanKitPrice) || 2500,
        languagesTradition: panditLanguages,
      };

      const submittedCategory = category.trim().toUpperCase() || catType;
      const payload = {
        name: name.trim(),
        category: submittedCategory,
        subCategory: subCategory.trim() || undefined,
        tags: tagsList,
        description: description.trim(),
        pricing: effectivePricing,
        pricingUnit: catType === 'CATERING' ? 'PER_PLATE' : (catType === 'VENUE' ? 'PER_EVENT' : pricingUnit),
        pricingModel: catType === 'CATERING' ? 'PER_PERSON' : 'FIXED_PACKAGE',
        pricePerPlateVeg: finalPricePerPlateVeg,
        pricePerPlateNonVeg: finalPricePerPlateNonVeg,
        pricePerPlate: finalPricePerPlateVeg,
        baseHallPrice: finalBaseHallPrice,
        autoAccept,
        blackoutDates: blackoutDatesInput.split(',').map((d) => d.trim()).filter(Boolean),
        minGuests: finalMinGuests,
        maxGuests: finalMaxGuests,
        capacity: finalMaxGuests,
        city: city.trim() || 'Patna',
        availableCities: citiesList.length > 0 ? citiesList : [city.trim() || 'Patna'],
        location: location.trim() || city.trim() || 'Patna',
        mapUrl: mapUrl.trim() || (latitude && longitude ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : undefined),
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        features: featureList,
        packages,
        supportedCelebrations,
        celebrationPricing: parsedCelebPricing,
        amenitiesPolicy,
        addOnServices,
        images: images.length > 0 ? images : [],
      };

      if (!session?.token) {
        throw new Error('Your partner login session expired. Please sign in again before publishing.');
      }

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      const res = await fetch(`${PARTNER_API}/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || `Server rejected listing creation (HTTP ${res.status}).`);
      }

      const b = json.data;
      const savedService: PartnerServiceItem = {
        id: b.id,
        name: b.name || payload.name,
        description: b.description || payload.description,
        category: b.category || payload.category,
        subCategory: b.subCategory || payload.subCategory,
        pricing: b.pricing ?? payload.pricing,
        pricingUnit: b.pricingUnit || payload.pricingUnit,
        pricePerPlateVeg: payload.pricePerPlateVeg,
        pricePerPlateNonVeg: payload.pricePerPlateNonVeg,
        baseHallPrice: payload.baseHallPrice,
        minGuests: payload.minGuests,
        maxGuests: payload.maxGuests,
        availableCities: payload.availableCities,
        packages: payload.packages,
        capacity: b.capacity || payload.capacity,
        images: (b.images && b.images.length > 0) ? b.images : images,
        documents: b.documents || [],
        features: b.features || payload.features,
        tags: b.tags || payload.tags,
        location: b.location || payload.location,
        city: b.city || payload.city,
        availability: b.availability || 'AVAILABLE',
        status: b.status || 'PENDING',
        rating: b.rating || 5.0,
        totalBookings: b.totalBookings || 0,
        isActive: b.isActive ?? true,
        supportedCelebrations: b.supportedCelebrations || payload.supportedCelebrations,
        celebrationPricing: b.celebrationPricing || payload.celebrationPricing,
        amenitiesPolicy: b.amenitiesPolicy || payload.amenitiesPolicy,
        addOnServices: b.addOnServices || payload.addOnServices,
        createdAt: b.createdAt || new Date().toISOString(),
      };

      await PartnerDatabase.updateService(savedService);

      setSubmitting(false);
      setAlertConfig({
        visible: true,
        type: 'success',
        title: 'Service Created Successfully! 🎉',
        message: `Your ${submittedCategory} listing has been published for review on HappyLokam.`,
        onClose: () => router.back(),
      });
    } catch (err: any) {
      setSubmitting(false);
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Could not save service. Please try again.',
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#070a12" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Celebration Service</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Verification Notice */}
        <View style={styles.banner}>
          <FileCheck size={20} color="#60a5fa" />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>happylokam Support Verification Notice</Text>
            <Text style={styles.bannerText}>
              All newly listed services and packages are verified by our team within 24 hours to maintain 5-star quality.
            </Text>
          </View>
        </View>

        {/* 1-Tap Fast Presets */}
        <View style={styles.fastPresetsContainer}>
          <View style={styles.fastPresetsHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} color="#fbbf24" />
              <Text style={styles.fastPresetsTitle}>1-Tap Fast Presets</Text>
            </View>
            <View style={styles.fastPresetsBadge}>
              <Text style={styles.fastPresetsBadgeText}>1-TAP AUTOFILL</Text>
            </View>
          </View>
          <Text style={styles.fastPresetsSub}>
            Tap any preset below to autofill name, category, pricing, and all specs in 1 second:
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
            {FAST_PRESETS.map((p) => (
              <TouchableOpacity
                key={p.id}
                style={styles.fastPresetChip}
                onPress={() => applyFastPreset(p)}
                activeOpacity={0.8}
              >
                <Text style={styles.fastPresetChipIcon}>{p.icon}</Text>
                <Text style={styles.fastPresetChipText}>{p.title}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Step 1: Service Category, Sub-Category & Tags Classification */}
        <PartnerClassificationSection
          category={category}
          subCategory={subCategory}
          tags={tagsList}
          onCategoryChange={handleSelectCategory}
          onSubCategoryChange={setSubCategory}
          onTagsChange={setTagsList}
        />

        {/* Step 2: Service Title & Inclusions */}
        <Text style={styles.sectionHeader}>Service Name &amp; Inclusions *</Text>
        <Text style={styles.label}>Service Name *</Text>
        <TextInput
          style={styles.input}
          placeholder={
            catType === 'VENUE' ? 'e.g. Royal Rajwada Palace & Banquet' :
              catType === 'CATERING' ? 'e.g. Shahi Dawat Royal Gourmet Catering' :
                catType === 'PHOTOGRAPHY' ? 'e.g. Studio Memories 4K Wedding Cinema' :
                  catType === 'DJ_MUSIC' ? 'e.g. DJ Rock High-Bass Sounds & Cold Pyro' :
                    catType === 'DECORATION' ? 'e.g. Dream Floral Mandap & Luxury Decor' :
                      catType === 'MAKEUP' ? 'e.g. Glamour Studio HD Bridal Makeover' :
                        catType === 'PRIEST_PANDIT' ? 'e.g. Acharya Vedik Purohit & Vivah Sanskar' :
                          'e.g. Elite Celebration Service'
          }
          placeholderTextColor="#64748b"
          value={name}
          onChangeText={setName}
        />

        {/* Photos & Media Gallery */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
          <Text style={styles.sectionHeader}>Service Photos & Media *</Text>
          <View style={styles.photoCountBadge}>
            <Camera size={13} color="#38bdf8" />
            <Text style={styles.photoCountText}>{images.length} Photo{images.length > 1 ? 's' : ''}</Text>
          </View>
        </View>
        <Text style={styles.sectionSub}>Add authentic photos of your setup, portfolio & previous celebrations</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoThumbScroll}>
          {images.length === 0 ? (
            <View style={[styles.photoThumbCard, { width: 220, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, borderStyle: 'dashed', borderWidth: 1, borderColor: '#475569' }]}>
              <Camera size={22} color="#64748b" />
              <Text style={{ color: '#94a3b8', fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 6 }}>
                No photos added yet. Upload real venue/service photos below.
              </Text>
            </View>
          ) : (
            images.map((imgUri, idx) => (
              <View key={idx} style={styles.photoThumbCard}>
                <Image source={{ uri: resolvePhotoUri(imgUri) }} style={styles.photoThumbImg} />
                <TouchableOpacity
                  style={styles.photoDeleteBtn}
                  onPress={() => handleRemoveImage(idx)}
                  activeOpacity={0.8}
                >
                  <X size={12} color="#ffffff" />
                </TouchableOpacity>
                <View style={styles.photoIndexBadge}>
                  <Text style={styles.photoIndexText}>{idx + 1}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#1d4ed8',
              paddingVertical: 11,
              borderRadius: 12,
            }}
            onPress={() => handlePickPhoto('gallery')}
            disabled={uploadingPhoto}
            activeOpacity={0.85}
          >
            {uploadingPhoto ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <>
                <ImageIcon size={16} color="#ffffff" />
                <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '700' }}>Upload from Gallery</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#0f172a',
              borderWidth: 1,
              borderColor: '#38bdf8',
              paddingVertical: 11,
              borderRadius: 12,
            }}
            onPress={() => handlePickPhoto('camera')}
            disabled={uploadingPhoto}
            activeOpacity={0.85}
          >
            <Camera size={16} color="#38bdf8" />
            <Text style={{ color: '#38bdf8', fontSize: 12.5, fontWeight: '700' }}>Take Photo</Text>
          </TouchableOpacity>
        </View>

        {PHOTO_PRESETS.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
            {PHOTO_PRESETS.map((preset, pIdx) => {
              const isAdded = images.includes(preset.url);
              return (
                <TouchableOpacity
                  key={pIdx}
                  style={[styles.presetChip, isAdded && styles.presetChipActive]}
                  onPress={() => handleTogglePresetImage(preset.url)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.presetChipText, isAdded && styles.presetChipTextActive]}>
                    {isAdded ? `✓ ${preset.label}` : `+ ${preset.label}`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        <View style={styles.photoUrlInputRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginBottom: 0 }]}
            placeholder="Paste Photo URL (https://...)"
            placeholderTextColor="#64748b"
            value={customImageUrl}
            onChangeText={setCustomImageUrl}
            autoCapitalize="none"
          />
          <TouchableOpacity
            style={styles.addPhotoUrlBtn}
            onPress={handleAddCustomImage}
            activeOpacity={0.8}
          >
            <Plus size={16} color="#ffffff" />
            <Text style={styles.addPhotoUrlBtnText}>Add</Text>
          </TouchableOpacity>
        </View>

        {/* Supported Celebrations */}
        <Text style={styles.sectionHeader}>Supported Celebration Types *</Text>
        <Text style={styles.sectionSub}>Select the events where this service is applicable</Text>
        <View style={styles.celebrationGrid}>
          {CELEBRATION_TYPES.map((celeb) => {
            const isSelected = supportedCelebrations.includes(celeb.id);
            return (
              <TouchableOpacity
                key={celeb.id}
                style={[styles.celebChip, isSelected && styles.celebChipSelected]}
                onPress={() => handleToggleCelebration(celeb.id)}
                activeOpacity={0.75}
              >
                <Text style={[styles.celebChipText, isSelected && styles.celebChipTextSelected]}>
                  {celeb.label}
                </Text>
                {isSelected && <CheckCircle2 size={14} color="#38bdf8" style={{ marginLeft: 6 }} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Celebration Pricing Matrix Accordion */}
        <View style={{ marginTop: 14, marginBottom: 8 }}>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#1e293b',
              padding: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: showCelebPricingMatrix ? '#38bdf8' : '#334155',
            }}
            onPress={() => setShowCelebPricingMatrix(!showCelebPricingMatrix)}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Sparkles size={18} color="#38bdf8" />
              <View>
                <Text style={{ color: '#f8fafc', fontSize: 13, fontWeight: '700' }}>
                  Custom Rates by Celebration (Matrix)
                </Text>
                <Text style={{ color: '#94a3b8', fontSize: 11 }}>
                  Charge different base & plate rates for Weddings vs Birthdays
                </Text>
              </View>
            </View>
            {showCelebPricingMatrix ? <ChevronUp size={18} color="#94a3b8" /> : <ChevronDown size={18} color="#94a3b8" />}
          </TouchableOpacity>

          {showCelebPricingMatrix && (
            <View style={{ marginTop: 10, gap: 10 }}>
              {supportedCelebrations.map((celebId) => {
                const celebInfo = CELEBRATION_TYPES.find((c) => c.id === celebId);
                const pricing = celebrationPricing[celebId] || {};
                return (
                  <View key={celebId} style={{ backgroundColor: '#0f172a', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#334155' }}>
                    <Text style={{ color: '#38bdf8', fontSize: 12, fontWeight: '800', marginBottom: 8 }}>
                      {celebInfo?.label || celebId}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: '600', marginBottom: 4 }}>
                          Base Rate (₹)
                        </Text>
                        <TextInput
                          style={[styles.input, { height: 38, fontSize: 12 }]}
                          placeholder="25000"
                          placeholderTextColor="#475569"
                          keyboardType="numeric"
                          value={pricing.baseHallPrice || ''}
                          onChangeText={(v) => updateCelebPrice(celebId, 'baseHallPrice', v)}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: '600', marginBottom: 4 }}>
                          Veg Plate (₹)
                        </Text>
                        <TextInput
                          style={[styles.input, { height: 38, fontSize: 12 }]}
                          placeholder="750"
                          placeholderTextColor="#475569"
                          keyboardType="numeric"
                          value={pricing.pricePerPlateVeg || ''}
                          onChangeText={(v) => updateCelebPrice(celebId, 'pricePerPlateVeg', v)}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#94a3b8', fontSize: 10, fontWeight: '600', marginBottom: 4 }}>
                          Non-Veg (₹)
                        </Text>
                        <TextInput
                          style={[styles.input, { height: 38, fontSize: 12 }]}
                          placeholder="1050"
                          placeholderTextColor="#475569"
                          keyboardType="numeric"
                          value={pricing.pricePerPlateNonVeg || ''}
                          onChangeText={(v) => updateCelebPrice(celebId, 'pricePerPlateNonVeg', v)}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* ==================================================== */}
        {/* CATEGORY SPECIFIC FORM SECTIONS                      */}
        {/* ==================================================== */}

        {/* --- 1. VENUE FORM --- */}
        {catType === 'VENUE' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Building2 size={18} color="#38bdf8" />
              <Text style={styles.categoryCardTitle}>Banquet & Venue Booking Mode & Rates</Text>
            </View>

            <Text style={styles.label}>How Can Customers Book This Venue? *</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {([
                { id: 'PER_PLATE', label: '🍽️ Per Plate', sub: 'Per-plate rate' },
                { id: 'FULL_VENUE', label: '🏛️ Full Venue', sub: 'Hall/day only' },
                { id: 'BOTH', label: '⚡ Both Modes', sub: 'Customer picks' },
              ] as const).map((m) => {
                const active = venueBookingMode === m.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    onPress={() => {
                      setVenueBookingMode(m.id);
                      if (m.id === 'PER_PLATE') setHallIncludedWithPlates(true);
                    }}
                    style={[
                      styles.toggleChip,
                      {
                        flex: 1,
                        flexDirection: 'column',
                        alignItems: 'center',
                        paddingVertical: 10,
                        borderRadius: 12,
                      },
                      active && styles.toggleChipActive,
                    ]}
                  >
                    <Text style={[styles.toggleChipText, active && styles.toggleChipTextActive]}>{m.label}</Text>
                    <Text style={{ fontSize: 9.5, color: active ? '#bae6fd' : '#64748b', marginTop: 2 }}>{m.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {venueBookingMode !== 'FULL_VENUE' && (
              <TouchableOpacity
                style={[styles.toggleChip, { marginBottom: 12, alignSelf: 'flex-start' }, hallIncludedWithPlates && styles.toggleChipActive]}
                onPress={() => setHallIncludedWithPlates(!hallIncludedWithPlates)}
              >
                <Text style={[styles.toggleChipText, hallIncludedWithPlates && styles.toggleChipTextActive]}>
                  {hallIncludedWithPlates ? '✓ Hall Included FREE with Per-Plate Booking' : '+ Hall Rental Charged Extra with Plates'}
                </Text>
              </TouchableOpacity>
            )}

            <View style={styles.row}>
              {(venueBookingMode !== 'PER_PLATE' || !hallIncludedWithPlates) && (
                <View style={{ flex: 1, marginRight: 10 }}>
                  <Text style={styles.label}>
                    {venueBookingMode === 'FULL_VENUE' ? 'Full Venue Rental (₹/day) *' : 'Base Hall Rental (₹)'}
                  </Text>
                  <TextInput
                    style={styles.input}
                    placeholder={venueBookingMode === 'FULL_VENUE' ? 'e.g. 50000' : 'e.g. 25000'}
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    value={baseHallPrice}
                    onChangeText={setBaseHallPrice}
                  />
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Max Guest Capacity *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 500"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={maxGuests}
                  onChangeText={(val) => {
                    setMaxGuests(val);
                    setCapacity(val);
                  }}
                />
              </View>
            </View>

            {venueBookingMode !== 'FULL_VENUE' && (
              <View style={[styles.row, { marginTop: 10 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: '#4ade80' }]}>🟢 Veg Plate Cost (₹) *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 750"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    value={pricePerPlateVeg}
                    onChangeText={setPricePerPlateVeg}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[styles.label, { color: '#f87171' }]}>🔴 Non-Veg Plate Cost (₹)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. 1050"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    value={pricePerPlateNonVeg}
                    onChangeText={setPricePerPlateNonVeg}
                  />
                </View>
              </View>
            )}

            {/* Venue Amenities */}
            <Text style={[styles.label, { marginTop: 16 }]}>Venue Amenities & Parking</Text>
            <View style={styles.toggleChipsWrap}>
              <TouchableOpacity
                style={[styles.toggleChip, centralAc && styles.toggleChipActive]}
                onPress={() => setCentralAc(!centralAc)}
              >
                <Wind size={13} color={centralAc ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, centralAc && styles.toggleChipTextActive]}>
                  AC Hall {centralAc ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, valetAvailable && styles.toggleChipActive]}
                onPress={() => setValetAvailable(!valetAvailable)}
              >
                <Car size={13} color={valetAvailable ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, valetAvailable && styles.toggleChipTextActive]}>
                  Valet Parking {valetAvailable ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, cctvSecurity && styles.toggleChipActive]}
                onPress={() => setCctvSecurity(!cctvSecurity)}
              >
                <ShieldCheck size={13} color={cctvSecurity ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, cctvSecurity && styles.toggleChipTextActive]}>
                  CCTV Security {cctvSecurity ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, outsideDecoratorAllowed && styles.toggleChipActive]}
                onPress={() => setOutsideDecoratorAllowed(!outsideDecoratorAllowed)}
              >
                <Sparkles size={13} color={outsideDecoratorAllowed ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, outsideDecoratorAllowed && styles.toggleChipTextActive]}>
                  Outside Decorator {outsideDecoratorAllowed ? '✓' : ''}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.row, { marginTop: 12 }]}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <Text style={styles.label}>Bridal Dressing Rooms</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={bridalRooms}
                  onChangeText={setBridalRooms}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <Text style={styles.label}>Guest Accommodation Rooms</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 4"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={guestRooms}
                  onChangeText={setGuestRooms}
                />
              </View>
            </View>

            <View style={[styles.row, { marginTop: 10 }]}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <Text style={styles.label}>Car Parking Spots</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 100"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={parkingCars}
                  onChangeText={setParkingCars}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <Text style={styles.label}>DJ Music Cutoff Time</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 11:00 PM"
                  placeholderTextColor="#64748b"
                  value={djCutoffTime}
                  onChangeText={setDjCutoffTime}
                />
              </View>
            </View>
          </View>
        )}

        {/* --- 1.5 RESTRO & DINING FORM --- */}
        {catType === 'RESTAURANT' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Utensils size={18} color="#f43f5e" />
              <Text style={styles.categoryCardTitle}>Restro, Cafe & Lounge Specifications</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Dine-in Seating Capacity *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 80"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={restroSeatingCapacity}
                  onChangeText={(val) => {
                    setRestroSeatingCapacity(val);
                    setCapacity(val);
                    setMaxGuests(val);
                  }}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Min Table/Bill Spend (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 500"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={restroMinBill}
                  onChangeText={setRestroMinBill}
                />
              </View>
            </View>

            <View style={[styles.row, { marginTop: 10 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: '#4ade80' }]}>🟢 Veg Party Rate/Head (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 450"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={restroPerHeadVeg}
                  onChangeText={setRestroPerHeadVeg}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.label, { color: '#f87171' }]}>🔴 Non-Veg Rate/Head (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 650"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={restroPerHeadNonVeg}
                  onChangeText={setRestroPerHeadNonVeg}
                />
              </View>
            </View>

            {/* Toggles */}
            <View style={[styles.toggleRow, { marginTop: 14 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Private Party Cabin / Room</Text>
                <Text style={styles.toggleSub}>Sound-isolated space for celebrations & birthdays</Text>
              </View>
              <TouchableOpacity
                style={[styles.switchBtn, restroHasPrivateCabin && styles.switchBtnActive]}
                onPress={() => setRestroHasPrivateCabin(!restroHasPrivateCabin)}
              >
                <Text style={styles.switchBtnText}>{restroHasPrivateCabin ? 'YES' : 'NO'}</Text>
              </TouchableOpacity>
            </View>

            {restroHasPrivateCabin && (
              <View style={{ marginTop: 8 }}>
                <Text style={styles.label}>Private Cabin Guest Capacity</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 25"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={restroPrivateCabinCapacity}
                  onChangeText={setRestroPrivateCabinCapacity}
                />
              </View>
            )}

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>AC Dining Hall</Text>
                <Text style={styles.toggleSub}>Centralized or high-tonnage climate control</Text>
              </View>
              <TouchableOpacity
                style={[styles.switchBtn, restroHasAcDining && styles.switchBtnActive]}
                onPress={() => setRestroHasAcDining(!restroHasAcDining)}
              >
                <Text style={styles.switchBtnText}>{restroHasAcDining ? 'YES' : 'NO'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Rooftop / Open Sky Seating</Text>
                <Text style={styles.toggleSub}>Panoramic sunset & starry night terrace dining</Text>
              </View>
              <TouchableOpacity
                style={[styles.switchBtn, restroHasRooftop && styles.switchBtnActive]}
                onPress={() => setRestroHasRooftop(!restroHasRooftop)}
              >
                <Text style={styles.switchBtnText}>{restroHasRooftop ? 'YES' : 'NO'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Mocktail / Beverage Bar Counter</Text>
                <Text style={styles.toggleSub}>Serving mojitos, fresh juices, shakes & craft drinks</Text>
              </View>
              <TouchableOpacity
                style={[styles.switchBtn, restroHasBarMocktail && styles.switchBtnActive]}
                onPress={() => setRestroHasBarMocktail(!restroHasBarMocktail)}
              >
                <Text style={styles.switchBtnText}>{restroHasBarMocktail ? 'YES' : 'NO'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>In-House DJ / Background Sound</Text>
                <Text style={styles.toggleSub}>High quality sound system for music & parties</Text>
              </View>
              <TouchableOpacity
                style={[styles.switchBtn, restroHasDjSound && styles.switchBtnActive]}
                onPress={() => setRestroHasDjSound(!restroHasDjSound)}
              >
                <Text style={styles.switchBtnText}>{restroHasDjSound ? 'YES' : 'NO'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Cuisines & Dining Speciality</Text>
            <View style={styles.toggleChipsWrap}>
              {['North Indian', 'Chinese', 'Italian & Continental', 'Fast Food & Shakes', 'Mughlai', 'South Indian', 'Bakery & Desserts'].map((c) => {
                const isSelected = restroCuisines.includes(c);
                return (
                  <TouchableOpacity
                    key={c}
                    style={[styles.toggleChip, isSelected && styles.toggleChipActive]}
                    onPress={() => {
                      if (isSelected) {
                        if (restroCuisines.length > 1) {
                          setRestroCuisines(restroCuisines.filter((x) => x !== c));
                        }
                      } else {
                        setRestroCuisines([...restroCuisines, c]);
                      }
                    }}
                  >
                    <Text style={[styles.toggleChipText, isSelected && styles.toggleChipTextActive]}>
                      {isSelected ? '✓ ' : '+ '}
                      {c}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* --- 2. CATERING FORM --- */}
        {catType === 'CATERING' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Utensils size={18} color="#f59e0b" />
              <Text style={styles.categoryCardTitle}>Catering & Food Per-Plate Pricing</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: '#4ade80' }]}>🟢 Veg Plate Cost (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 650"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={cateringVegPlate}
                  onChangeText={setCateringVegPlate}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.label, { color: '#f87171' }]}>🔴 Non-Veg Plate Cost (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 850"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={cateringNonVegPlate}
                  onChangeText={setCateringNonVegPlate}
                />
              </View>
            </View>

            <View style={[styles.row, { marginTop: 10 }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Minimum Order Guests *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 50"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={cateringMinGuests}
                  onChangeText={setCateringMinGuests}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Max Serving Capacity</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={cateringMaxGuests}
                  onChangeText={setCateringMaxGuests}
                />
              </View>
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Cuisines & Dining Arrangements</Text>
            <View style={styles.toggleChipsWrap}>
              {['North Indian', 'South Indian', 'Mughlai', 'Live Chaat', 'Chinese', 'Continental', 'Desserts'].map((cuisine) => {
                const isSelected = cateringCuisines.includes(cuisine);
                return (
                  <TouchableOpacity
                    key={cuisine}
                    style={[styles.toggleChip, isSelected && styles.toggleChipActive]}
                    onPress={() => {
                      if (isSelected) {
                        setCateringCuisines(cateringCuisines.filter((c) => c !== cuisine));
                      } else {
                        setCateringCuisines([...cateringCuisines, cuisine]);
                      }
                    }}
                  >
                    <Text style={[styles.toggleChipText, isSelected && styles.toggleChipTextActive]}>
                      {cuisine} {isSelected ? '✓' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Catering Inclusions & Setup</Text>
            <View style={styles.toggleChipsWrap}>
              <TouchableOpacity
                style={[styles.toggleChip, cateringBuffetSetup && styles.toggleChipActive]}
                onPress={() => setCateringBuffetSetup(!cateringBuffetSetup)}
              >
                <Text style={[styles.toggleChipText, cateringBuffetSetup && styles.toggleChipTextActive]}>
                  Buffet Display Setup {cateringBuffetSetup ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, cateringBoneChina && styles.toggleChipActive]}
                onPress={() => setCateringBoneChina(!cateringBoneChina)}
              >
                <Text style={[styles.toggleChipText, cateringBoneChina && styles.toggleChipTextActive]}>
                  Bone China Crockery & Cutlery {cateringBoneChina ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, cateringWaiters && styles.toggleChipActive]}
                onPress={() => setCateringWaiters(!cateringWaiters)}
              >
                <Text style={[styles.toggleChipText, cateringWaiters && styles.toggleChipTextActive]}>
                  Uniformed Service Staff {cateringWaiters ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, cateringLiveTandoor && styles.toggleChipActive]}
                onPress={() => setCateringLiveTandoor(!cateringLiveTandoor)}
              >
                <Text style={[styles.toggleChipText, cateringLiveTandoor && styles.toggleChipTextActive]}>
                  Live Tandoor Station {cateringLiveTandoor ? '✓' : ''}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* --- 3. PHOTOGRAPHY FORM --- */}
        {catType === 'PHOTOGRAPHY' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Camera size={18} color="#38bdf8" />
              <Text style={styles.categoryCardTitle}>Photography & Cinema Package</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Base Package Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 35000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={photoBasePrice}
                  onChangeText={setPhotoBasePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Delivery Timeline</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 3 Weeks"
                  placeholderTextColor="#64748b"
                  value={photoDeliveryWeeks}
                  onChangeText={setPhotoDeliveryWeeks}
                />
              </View>
            </View>

            <Text style={styles.label}>Camera Crew & Team Size</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 2 Photographers + 1 Cinematographer + 1 Drone Pilot"
              placeholderTextColor="#64748b"
              value={photoTeamSize}
              onChangeText={setPhotoTeamSize}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Included Deliverables</Text>
            <View style={styles.toggleChipsWrap}>
              <TouchableOpacity
                style={[styles.toggleChip, photoHas4KTeaser && styles.toggleChipActive]}
                onPress={() => setPhotoHas4KTeaser(!photoHas4KTeaser)}
              >
                <Video size={13} color={photoHas4KTeaser ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, photoHas4KTeaser && styles.toggleChipTextActive]}>
                  4K Cinematic Teaser {photoHas4KTeaser ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, photoHasDrone && styles.toggleChipActive]}
                onPress={() => setPhotoHasDrone(!photoHasDrone)}
              >
                <Sparkles size={13} color={photoHasDrone ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, photoHasDrone && styles.toggleChipTextActive]}>
                  Drone Aerial 4K {photoHasDrone ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, photoHasFullFilm && styles.toggleChipActive]}
                onPress={() => setPhotoHasFullFilm(!photoHasFullFilm)}
              >
                <Video size={13} color={photoHasFullFilm ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, photoHasFullFilm && styles.toggleChipTextActive]}>
                  Full Length Film {photoHasFullFilm ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, photoHasCandid && styles.toggleChipActive]}
                onPress={() => setPhotoHasCandid(!photoHasCandid)}
              >
                <Camera size={13} color={photoHasCandid ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, photoHasCandid && styles.toggleChipTextActive]}>
                  Candid Photography {photoHasCandid ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, photoHasRawFiles && styles.toggleChipActive]}
                onPress={() => setPhotoHasRawFiles(!photoHasRawFiles)}
              >
                <FileCheck size={13} color={photoHasRawFiles ? '#38bdf8' : '#94a3b8'} />
                <Text style={[styles.toggleChipText, photoHasRawFiles && styles.toggleChipTextActive]}>
                  All Raw Files on Drive {photoHasRawFiles ? '✓' : ''}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { marginTop: 12 }]}>Traditional Photo Album Details</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 40 Sheets (80 Pages) Premium Hardbound"
              placeholderTextColor="#64748b"
              value={photoAlbumPages}
              onChangeText={setPhotoAlbumPages}
            />
          </View>
        )}

        {/* --- 4. DJ & MUSIC FORM --- */}
        {catType === 'DJ_MUSIC' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Music size={18} color="#ec4899" />
              <Text style={styles.categoryCardTitle}>DJ & High-Bass Sound Setup</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Base DJ & Sound Setup (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 15000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={djBasePrice}
                  onChangeText={setDjBasePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Included Hours</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 4 Hours"
                  placeholderTextColor="#64748b"
                  value={djIncludedHours}
                  onChangeText={setDjIncludedHours}
                />
              </View>
            </View>

            <Text style={styles.label}>Sound Setup Tier & Hardware</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Grand Banquet Setup (Dual Tops + Dual Subs + 2 Mics)"
              placeholderTextColor="#64748b"
              value={djSoundTier}
              onChangeText={setDjSoundTier}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Special Effects & Entry Add-ons (Prices)</Text>
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <Text style={styles.microLabel}>Cold Pyro Entry (₹)</Text>
                <TextInput
                  style={styles.microInput}
                  placeholder="4000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={djColdPyroPrice}
                  onChangeText={setDjColdPyroPrice}
                />
              </View>
              <View style={{ flex: 1, marginHorizontal: 3 }}>
                <Text style={styles.microLabel}>Dry Ice Cloud Fog (₹)</Text>
                <TextInput
                  style={styles.microInput}
                  placeholder="5000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={djDryIcePrice}
                  onChangeText={setDjDryIcePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <Text style={styles.microLabel}>Live Dhol Duo (₹)</Text>
                <TextInput
                  style={styles.microInput}
                  placeholder="5000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={djDholTeamPrice}
                  onChangeText={setDjDholTeamPrice}
                />
              </View>
            </View>
          </View>
        )}

        {/* --- 5. DECORATION FORM --- */}
        {catType === 'DECORATION' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Flower2 size={18} color="#a855f7" />
              <Text style={styles.categoryCardTitle}>Stage & Floral Decor Setup</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Base Decor Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 25000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={decorBasePrice}
                  onChangeText={setDecorBasePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Floral Type</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Fresh Exotic Flowers"
                  placeholderTextColor="#64748b"
                  value={decorFloralType}
                  onChangeText={setDecorFloralType}
                />
              </View>
            </View>

            <Text style={styles.label}>Stage / Backdrop Dimensions</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 24 ft × 12 ft Grand Stage Backdrop"
              placeholderTextColor="#64748b"
              value={decorStageDimensions}
              onChangeText={setDecorStageDimensions}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Included Decor Elements</Text>
            <View style={styles.toggleChipsWrap}>
              <TouchableOpacity
                style={[styles.toggleChip, decorIncludesEntranceArch && styles.toggleChipActive]}
                onPress={() => setDecorIncludesEntranceArch(!decorIncludesEntranceArch)}
              >
                <Text style={[styles.toggleChipText, decorIncludesEntranceArch && styles.toggleChipTextActive]}>
                  Floral Entrance Arch {decorIncludesEntranceArch ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, decorIncludesAmbientTruss && styles.toggleChipActive]}
                onPress={() => setDecorIncludesAmbientTruss(!decorIncludesAmbientTruss)}
              >
                <Text style={[styles.toggleChipText, decorIncludesAmbientTruss && styles.toggleChipTextActive]}>
                  Warm Ambient Truss Lights {decorIncludesAmbientTruss ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, decorIncludesCoupleSofa && styles.toggleChipActive]}
                onPress={() => setDecorIncludesCoupleSofa(!decorIncludesCoupleSofa)}
              >
                <Text style={[styles.toggleChipText, decorIncludesCoupleSofa && styles.toggleChipTextActive]}>
                  Couple Royal Sofa Set {decorIncludesCoupleSofa ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, decorHasNeonSign && styles.toggleChipActive]}
                onPress={() => setDecorHasNeonSign(!decorHasNeonSign)}
              >
                <Text style={[styles.toggleChipText, decorHasNeonSign && styles.toggleChipTextActive]}>
                  Custom Couple Neon Sign {decorHasNeonSign ? '✓' : ''}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* --- 6. MAKEUP & MEHENDI FORM --- */}
        {catType === 'MAKEUP' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Palette size={18} color="#f43f5e" />
              <Text style={styles.categoryCardTitle}>Bridal Makeup & Styling Setup</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Bridal Package Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 15000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={makeupBridalPrice}
                  onChangeText={setMakeupBridalPrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Family Party Makeup / Person (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2500"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={makeupFamilyRatePerPerson}
                  onChangeText={setMakeupFamilyRatePerPerson}
                />
              </View>
            </View>

            <Text style={styles.label}>Makeup Technique / Style</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. HD Bridal Makeup / Luxury Airbrush"
              placeholderTextColor="#64748b"
              value={makeupTechnique}
              onChangeText={setMakeupTechnique}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Inclusions & Visit Policy</Text>
            <View style={styles.toggleChipsWrap}>
              <TouchableOpacity
                style={[styles.toggleChip, makeupDoorstepAvailable && styles.toggleChipActive]}
                onPress={() => setMakeupDoorstepAvailable(!makeupDoorstepAvailable)}
              >
                <Text style={[styles.toggleChipText, makeupDoorstepAvailable && styles.toggleChipTextActive]}>
                  Doorstep / Venue Visit {makeupDoorstepAvailable ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, makeupIncludesHairstyling && styles.toggleChipActive]}
                onPress={() => setMakeupIncludesHairstyling(!makeupIncludesHairstyling)}
              >
                <Text style={[styles.toggleChipText, makeupIncludesHairstyling && styles.toggleChipTextActive]}>
                  Professional Hair Styling {makeupIncludesHairstyling ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, makeupIncludesDraping && styles.toggleChipActive]}
                onPress={() => setMakeupIncludesDraping(!makeupIncludesDraping)}
              >
                <Text style={[styles.toggleChipText, makeupIncludesDraping && styles.toggleChipTextActive]}>
                  Saree / Lehenga Draping {makeupIncludesDraping ? '✓' : ''}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleChip, makeupIncludesLenses && styles.toggleChipActive]}
                onPress={() => setMakeupIncludesLenses(!makeupIncludesLenses)}
              >
                <Text style={[styles.toggleChipText, makeupIncludesLenses && styles.toggleChipTextActive]}>
                  Eyelashes & Nails Included {makeupIncludesLenses ? '✓' : ''}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* --- 7. PRIEST & PANDIT FORM --- */}
        {catType === 'PRIEST_PANDIT' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Flame size={18} color="#f97316" />
              <Text style={styles.categoryCardTitle}>Vedic Priest & Ceremony Setup</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Dakshina / Ceremony Fee (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 5100"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={panditDakshina}
                  onChangeText={setPanditDakshina}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Hawan Kit Add-on (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 2500"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={panditHawanKitPrice}
                  onChangeText={setPanditHawanKitPrice}
                />
              </View>
            </View>

            <Text style={styles.label}>Languages & Vedic Traditions</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Hindi & Sanskrit (Vedic Sanatan Vidhi)"
              placeholderTextColor="#64748b"
              value={panditLanguages}
              onChangeText={setPanditLanguages}
            />

            <Text style={[styles.label, { marginTop: 14 }]}>Supported Vedic Ceremonies</Text>
            <View style={styles.toggleChipsWrap}>
              {['Vivah Sanskar (Wedding)', 'Satyanarayan Katha', 'Griha Pravesh', 'Engagement / Roka', 'Namkaran Sanskar'].map((ceremony) => {
                const isSelected = panditCeremonies.includes(ceremony);
                return (
                  <TouchableOpacity
                    key={ceremony}
                    style={[styles.toggleChip, isSelected && styles.toggleChipActive]}
                    onPress={() => {
                      if (isSelected) {
                        setPanditCeremonies(panditCeremonies.filter((c) => c !== ceremony));
                      } else {
                        setPanditCeremonies([...panditCeremonies, ceremony]);
                      }
                    }}
                  >
                    <Text style={[styles.toggleChipText, isSelected && styles.toggleChipTextActive]}>
                      {ceremony} {isSelected ? '✓' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[styles.toggleChip, { marginTop: 12 }, panditHawanKitIncluded && styles.toggleChipActive]}
              onPress={() => setPanditHawanKitIncluded(!panditHawanKitIncluded)}
            >
              <Text style={[styles.toggleChipText, panditHawanKitIncluded && styles.toggleChipTextActive]}>
                Panditji Brings Pure Ghee Hawan Kit (+₹{panditHawanKitPrice}) {panditHawanKitIncluded ? '✓' : ''}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* --- 8. OTHER GENERIC SERVICE FORM --- */}
        {catType === 'OTHER' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Sparkles size={18} color="#38bdf8" />
              <Text style={styles.categoryCardTitle}>General Service Pricing</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Base Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. 10000"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                  value={pricing}
                  onChangeText={setPricing}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Billing Unit</Text>
                <TextInput
                  style={styles.input}
                  placeholder="PER_EVENT"
                  placeholderTextColor="#64748b"
                  value={pricingUnit}
                  onChangeText={setPricingUnit}
                />
              </View>
            </View>
          </View>
        )}

        {/* ==================================================== */}
        {/* LOCATION & GPS COORDINATES                           */}
        {/* ==================================================== */}
        <Text style={styles.sectionHeader}>Service Location & GPS Coordinates *</Text>
        <Text style={styles.sectionSub}>Powers user map view and driving directions</Text>

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Text style={styles.label}>Primary City *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Patna"
              placeholderTextColor="#64748b"
              value={city}
              onChangeText={setCity}
            />
          </View>
          <View style={{ flex: 1.3, marginLeft: 6 }}>
            <Text style={styles.label}>Locality / Street Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Bailey Road, Danapur"
              placeholderTextColor="#64748b"
              value={location}
              onChangeText={setLocation}
            />
          </View>
        </View>

        <Text style={styles.label}>Available Coverage Cities (Where you serve)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Patna, Danapur, Hajipur, Muzaffarpur"
          placeholderTextColor="#64748b"
          value={availableCities}
          onChangeText={setAvailableCities}
        />

        <TouchableOpacity
          style={styles.gpsDetectBtn}
          onPress={handleDetectGps}
          disabled={detectingGps}
          activeOpacity={0.85}
        >
          <Navigation size={16} color="#ffffff" />
          {detectingGps ? (
            <ActivityIndicator size="small" color="#ffffff" style={{ marginLeft: 8 }} />
          ) : (
            <Text style={styles.gpsDetectBtnText}>📍 Auto-Detect Current GPS Coordinates</Text>
          )}
        </TouchableOpacity>

        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Text style={styles.label}>Latitude</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 25.6093"
              placeholderTextColor="#64748b"
              value={latitude}
              onChangeText={setLatitude}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1, marginLeft: 6 }}>
            <Text style={styles.label}>Longitude</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 85.1235"
              placeholderTextColor="#64748b"
              value={longitude}
              onChangeText={setLongitude}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* ==================================================== */}
        {/* CUSTOM ADD-ON SERVICES                               */}
        {/* ==================================================== */}
        <View style={styles.packageHeaderRow}>
          <View>
            <Text style={styles.sectionHeader}>Category Add-on Services</Text>
            <Text style={styles.sectionSub}>Optional extras customers can book with this service</Text>
          </View>
          <TouchableOpacity
            style={styles.addPkgBtn}
            onPress={() => setShowAddonForm(!showAddonForm)}
            activeOpacity={0.8}
          >
            <Plus size={14} color="#38bdf8" />
            <Text style={styles.addPkgBtnText}>{showAddonForm ? 'Close' : 'Add Add-on'}</Text>
          </TouchableOpacity>
        </View>

        {addOnServices.map((addon) => (
          <View key={addon.id} style={styles.packageCard}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Sparkles size={16} color="#38bdf8" />
                <Text style={styles.pkgTitle}>{addon.name}</Text>
              </View>
              <Text style={styles.pkgSub}>💰 +₹{addon.price.toLocaleString('en-IN')}</Text>
              {addon.description ? <Text style={styles.pkgDescText}>{addon.description}</Text> : null}
            </View>
            <TouchableOpacity onPress={() => handleRemoveAddon(addon.id)} style={styles.removePkgBtn}>
              <Trash2 size={16} color="#f43f5e" />
            </TouchableOpacity>
          </View>
        ))}

        {showAddonForm && (
          <View style={styles.newPkgBox}>
            <Text style={styles.newPkgTitle}>New Custom Add-on</Text>
            <TextInput
              style={styles.input}
              placeholder="Add-on Name"
              placeholderTextColor="#64748b"
              value={addonName}
              onChangeText={setAddonName}
            />
            <TextInput
              style={[styles.input, { marginTop: 8 }]}
              placeholder="Price (₹)"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
              value={addonPrice}
              onChangeText={setAddonPrice}
            />
            <TextInput
              style={[styles.input, { marginTop: 8 }]}
              placeholder="Short Description"
              placeholderTextColor="#64748b"
              value={addonDesc}
              onChangeText={setAddonDesc}
            />
            <TouchableOpacity style={styles.savePkgBtn} onPress={handleAddAddon} activeOpacity={0.85}>
              <Text style={styles.savePkgBtnText}>Save Add-on ✨</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Detailed Description */}
        <Text style={styles.sectionHeader}>Service Inclusions & Description *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Describe your service in detail: what is included, team members, equipment, setup times..."
          placeholderTextColor="#64748b"
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
        />

        {/* Blackout Dates & Auto-Accept */}
        <Text style={styles.label}>Unavailable / Blackout Dates</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 2026-11-25, 2026-12-05"
          placeholderTextColor="#64748b"
          value={blackoutDatesInput}
          onChangeText={setBlackoutDatesInput}
        />

        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: autoAccept ? '#064e3b' : '#1e293b',
            borderWidth: 1.5,
            borderColor: autoAccept ? '#10b981' : '#334155',
            padding: 14,
            borderRadius: 14,
            marginTop: 14,
            marginBottom: 20,
          }}
          onPress={() => setAutoAccept(!autoAccept)}
          activeOpacity={0.8}
        >
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: '#ffffff' }}>
              {autoAccept ? '⚡ Instant Auto-Accept Enabled' : '⏳ Manual Review Mode'}
            </Text>
            <Text style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
              {autoAccept
                ? 'Paid reservations are confirmed immediately with live notification.'
                : 'Customer payment is held for 24h partner approval.'}
            </Text>
          </View>
          <View
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 8,
              backgroundColor: autoAccept ? '#10b981' : '#64748b',
            }}
          >
            <Text style={{ fontSize: 11, fontWeight: '800', color: '#ffffff' }}>
              {autoAccept ? 'INSTANT' : 'MANUAL'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.submitBtn}
          activeOpacity={0.85}
          disabled={submitting}
          onPress={handleSubmit}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitBtnText}>Submit Service for Verification 🚀</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Alert Component */}
      <CustomAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onClose={() => {
          setAlertConfig((prev) => ({ ...prev, visible: false }));
          if (alertConfig.onClose) alertConfig.onClose();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070a12' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#121927',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#ffffff' },
  scroll: { paddingHorizontal: 16, paddingBottom: 40 },
  banner: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#0a1628',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    marginTop: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  bannerTitle: { fontSize: 13, fontWeight: '700', color: '#93c5fd' },
  bannerText: { fontSize: 11, color: '#64748b', marginTop: 2, lineHeight: 15 },
  fastPresetsContainer: {
    backgroundColor: '#0c1729',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    marginBottom: 16,
  },
  fastPresetsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  fastPresetsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#f8fafc',
  },
  fastPresetsBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  fastPresetsBadgeText: {
    color: '#000000',
    fontSize: 9,
    fontWeight: '900',
  },
  fastPresetsSub: {
    fontSize: 11,
    color: '#94a3b8',
    lineHeight: 15,
  },
  fastPresetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#112240',
    borderWidth: 1,
    borderColor: '#1d4ed8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
  },
  fastPresetChipIcon: {
    fontSize: 14,
  },
  fastPresetChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#e2e8f0',
  },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: '#f8fafc', marginTop: 18, marginBottom: 4 },
  sectionSub: { fontSize: 12, color: '#64748b', marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '700', color: '#94a3b8', marginBottom: 6, marginTop: 12 },
  hintText: { fontSize: 11, color: '#64748b', marginTop: 4, fontStyle: 'italic' },
  input: {
    backgroundColor: '#0d1117',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '600',
    borderWidth: 1,
    borderColor: '#1c2438',
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  catScroll: { marginBottom: 8 },
  catCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#0d1117',
    borderWidth: 1.5,
    borderColor: '#1e293b',
    marginRight: 10,
    minWidth: 160,
  },
  catCardActive: { backgroundColor: '#0f2942', borderColor: '#38bdf8' },
  catCardTitle: { fontSize: 13, fontWeight: '700', color: '#94a3b8' },
  catCardTitleActive: { color: '#38bdf8', fontWeight: '800' },
  catCardDesc: { fontSize: 10, color: '#64748b', marginTop: 3 },
  catCardDescActive: { color: '#bae6fd' },
  catActiveBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#0284c7',
    borderRadius: 10,
    padding: 2,
  },
  celebrationGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4, marginBottom: 12 },
  celebChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0d1117',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  celebChipSelected: {
    backgroundColor: '#0b192e',
    borderColor: '#38bdf8',
  },
  celebChipText: { fontSize: 12, fontWeight: '600', color: '#94a3b8' },
  celebChipTextSelected: { color: '#38bdf8', fontWeight: '700' },
  categoryCard: {
    backgroundColor: '#0b1526',
    borderWidth: 1.5,
    borderColor: '#1e3a8a',
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    marginBottom: 8,
  },
  categoryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    paddingBottom: 10,
    marginBottom: 12,
  },
  categoryCardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#f8fafc',
  },
  row: { flexDirection: 'row' },
  microLabel: { fontSize: 10, fontWeight: '700', color: '#94a3b8', marginBottom: 4 },
  microInput: {
    backgroundColor: '#0d1117',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '700',
    borderWidth: 1,
    borderColor: '#1c2438',
  },
  toggleChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  toggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0d1117',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
    gap: 5,
  },
  toggleChipActive: {
    backgroundColor: '#0c2d48',
    borderColor: '#38bdf8',
  },
  toggleChipText: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '600',
  },
  toggleChipTextActive: {
    color: '#38bdf8',
    fontWeight: '700',
  },
  packageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
  },
  addPkgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0b192e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#38bdf8',
  },
  addPkgBtnText: { color: '#38bdf8', fontSize: 12, fontWeight: '700' },
  packageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0d1117',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 8,
  },
  pkgTitle: { fontSize: 13, fontWeight: '700', color: '#f1f5f9' },
  pkgSub: { fontSize: 12, color: '#38bdf8', fontWeight: '700', marginTop: 2 },
  pkgDescText: { fontSize: 11, color: '#64748b', marginTop: 3 },
  removePkgBtn: { padding: 8 },
  newPkgBox: {
    backgroundColor: '#0b1526',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    marginBottom: 12,
  },
  newPkgTitle: { fontSize: 13, fontWeight: '800', color: '#93c5fd', marginBottom: 8 },
  savePkgBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  savePkgBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  gpsDetectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0284c7',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 10,
    gap: 8,
  },
  gpsDetectBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  photoCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#0c2238',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#0284c7',
  },
  photoCountText: { color: '#38bdf8', fontSize: 11, fontWeight: '700' },
  photoThumbScroll: { marginTop: 8, marginBottom: 10 },
  photoThumbCard: {
    width: 100,
    height: 75,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#1e293b',
    position: 'relative',
    backgroundColor: '#0d1117',
  },
  photoThumbImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  photoDeleteBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.85)',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIndexBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  photoIndexText: { color: '#ffffff', fontSize: 10, fontWeight: '700' },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#0d1117',
    borderWidth: 1,
    borderColor: '#1e293b',
    marginRight: 8,
  },
  presetChipActive: { backgroundColor: '#064e3b', borderColor: '#10b981' },
  presetChipText: { fontSize: 11, fontWeight: '600', color: '#94a3b8' },
  presetChipTextActive: { color: '#4ade80', fontWeight: '700' },
  photoUrlInputRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  addPhotoUrlBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  addPhotoUrlBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  toggleTitle: { fontSize: 13, fontWeight: '700', color: '#ffffff' },
  toggleSub: { fontSize: 11, color: '#64748b', marginTop: 2 },
  switchBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  switchBtnActive: { backgroundColor: '#10b981', borderColor: '#34d399' },
  switchBtnText: { fontSize: 11, fontWeight: '800', color: '#ffffff' },
  submitBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
    marginTop: 6,
  },
  submitBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
});
