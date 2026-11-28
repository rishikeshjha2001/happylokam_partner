import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import {
  ArrowLeft,
  DollarSign,
  Plus,
  X,
  MapPin,
  Users,
  CheckCircle2,
  Trash2,
  Sparkles,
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
  Video,
  Flower2,
  Palette,
  Flame,
  Clock,
  BookOpen,
  Check,
  FileCheck,
  Image as ImageIcon,
  Package,
} from 'lucide-react-native';
import PartnerDatabase, { PartnerServiceItem, PartnerAddOnService, PartnerServicePackage, VenueAmenitiesPolicy } from '../services/partnerDatabase';
import { PARTNER_API } from '../constants/api';
import CustomAlert from '../components/CustomAlert';
import PartnerClassificationSection from '../components/PartnerClassificationSection';
import { PARTNER_CATEGORIES } from '../constants/partnerTaxonomy';
import { pickAndUploadPhoto, resolvePhotoUri } from '../utils/photo';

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

export default function EditServiceScreen() {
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

  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [service, setService] = useState<PartnerServiceItem | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('VENUE');
  const [subCategory, setSubCategory] = useState('');
  const [tagsList, setTagsList] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [packages, setPackages] = useState<PartnerServicePackage[]>([]);
  const [showPackageForm, setShowPackageForm] = useState(false);
  const [pkgName, setPkgName] = useState('');
  const [pkgGuests, setPkgGuests] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [restroSeatingCapacity, setRestroSeatingCapacity] = useState('80');
  const [restroMinBill, setRestroMinBill] = useState('500');
  const [restroPerHeadVeg, setRestroPerHeadVeg] = useState('450');
  const [restroPerHeadNonVeg, setRestroPerHeadNonVeg] = useState('650');
  const [restroHasPrivateCabin, setRestroHasPrivateCabin] = useState(true);
  const [restroHasAcDining, setRestroHasAcDining] = useState(true);
  const [restroHasRooftop, setRestroHasRooftop] = useState(false);
  const [restroHasBarMocktail, setRestroHasBarMocktail] = useState(false);
  const [restroHasDjSound, setRestroHasDjSound] = useState(false);
  const [featuresText, setFeaturesText] = useState('');
  const [city, setCity] = useState('');
  const [location, setLocation] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [detectingGps, setDetectingGps] = useState(false);
  const [description, setDescription] = useState('');
  const [availableCities, setAvailableCities] = useState('');
  const [blackoutDatesInput, setBlackoutDatesInput] = useState('');
  const [autoAccept, setAutoAccept] = useState(true);
  const [isActive, setIsActive] = useState(true);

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
  const [djCutoffTime, setDjCutoffTime] = useState('11:00 PM');
  const [outsideDecoratorAllowed, setOutsideDecoratorAllowed] = useState(true);
  const [cctvSecurity, setCctvSecurity] = useState(true);
  const [supportedCelebrations, setSupportedCelebrations] = useState<string[]>([
    'WEDDING',
    'BIRTHDAY',
    'OFFICE_EVENTS',
  ]);
  const [celebrationPricing, setCelebrationPricing] = useState<Record<string, { baseHallPrice?: string; pricePerPlateVeg?: string; pricePerPlateNonVeg?: string }>>({});
  const [showCelebPricingMatrix, setShowCelebPricingMatrix] = useState(false);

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
  const [addOnServices, setAddOnServices] = useState<PartnerAddOnService[]>([]);
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState('');
  const [addonDesc, setAddonDesc] = useState('');
  const [showAddonForm, setShowAddonForm] = useState(false);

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

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const allServices = await PartnerDatabase.getServices();
        const found = allServices.find((s) => s.id === id);

        if (found) {
          populateForm(found);
        } else {
          const session = await PartnerDatabase.getSession();
          if (session?.token) {
            try {
              const res = await fetch(`${PARTNER_API}/services`, {
                headers: { Authorization: `Bearer ${session.token}` },
              });
              const json = await res.json();
              if (json.success && Array.isArray(json.data)) {
                const bFound = json.data.find((s: any) => s.id === id);
                if (bFound) {
                  populateForm(bFound);
                }
              }
            } catch (netErr) { }
          }
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const populateForm = (item: any) => {
    setService(item);
    setName(item.name || '');
    const rawUpperCat = String(item.category || '').trim().toUpperCase();
    const detectedNormCat = normalizeCategory(item.category);
    const matchedTaxCat = PARTNER_CATEGORIES.find((c) => c.id === rawUpperCat)?.id;
    setCategory(matchedTaxCat || detectedNormCat);
    setImages(Array.isArray(item.images) ? item.images.filter(Boolean) : []);
    setPackages(Array.isArray(item.packages) ? item.packages : []);
    setSubCategory(item.subCategory || item.amenitiesPolicy?.subCategory || '');
    const initialTags = Array.isArray((item as any).tags) && (item as any).tags.length > 0
      ? (item as any).tags
      : (Array.isArray(item.amenitiesPolicy?.tags) ? item.amenitiesPolicy.tags : []);
    setTagsList(initialTags);
    const initialFeats = Array.isArray(item.features) && item.features.length > 0
      ? item.features
      : (Array.isArray(item.amenitiesPolicy?.features) ? item.amenitiesPolicy.features : []);
    setFeaturesText(initialFeats.join(', '));
    setDescription(item.description || '');
    setCity(item.city || '');
    setLocation(item.location || '');
    setMapUrl(item.mapUrl || '');
    if (item.latitude) setLatitude(String(item.latitude));
    if (item.longitude) setLongitude(String(item.longitude));
    setIsActive(item.isActive !== false);
    if (item.availableCities) setAvailableCities(Array.isArray(item.availableCities) ? item.availableCities.join(', ') : item.availableCities);
    if (item.blackoutDates) setBlackoutDatesInput(Array.isArray(item.blackoutDates) ? item.blackoutDates.join(', ') : item.blackoutDates);
    if (item.autoAccept !== undefined) setAutoAccept(Boolean(item.autoAccept));
    if (item.supportedCelebrations && Array.isArray(item.supportedCelebrations)) {
      setSupportedCelebrations(item.supportedCelebrations);
    }
    if (item.celebrationPricing && typeof item.celebrationPricing === 'object') {
      const formattedPricing: Record<string, any> = {};
      Object.entries(item.celebrationPricing).forEach(([k, v]: [string, any]) => {
        formattedPricing[k] = {
          baseHallPrice: v.baseHallPrice ? String(v.baseHallPrice) : undefined,
          pricePerPlateVeg: v.pricePerPlateVeg ? String(v.pricePerPlateVeg) : undefined,
          pricePerPlateNonVeg: v.pricePerPlateNonVeg ? String(v.pricePerPlateNonVeg) : undefined,
        };
      });
      setCelebrationPricing(formattedPricing);
    }
    if (item.addOnServices && Array.isArray(item.addOnServices)) {
      setAddOnServices(item.addOnServices);
    }

    const p = item.amenitiesPolicy || {};

    if (detectedNormCat === 'VENUE') {
      const loadedHall = item.baseHallPrice !== undefined ? Number(item.baseHallPrice) : 0;
      const loadedVeg = (item.pricePerPlateVeg ?? item.pricePerPlate) !== undefined && (item.pricePerPlateVeg ?? item.pricePerPlate) !== null
        ? Number(item.pricePerPlateVeg ?? item.pricePerPlate)
        : 0;
      const loadedNonVeg = item.pricePerPlateNonVeg !== undefined && item.pricePerPlateNonVeg !== null
        ? Number(item.pricePerPlateNonVeg)
        : 0;
      setBaseHallPrice(String(loadedHall));
      setPricePerPlateVeg(String(loadedVeg));
      setPricePerPlateNonVeg(String(loadedNonVeg));
      const rawMode = String(item.venueBookingMode || p.venueBookingMode || '').toUpperCase();
      if (rawMode === 'PER_PLATE' || rawMode === 'FULL_VENUE' || rawMode === 'BOTH') {
        setVenueBookingMode(rawMode);
      } else if (loadedHall > 0 && (loadedVeg > 0 || loadedNonVeg > 0)) {
        setVenueBookingMode('BOTH');
      } else if (loadedVeg > 0 || loadedNonVeg > 0) {
        setVenueBookingMode('PER_PLATE');
      } else {
        setVenueBookingMode('FULL_VENUE');
      }
      if (typeof p.hallIncludedWithPlates === 'boolean') {
        setHallIncludedWithPlates(p.hallIncludedWithPlates);
      } else {
        setHallIncludedWithPlates(loadedHall === 0);
      }
      if (item.minGuests !== undefined && item.minGuests !== null) setMinGuests(String(item.minGuests));
      if (item.maxGuests !== undefined && item.maxGuests !== null) setMaxGuests(String(item.maxGuests));
      if (item.capacity !== undefined && item.capacity !== null) setCapacity(String(item.capacity));
      if (p.parkingCapacityCars !== undefined && p.parkingCapacityCars !== null) setParkingCars(String(p.parkingCapacityCars));
      if (p.parkingCapacityBikes !== undefined && p.parkingCapacityBikes !== null) setParkingBikes(String(p.parkingCapacityBikes));
      if (p.valetAvailable !== undefined) setValetAvailable(p.valetAvailable);
      if (p.centralAc !== undefined) setCentralAc(p.centralAc);
      if (p.bridalRoomsCount !== undefined && p.bridalRoomsCount !== null) setBridalRooms(String(p.bridalRoomsCount));
      if (p.guestRoomsCount !== undefined && p.guestRoomsCount !== null) setGuestRooms(String(p.guestRoomsCount));
      if (p.djCutoffTime) setDjCutoffTime(p.djCutoffTime);
      if (p.outsideDecoratorAllowed !== undefined) setOutsideDecoratorAllowed(p.outsideDecoratorAllowed);
      if (p.cctvSecurity !== undefined) setCctvSecurity(p.cctvSecurity);
    } else if (detectedNormCat === 'RESTAURANT') {
      if (p.restroSeatingCapacity !== undefined && p.restroSeatingCapacity !== null) setRestroSeatingCapacity(String(p.restroSeatingCapacity));
      if (p.restroMinBill !== undefined && p.restroMinBill !== null) setRestroMinBill(String(p.restroMinBill));
      else if (item.pricing !== undefined && item.pricing !== null) setRestroMinBill(String(item.pricing));
      if (item.pricePerPlateVeg !== undefined && item.pricePerPlateVeg !== null) setRestroPerHeadVeg(String(item.pricePerPlateVeg));
      if (item.pricePerPlateNonVeg !== undefined && item.pricePerPlateNonVeg !== null) setRestroPerHeadNonVeg(String(item.pricePerPlateNonVeg));
      if (p.restroHasPrivateCabin !== undefined) setRestroHasPrivateCabin(Boolean(p.restroHasPrivateCabin));
      if (p.restroHasAcDining !== undefined) setRestroHasAcDining(Boolean(p.restroHasAcDining));
      if (p.restroHasRooftop !== undefined) setRestroHasRooftop(Boolean(p.restroHasRooftop));
      if (p.restroHasBarMocktail !== undefined) setRestroHasBarMocktail(Boolean(p.restroHasBarMocktail));
      if (p.restroHasDjSound !== undefined) setRestroHasDjSound(Boolean(p.restroHasDjSound));
    } else if (detectedNormCat === 'CATERING') {
      if (item.pricePerPlateVeg !== undefined && item.pricePerPlateVeg !== null) setCateringVegPlate(String(item.pricePerPlateVeg));
      if (item.pricePerPlateNonVeg !== undefined && item.pricePerPlateNonVeg !== null) setCateringNonVegPlate(String(item.pricePerPlateNonVeg));
      if (item.minGuests !== undefined && item.minGuests !== null) setCateringMinGuests(String(item.minGuests));
      if (item.maxGuests !== undefined && item.maxGuests !== null) setCateringMaxGuests(String(item.maxGuests));
      if (p.cuisines && Array.isArray(p.cuisines)) setCateringCuisines(p.cuisines);
    } else if (detectedNormCat === 'PHOTOGRAPHY') {
      if (item.pricing !== undefined && item.pricing !== null) setPhotoBasePrice(String(item.pricing));
      if (p.deliverablesPhoto) {
        if (p.deliverablesPhoto.albumPages !== undefined) setPhotoAlbumPages(`${p.deliverablesPhoto.albumPages} Sheets`);
        if (p.deliverablesPhoto.has4kTeaser !== undefined) setPhotoHas4KTeaser(p.deliverablesPhoto.has4kTeaser);
        if (p.deliverablesPhoto.hasFullFilm !== undefined) setPhotoHasFullFilm(p.deliverablesPhoto.hasFullFilm);
        if (p.deliverablesPhoto.hasDrone !== undefined) setPhotoHasDrone(p.deliverablesPhoto.hasDrone);
        if (p.deliverablesPhoto.hasCandid !== undefined) setPhotoHasCandid(p.deliverablesPhoto.hasCandid);
        if (p.deliverablesPhoto.hasRawFiles !== undefined) setPhotoHasRawFiles(p.deliverablesPhoto.hasRawFiles);
      }
      if (p.teamSizePhoto) setPhotoTeamSize(p.teamSizePhoto);
      if (p.deliveryWeeksPhoto !== undefined) setPhotoDeliveryWeeks(`${p.deliveryWeeksPhoto} Weeks`);
    } else if (detectedNormCat === 'DJ_MUSIC') {
      if (item.pricing !== undefined && item.pricing !== null) setDjBasePrice(String(item.pricing));
      if (p.soundSetupTier) setDjSoundTier(p.soundSetupTier);
      if (p.eventHoursDJ !== undefined) setDjIncludedHours(`${p.eventHoursDJ} Hours`);
      if (p.specialFxRates) {
        if (p.specialFxRates.coldPyroPrice !== undefined && p.specialFxRates.coldPyroPrice !== null) setDjColdPyroPrice(String(p.specialFxRates.coldPyroPrice));
        if (p.specialFxRates.dryIcePrice !== undefined && p.specialFxRates.dryIcePrice !== null) setDjDryIcePrice(String(p.specialFxRates.dryIcePrice));
        if (p.specialFxRates.dholTeamPrice !== undefined && p.specialFxRates.dholTeamPrice !== null) setDjDholTeamPrice(String(p.specialFxRates.dholTeamPrice));
      }
    } else if (detectedNormCat === 'DECORATION') {
      if (item.pricing !== undefined && item.pricing !== null) setDecorBasePrice(String(item.pricing));
      if (p.floralType) setDecorFloralType(p.floralType);
      if (p.stageDimensions) setDecorStageDimensions(p.stageDimensions);
      if (p.hasCustomNeonSign !== undefined) setDecorHasNeonSign(p.hasCustomNeonSign);
    } else if (detectedNormCat === 'MAKEUP') {
      if (item.pricing !== undefined && item.pricing !== null) setMakeupBridalPrice(String(item.pricing));
      if (p.makeupTechnique) setMakeupTechnique(p.makeupTechnique);
      if (p.isDoorstepAvailable !== undefined) setMakeupDoorstepAvailable(p.isDoorstepAvailable);
      if (p.familyMakeupRatePerPerson !== undefined && p.familyMakeupRatePerPerson !== null) setMakeupFamilyRatePerPerson(String(p.familyMakeupRatePerPerson));
    } else if (detectedNormCat === 'PRIEST_PANDIT') {
      if (item.pricing !== undefined && item.pricing !== null) setPanditDakshina(String(item.pricing));
      if (p.hawanSamagriPrice !== undefined && p.hawanSamagriPrice !== null) setPanditHawanKitPrice(String(p.hawanSamagriPrice));
      if (p.hawanSamagriIncluded !== undefined) setPanditHawanKitIncluded(p.hawanSamagriIncluded);
      if (p.languagesTradition) setPanditLanguages(p.languagesTradition);
      if (p.supportedCeremonies && Array.isArray(p.supportedCeremonies)) setPanditCeremonies(p.supportedCeremonies);
    } else {
      if (item.pricing !== undefined && item.pricing !== null) setPricing(String(item.pricing));
      if (item.pricingUnit) setPricingUnit(item.pricingUnit);
    }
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

  const handleAddPackageItem = () => {
    if (!pkgName.trim() || !pkgPrice.trim()) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Package Info Needed',
        message: 'Please enter package name and price.',
      });
      return;
    }
    const numPrice = parseFloat(pkgPrice);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setAlertConfig({ visible: true, type: 'warning', title: 'Invalid Price', message: 'Package price must be > ₹0.' });
      return;
    }
    setPackages((prev) => [
      ...prev,
      {
        name: pkgName.trim(),
        guests: parseInt(pkgGuests, 10) || 100,
        price: numPrice,
        description: pkgDesc.trim() || undefined,
      },
    ]);
    setPkgName('');
    setPkgGuests('');
    setPkgPrice('');
    setPkgDesc('');
    setShowPackageForm(false);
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
        message: 'Please enter both City and Street Address / Area.',
      });
      return;
    }

    if (images.length === 0) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Real Photo Required 📸',
        message: 'Please upload or keep at least 1 real photo for this listing.',
      });
      return;
    }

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
      finalMinGuests = Math.max(1, parseInt(minGuests, 10) || 50);
      finalMaxGuests = Math.max(finalMinGuests, parseInt(maxGuests, 10) || 500);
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
      finalMaxGuests = parseInt(restroSeatingCapacity, 10) || 100;
      effectivePricing = restroMinBill ? parseFloat(restroMinBill) : 0;
      finalBaseHallPrice = 0;
    } else if (catType === 'CATERING') {
      finalPricePerPlateVeg = cateringVegPlate ? parseFloat(cateringVegPlate) : 0;
      finalPricePerPlateNonVeg = cateringNonVegPlate ? parseFloat(cateringNonVegPlate) : 0;
      finalMinGuests = Math.max(1, parseInt(cateringMinGuests, 10) || 50);
      finalMaxGuests = Math.max(finalMinGuests, parseInt(cateringMaxGuests, 10) || 2000);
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

    if (!Number.isFinite(effectivePricing) || effectivePricing <= 0) {
      setAlertConfig({
        visible: true,
        type: 'warning',
        title: 'Valid Pricing Required',
        message: 'Please provide a valid positive price or plate rate for this service.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const session = await PartnerDatabase.getSession();

      const cleanFeatures = featuresText
        .split(',')
        .map((f: string) => f.trim())
        .filter(Boolean);

      const submittedCategory = category.trim().toUpperCase() || catType;
      const numOrZero = (s: string) => {
        const n = parseFloat(s);
        return Number.isFinite(n) ? n : 0;
      };
      const intOrZero = (s: string) => {
        const n = parseInt(s, 10);
        return Number.isFinite(n) ? n : 0;
      };

      const amenitiesPolicy: VenueAmenitiesPolicy = {
        categoryType: submittedCategory,
        subCategory: subCategory.trim() || undefined,
        tags: tagsList,
        features: cleanFeatures,
        venueBookingMode: catType === 'VENUE' ? venueBookingMode : undefined,
        hallIncludedWithPlates: catType === 'VENUE' ? hallIncludedWithPlates : undefined,
        parkingType: valetAvailable ? 'Valet & Dedicated Parking' : 'Dedicated Parking Lot',
        parkingCapacityCars: intOrZero(parkingCars),
        parkingCapacityBikes: intOrZero(parkingBikes),
        valetAvailable,
        centralAc,
        powerBackup,
        bridalRoomsCount: intOrZero(bridalRooms),
        guestRoomsCount: intOrZero(guestRooms),
        djCutoffTime,
        outsideDecoratorAllowed,
        cctvSecurity,
        restroSeatingCapacity: intOrZero(restroSeatingCapacity),
        restroMinBill: numOrZero(restroMinBill),
        restroHasPrivateCabin,
        restroHasAcDining,
        restroHasRooftop,
        restroHasBarMocktail,
        restroHasDjSound,
        cuisines: cateringCuisines,
        setupTypes: [
          cateringBuffetSetup ? 'Royal Buffet Setup' : '',
          cateringLiveTandoor ? 'Live Tandoor Counters' : '',
          cateringBoneChina ? 'Bone China Crockery' : '',
          cateringWaiters ? 'Uniformed Service Waiters' : '',
        ].filter(Boolean),
        minDiningGuests: finalMinGuests,
        deliverablesPhoto: {
          albumPages: intOrZero(photoAlbumPages),
          has4kTeaser: photoHas4KTeaser,
          hasFullFilm: photoHasFullFilm,
          hasDrone: photoHasDrone,
          hasCandid: photoHasCandid,
          hasRawFiles: photoHasRawFiles,
        },
        teamSizePhoto: photoTeamSize,
        deliveryWeeksPhoto: intOrZero(photoDeliveryWeeks),
        soundSetupTier: djSoundTier,
        eventHoursDJ: intOrZero(djIncludedHours),
        specialFxRates: {
          coldPyroPrice: numOrZero(djColdPyroPrice),
          dryIcePrice: numOrZero(djDryIcePrice),
          ledFloorPrice: numOrZero(djLedFloorPrice),
          dholTeamPrice: numOrZero(djDholTeamPrice),
        },
        floralType: decorFloralType,
        stageDimensions: decorStageDimensions,
        hasCustomNeonSign: decorHasNeonSign,
        makeupTechnique,
        isDoorstepAvailable: makeupDoorstepAvailable,
        familyMakeupRatePerPerson: numOrZero(makeupFamilyRatePerPerson),
        supportedCeremonies: panditCeremonies,
        hawanSamagriIncluded: panditHawanKitIncluded,
        hawanSamagriPrice: numOrZero(panditHawanKitPrice),
        languagesTradition: panditLanguages,
      };

      const citiesList = availableCities.split(',').map((c) => c.trim()).filter(Boolean);

      const payload = {
        name: name.trim(),
        category: submittedCategory,
        subCategory: subCategory.trim() || undefined,
        tags: tagsList,
        features: cleanFeatures,
        description: description.trim(),
        pricing: effectivePricing,
        pricingUnit: catType === 'CATERING' ? 'PER_PLATE' : (catType === 'VENUE' ? 'PER_EVENT' : pricingUnit),
        pricePerPlateVeg: finalPricePerPlateVeg,
        pricePerPlateNonVeg: finalPricePerPlateNonVeg,
        pricePerPlate: finalPricePerPlateVeg,
        baseHallPrice: finalBaseHallPrice,
        autoAccept,
        isActive,
        blackoutDates: blackoutDatesInput.split(',').map((d) => d.trim()).filter(Boolean),
        minGuests: finalMinGuests,
        maxGuests: finalMaxGuests,
        capacity: finalMaxGuests,
        city: city.trim(),
        availableCities: citiesList.length > 0 ? citiesList : [city.trim()],
        location: location.trim(),
        mapUrl: mapUrl.trim() || (latitude && longitude ? `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}` : undefined),
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        supportedCelebrations,
        celebrationPricing: (() => {
          const m: Record<string, any> = {};
          Object.entries(celebrationPricing).forEach(([k, v]) => {
            m[k] = {
              baseHallPrice: submittedCategory === 'VENUE' && v.baseHallPrice ? parseFloat(v.baseHallPrice) : undefined,
              pricePerPlateVeg: (submittedCategory === 'VENUE' || submittedCategory === 'CATERING') && v.pricePerPlateVeg ? parseFloat(v.pricePerPlateVeg) : undefined,
              pricePerPlateNonVeg: (submittedCategory === 'VENUE' || submittedCategory === 'CATERING') && v.pricePerPlateNonVeg ? parseFloat(v.pricePerPlateNonVeg) : undefined,
            };
          });
          return m;
        })(),
        amenitiesPolicy,
        addOnServices,
        packages,
        images,
      };

      if (!session?.token || !id) {
        throw new Error('Authentication session missing. Please sign in again.');
      }

      const res = await fetch(`${PARTNER_API}/services/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.token}`,
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.error || `Failed to save service changes (HTTP ${res.status}).`);
      }

      if (service) {
        const updatedItem: PartnerServiceItem = {
          ...service,
          ...(json.data || {}),
          name: payload.name,
          category: payload.category,
          subCategory: payload.subCategory,
          tags: payload.tags,
          features: payload.features,
          description: payload.description,
          pricing: payload.pricing,
          pricingUnit: payload.pricingUnit,
          pricePerPlateVeg: payload.pricePerPlateVeg,
          pricePerPlateNonVeg: payload.pricePerPlateNonVeg,
          baseHallPrice: payload.baseHallPrice,
          minGuests: payload.minGuests,
          maxGuests: payload.maxGuests,
          capacity: payload.capacity,
          city: payload.city,
          location: payload.location,
          supportedCelebrations: payload.supportedCelebrations,
          celebrationPricing: payload.celebrationPricing,
          amenitiesPolicy: payload.amenitiesPolicy,
          addOnServices: payload.addOnServices,
          packages: payload.packages,
          images: payload.images,
          isActive: payload.isActive,
        };
        await PartnerDatabase.updateService(updatedItem);
      }

      setSubmitting(false);
      setAlertConfig({
        visible: true,
        type: 'success',
        title: 'Service Updated Successfully! ✨',
        message: 'Your service changes have been saved.',
        onClose: () => router.back(),
      });
    } catch (err: any) {
      setSubmitting(false);
      setAlertConfig({
        visible: true,
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Could not update service.',
      });
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#38bdf8" />
        <Text style={{ color: '#94a3b8', marginTop: 12 }}>Loading service details...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#070a12" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Service Offering</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Active Toggle Banner */}
        <View style={styles.activeBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.activeBannerTitle}>
              {isActive ? '🟢 Service is Live & Visible' : '⏸️ Service Paused / Hidden'}
            </Text>
            <Text style={styles.activeBannerSub}>
              {isActive ? 'Customers can find and book this service.' : 'Service is hidden from search results.'}
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={setIsActive}
            trackColor={{ false: '#334155', true: '#10b981' }}
            thumbColor="#ffffff"
          />
        </View>

        {/* Category, Sub-Category & Tags Classification */}
        <PartnerClassificationSection
          category={category}
          subCategory={subCategory}
          tags={tagsList}
          onCategoryChange={setCategory}
          onSubCategoryChange={setSubCategory}
          onTagsChange={setTagsList}
        />

        {/* Service Name & Highlights */}
        <Text style={styles.label}>Service Name *</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="Service Name"
          placeholderTextColor="#64748b"
        />

        <Text style={styles.label}>Key Features / Amenities (comma-separated)</Text>
        <TextInput
          style={styles.input}
          value={featuresText}
          onChangeText={setFeaturesText}
          placeholder="e.g. Centralized AC, Valet Parking, Bridal Suite"
          placeholderTextColor="#64748b"
        />

        {/* Service Photos & Gallery Manager */}
        <Text style={[styles.sectionHeader, { marginTop: 18 }]}>Service Photos &amp; Media *</Text>
        <Text style={styles.sectionSub}>Upload real venue or portfolio photos ({images.length} uploaded)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
          {images.length === 0 ? (
            <View style={{ width: 220, height: 110, borderRadius: 12, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#475569', padding: 12 }}>
              <Camera size={22} color="#64748b" />
              <Text style={{ color: '#94a3b8', fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 6 }}>
                No photos uploaded yet
              </Text>
            </View>
          ) : (
            images.map((imgUri, idx) => (
              <View key={idx} style={{ width: 120, height: 95, borderRadius: 12, overflow: 'hidden', marginRight: 10, position: 'relative', borderWidth: 1, borderColor: '#334155' }}>
                <Image source={{ uri: resolvePhotoUri(imgUri) }} style={{ width: '100%', height: '100%' }} />
                <TouchableOpacity
                  style={{ position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(220,38,38,0.9)', alignItems: 'center', justifyContent: 'center' }}
                  onPress={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <X size={12} color="#ffffff" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
          <TouchableOpacity
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#1d4ed8', paddingVertical: 11, borderRadius: 12 }}
            onPress={() => handlePickPhoto('gallery')}
            disabled={uploadingPhoto}
          >
            {uploadingPhoto ? <ActivityIndicator size="small" color="#ffffff" /> : (
              <>
                <ImageIcon size={16} color="#ffffff" />
                <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '700' }}>Upload from Gallery</Text>
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#0f172a', borderWidth: 1, borderColor: '#38bdf8', paddingVertical: 11, borderRadius: 12 }}
            onPress={() => handlePickPhoto('camera')}
            disabled={uploadingPhoto}
          >
            <Camera size={16} color="#38bdf8" />
            <Text style={{ color: '#38bdf8', fontSize: 12.5, fontWeight: '700' }}>Take Photo</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Or paste Photo URL (https://...)"
            placeholderTextColor="#64748b"
            value={customImageUrl}
            onChangeText={setCustomImageUrl}
            autoCapitalize="none"
          />
          <TouchableOpacity
            style={{ backgroundColor: '#2563eb', paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center' }}
            onPress={() => {
              const t = customImageUrl.trim();
              if (!t) return;
              if (!images.includes(t)) setImages((prev) => [...prev, t]);
              setCustomImageUrl('');
            }}
          >
            <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>Add URL</Text>
          </TouchableOpacity>
        </View>

        {/* Supported Celebrations */}
        <Text style={[styles.sectionHeader, { marginTop: 14 }]}>Supported Celebration Types *</Text>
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
        <View style={{ marginTop: 6, marginBottom: 12 }}>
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

        {/* --- 1. VENUE FORM --- */}
        {catType === 'VENUE' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Car size={18} color="#38bdf8" />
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
                    keyboardType="numeric"
                    value={pricePerPlateVeg}
                    onChangeText={setPricePerPlateVeg}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[styles.label, { color: '#f87171' }]}>🔴 Non-Veg Plate Cost (₹)</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={pricePerPlateNonVeg}
                    onChangeText={setPricePerPlateNonVeg}
                  />
                </View>
              </View>
            )}

            <View style={{ marginTop: 10 }}>
              <Text style={styles.label}>Minimum Guests / Plates Required *</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={minGuests}
                onChangeText={setMinGuests}
              />
            </View>

            <Text style={[styles.label, { marginTop: 14 }]}>Venue Amenities</Text>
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
            </View>
          </View>
        )}

        {/* --- 1.5 RESTAURANT FORM --- */}
        {catType === 'RESTAURANT' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Utensils size={18} color="#fb923c" />
              <Text style={styles.categoryCardTitle}>Restaurant &amp; Dining Setup</Text>
            </View>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Min Booking Spend (₹) *</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={restroMinBill} onChangeText={setRestroMinBill} />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Seating Capacity</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={restroSeatingCapacity} onChangeText={setRestroSeatingCapacity} />
              </View>
            </View>
            <View style={[styles.row, { marginTop: 10 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: '#4ade80' }]}>Veg Dining / Plate (₹)</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={restroPerHeadVeg} onChangeText={setRestroPerHeadVeg} />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.label, { color: '#f87171' }]}>Non-Veg / Plate (₹)</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={restroPerHeadNonVeg} onChangeText={setRestroPerHeadNonVeg} />
              </View>
            </View>
            <View style={[styles.toggleChipsWrap, { marginTop: 12 }]}>
              <TouchableOpacity style={[styles.toggleChip, restroHasAcDining && styles.toggleChipActive]} onPress={() => setRestroHasAcDining(!restroHasAcDining)}>
                <Text style={[styles.toggleChipText, restroHasAcDining && styles.toggleChipTextActive]}>AC Dining {restroHasAcDining ? '✓' : ''}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.toggleChip, restroHasRooftop && styles.toggleChipActive]} onPress={() => setRestroHasRooftop(!restroHasRooftop)}>
                <Text style={[styles.toggleChipText, restroHasRooftop && styles.toggleChipTextActive]}>Rooftop {restroHasRooftop ? '✓' : ''}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.toggleChip, restroHasPrivateCabin && styles.toggleChipActive]} onPress={() => setRestroHasPrivateCabin(!restroHasPrivateCabin)}>
                <Text style={[styles.toggleChipText, restroHasPrivateCabin && styles.toggleChipTextActive]}>Private Cabin {restroHasPrivateCabin ? '✓' : ''}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.toggleChip, restroHasBarMocktail && styles.toggleChipActive]} onPress={() => setRestroHasBarMocktail(!restroHasBarMocktail)}>
                <Text style={[styles.toggleChipText, restroHasBarMocktail && styles.toggleChipTextActive]}>Mocktail Bar {restroHasBarMocktail ? '✓' : ''}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* --- 2. CATERING FORM --- */}
        {catType === 'CATERING' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Utensils size={18} color="#f59e0b" />
              <Text style={styles.categoryCardTitle}>Catering & Food Per-Plate Rates</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.label, { color: '#4ade80' }]}>🟢 Veg Plate Cost (₹) *</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={cateringVegPlate}
                  onChangeText={setCateringVegPlate}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.label, { color: '#f87171' }]}>🔴 Non-Veg Plate Cost (₹)</Text>
                <TextInput
                  style={styles.input}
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
                  keyboardType="numeric"
                  value={cateringMinGuests}
                  onChangeText={setCateringMinGuests}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Max Serving Capacity</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={cateringMaxGuests}
                  onChangeText={setCateringMaxGuests}
                />
              </View>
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
                  keyboardType="numeric"
                  value={photoBasePrice}
                  onChangeText={setPhotoBasePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Delivery Timeline</Text>
                <TextInput
                  style={styles.input}
                  value={photoDeliveryWeeks}
                  onChangeText={setPhotoDeliveryWeeks}
                />
              </View>
            </View>

            <Text style={styles.label}>Camera Crew & Team Size</Text>
            <TextInput
              style={styles.input}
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
            </View>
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
                <Text style={styles.label}>Base DJ Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={djBasePrice}
                  onChangeText={setDjBasePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Included Hours</Text>
                <TextInput
                  style={styles.input}
                  value={djIncludedHours}
                  onChangeText={setDjIncludedHours}
                />
              </View>
            </View>

            <Text style={styles.label}>Sound Setup Hardware Tier</Text>
            <TextInput
              style={styles.input}
              value={djSoundTier}
              onChangeText={setDjSoundTier}
            />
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
                  keyboardType="numeric"
                  value={decorBasePrice}
                  onChangeText={setDecorBasePrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Floral Type</Text>
                <TextInput
                  style={styles.input}
                  value={decorFloralType}
                  onChangeText={setDecorFloralType}
                />
              </View>
            </View>
          </View>
        )}

        {/* --- 6. MAKEUP FORM --- */}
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
                  keyboardType="numeric"
                  value={makeupBridalPrice}
                  onChangeText={setMakeupBridalPrice}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Family Makeup / Person (₹)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={makeupFamilyRatePerPerson}
                  onChangeText={setMakeupFamilyRatePerPerson}
                />
              </View>
            </View>
          </View>
        )}

        {/* --- 7. PRIEST FORM --- */}
        {catType === 'PRIEST_PANDIT' && (
          <View style={styles.categoryCard}>
            <View style={styles.categoryCardHeader}>
              <Flame size={18} color="#f97316" />
              <Text style={styles.categoryCardTitle}>Vedic Priest & Ceremony Setup</Text>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Dakshina Fee (₹) *</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={panditDakshina}
                  onChangeText={setPanditDakshina}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Hawan Kit Add-on (₹)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={panditHawanKitPrice}
                  onChangeText={setPanditHawanKitPrice}
                />
              </View>
            </View>
          </View>
        )}

        {/* --- 8. OTHER SERVICE FORM --- */}
        {catType === 'OTHER' && (
          <View style={styles.categoryCard}>
            <View style={styles.row}>
              <View style={{ flex: 1.2 }}>
                <Text style={styles.label}>Base Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={pricing}
                  onChangeText={setPricing}
                />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.label}>Billing Unit</Text>
                <TextInput
                  style={styles.input}
                  value={pricingUnit}
                  onChangeText={setPricingUnit}
                />
              </View>
            </View>
          </View>
        )}

        {/* Location & GPS */}
        <Text style={styles.sectionHeader}>Service Location & GPS *</Text>
        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 6 }}>
            <Text style={styles.label}>City *</Text>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
            />
          </View>
          <View style={{ flex: 1.3, marginLeft: 6 }}>
            <Text style={styles.label}>Address / Area *</Text>
            <TextInput
              style={styles.input}
              value={location}
              onChangeText={setLocation}
            />
          </View>
        </View>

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
            <Text style={styles.gpsDetectBtnText}>📍 Auto-Detect GPS Coordinates</Text>
          )}
        </TouchableOpacity>

        {/* Packages Manager */}
        <View style={styles.packageHeaderRow}>
          <Text style={styles.sectionHeader}>Fixed Celebration Packages ({packages.length})</Text>
          <TouchableOpacity
            style={styles.addPkgBtn}
            onPress={() => setShowPackageForm(!showPackageForm)}
            activeOpacity={0.8}
          >
            <Plus size={14} color="#38bdf8" />
            <Text style={styles.addPkgBtnText}>{showPackageForm ? 'Close' : 'Add Package'}</Text>
          </TouchableOpacity>
        </View>

        {packages.map((pkg, pIdx) => (
          <View key={pIdx} style={styles.packageCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.pkgTitle}>{pkg.name}</Text>
              <Text style={styles.pkgSub}>
                ₹{Number(pkg.price || 0).toLocaleString('en-IN')} • Up to {pkg.guests || 100} Guests
              </Text>
            </View>
            <TouchableOpacity onPress={() => setPackages((prev) => prev.filter((_, i) => i !== pIdx))} style={styles.removePkgBtn}>
              <Trash2 size={16} color="#f43f5e" />
            </TouchableOpacity>
          </View>
        ))}

        {showPackageForm && (
          <View style={styles.newPkgBox}>
            <Text style={styles.newPkgTitle}>New Celebration Package</Text>
            <TextInput style={styles.input} placeholder="Package Name *" placeholderTextColor="#64748b" value={pkgName} onChangeText={setPkgName} />
            <View style={[styles.row, { marginTop: 8 }]}>
              <TextInput style={[styles.input, { flex: 1, marginRight: 8 }]} placeholder="Price (₹) *" placeholderTextColor="#64748b" keyboardType="numeric" value={pkgPrice} onChangeText={setPkgPrice} />
              <TextInput style={[styles.input, { flex: 1 }]} placeholder="Max Guests" placeholderTextColor="#64748b" keyboardType="numeric" value={pkgGuests} onChangeText={setPkgGuests} />
            </View>
            <TextInput style={[styles.input, { marginTop: 8 }]} placeholder="Brief inclusions" placeholderTextColor="#64748b" value={pkgDesc} onChangeText={setPkgDesc} />
            <TouchableOpacity style={styles.savePkgBtn} onPress={handleAddPackageItem} activeOpacity={0.85}>
              <Text style={styles.savePkgBtnText}>Save Package</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Add-on Services */}
        <View style={styles.packageHeaderRow}>
          <Text style={styles.sectionHeader}>Add-on Services</Text>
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
              <Text style={styles.pkgTitle}>{addon.name}</Text>
              <Text style={styles.pkgSub}>💰 +₹{addon.price.toLocaleString('en-IN')}</Text>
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
            <TouchableOpacity style={styles.savePkgBtn} onPress={handleAddAddon} activeOpacity={0.85}>
              <Text style={styles.savePkgBtnText}>Save Add-on ✨</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Description */}
        <Text style={styles.sectionHeader}>Description & Inclusions *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
        />

        {/* Save Changes Button */}
        <TouchableOpacity
          style={styles.submitBtn}
          activeOpacity={0.85}
          disabled={submitting}
          onPress={handleSubmit}
        >
          {submitting ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitBtnText}>Save Service Updates ✨</Text>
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
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0c1a2e',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    marginTop: 12,
    marginBottom: 16,
  },
  activeBannerTitle: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  activeBannerSub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  sectionHeader: { fontSize: 15, fontWeight: '800', color: '#f8fafc', marginTop: 18, marginBottom: 4 },
  sectionSub: { fontSize: 12, color: '#64748b', marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '700', color: '#94a3b8', marginBottom: 6, marginTop: 12 },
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
    marginTop: 14,
  },
  submitBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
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
});
