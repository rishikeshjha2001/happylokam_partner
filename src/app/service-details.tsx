import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  StatusBar,
  BackHandler,
  Linking,
  Dimensions,
  Image,
} from 'react-native';
import { resolvePhotoUri } from '../utils/photo';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import {
  ArrowLeft,
  Tag,
  DollarSign,
  Users,
  MapPin,
  Sparkles,
  Trash2,
  Edit3,
  CheckCircle2,
  Clock,
  XCircle,
  Building2,
  FileCheck,
  Car,
  Wind,
  Zap,
  Music,
  Utensils,
  Bed,
  ShieldCheck,
  Navigation,
  Layers,
  Camera,
  Video,
} from 'lucide-react-native';
import PartnerDatabase, { PartnerServiceItem } from '../services/partnerDatabase';
import { PARTNER_API } from '../constants/api';
import CustomAlert from '../components/CustomAlert';

const { width } = Dimensions.get('window');

const CELEBRATION_NAMES: Record<string, string> = {
  WEDDING: '💍 Wedding & Reception',
  BIRTHDAY: '🎂 Birthday & Milestone',
  OFFICE_EVENTS: '🏢 Corporate & Office',
  ANNIVERSARY: '🥂 Anniversary & Romance',
  COCKTAIL_PARTY: '🎶 Cocktail & Social Night',
  FESTIVE: '🌸 Festive & Religious Puja',
  REUNION: '🎓 Farewell & Reunion',
  BABY_SHOWER: '👶 Baby Shower & Naming',
};

export default function ServiceDetailsScreen() {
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

  const params = useLocalSearchParams();
  const [service, setService] = useState<PartnerServiceItem | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [alertConfig, setAlertConfig] = useState<{
    visible: boolean;
    type?: any;
    title: string;
    message: string;
    buttons?: any[];
    onClose?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const loadService = useCallback(async () => {
    const services = await PartnerDatabase.getServices();
    let item = services.find((s) => s.id === params.id) || null;
    if (!item && params.id) {
      try {
        const session = await PartnerDatabase.getSession();
        if (session?.token) {
          const res = await fetch(`${PARTNER_API}/services/${params.id}`, {
            headers: { Authorization: `Bearer ${session.token}` }
          });
          const json = await res.json();
          if (json.success && json.data) {
            item = json.data;
          }
        }
      } catch (e) {}
    }
    setService(item);
    setIsActive(item ? item.isActive !== false : false);
  }, [params.id]);

  useFocusEffect(
    useCallback(() => {
      loadService();
    }, [loadService])
  );

  if (!service) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor="#070a12" />
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <ArrowLeft size={20} color="#ffffff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Service Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Tag size={40} color="#64748b" />
          <Text style={{ color: '#ffffff', fontSize: 16, fontWeight: '700', marginTop: 12 }}>Service Not Found</Text>
          <Text style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', marginTop: 6 }}>This service listing is no longer available or was removed.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleToggleAvailability = async (val: boolean) => {
    setIsActive(val);
    try {
      const session = await PartnerDatabase.getSession();
      if (session?.token && service?.id) {
        await fetch(`${PARTNER_API}/services/${service.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.token}`,
          },
          body: JSON.stringify({ isActive: val }),
        }).catch(() => {});
      }
    } catch (e) {}
    const updated = { ...service, isActive: val };
    setService(updated);
    await PartnerDatabase.updateService(updated);
  };

  const handleDelete = () => {
    setAlertConfig({
      visible: true,
      type: 'exit',
      title: 'Delete Service?',
      message: `Are you sure you want to delete "${service.name}"? This action cannot be undone.`,
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const session = await PartnerDatabase.getSession();
              if (session?.token && service?.id) {
                await fetch(`${PARTNER_API}/services/${service.id}`, {
                  method: 'DELETE',
                  headers: { Authorization: `Bearer ${session.token}` },
                }).catch(() => {});
              }
            } catch (e) {}
            await PartnerDatabase.deleteService(service.id);
            router.back();
          },
        },
      ],
    });
  };

  const isApproved = service.status === 'APPROVED';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#070a12" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Service Details</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => router.push({ pathname: '/edit-service', params: { id: service.id } })}
          >
            <Edit3 size={18} color="#60a5fa" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Trash2 size={18} color="#f87171" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Title & Status */}
        <View style={styles.heroCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.categoryBadge}>{service.category} • {service.subCategory || 'Standard'}</Text>
            <Text style={styles.serviceName}>{service.name}</Text>
          </View>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: isApproved
                  ? 'rgba(52, 211, 153, 0.15)'
                  : 'rgba(251, 191, 36, 0.15)',
              },
            ]}
          >
            {isApproved ? (
              <CheckCircle2 size={12} color="#34d399" />
            ) : (
              <Clock size={12} color="#fbbf24" />
            )}
            <Text
              style={[
                styles.statusPillText,
                { color: isApproved ? '#34d399' : '#fbbf24' },
              ]}
            >
              {isApproved ? 'Live & Approved' : 'Under Review'}
            </Text>
          </View>
        </View>

        {/* Uploaded Photos Gallery */}
        {Boolean(service.images && service.images.length > 0) && (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Camera size={16} color="#38bdf8" />
                <Text style={styles.cardSectionTitle}>Uploaded Photos ({service.images.length})</Text>
              </View>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>Live in Customer App</Text>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {service.images.map((imgUri: string, imgIdx: number) => (
                <View key={imgIdx} style={styles.photoThumbWrapper}>
                  <Image source={{ uri: resolvePhotoUri(imgUri) }} style={styles.photoThumb} />
                  <View style={styles.photoIndexBadge}>
                    <Text style={styles.photoIndexText}>#{imgIdx + 1}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Pricing & Capacity Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <DollarSign size={20} color="#60a5fa" />
            <Text style={styles.statVal}>₹{service.pricing.toLocaleString('en-IN')}</Text>
            <Text style={styles.statLabel}>
              /{service.pricingUnit ? service.pricingUnit.replace('PER_', '').toLowerCase() : 'event'}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Users size={20} color="#a78bfa" />
            <Text style={styles.statVal}>{service.capacity || 500}+</Text>
            <Text style={styles.statLabel}>Max Guests</Text>
          </View>
          <View style={styles.statBox}>
            <MapPin size={20} color="#34d399" />
            <Text style={styles.statVal}>{service.city || 'Hyderabad'}</Text>
            <Text style={styles.statLabel}>Location</Text>
          </View>
        </View>

        {/* Visibility Toggle Card */}
        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Accepting Bookings</Text>
              <Text style={styles.toggleSub}>
                {isActive
                  ? 'Your service is visible to customers on happylokam'
                  : 'Service is temporarily paused from new customer inquiries'}
              </Text>
            </View>
            <Switch
              value={isActive}
              onValueChange={handleToggleAvailability}
              trackColor={{ false: '#1e293b', true: '#2563eb' }}
              thumbColor="#ffffff"
            />
          </View>
        </View>

        {/* Description Card */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Service Description</Text>
          <Text style={styles.descriptionText}>{service.description}</Text>
        </View>

        {/* Celebration Custom Pricing Matrix */}
        {Boolean(service.celebrationPricing && Object.keys(service.celebrationPricing).length > 0) && (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} color="#f43f5e" />
                <Text style={styles.cardSectionTitle}>Celebration Custom Rates Matrix</Text>
              </View>
              <View style={styles.badgePill}>
                <Text style={styles.badgePillText}>{Object.keys(service.celebrationPricing || {}).length} Themes Configured</Text>
              </View>
            </View>

            {Object.entries(service.celebrationPricing || {}).map(([celebKey, rates]: [string, any]) => {
              const label = CELEBRATION_NAMES[celebKey] || celebKey.replace(/_/g, ' ');
              const isVenue = !service.category || service.category === 'VENUE';
              const isCatering = service.category === 'CATERING';
              const hasHall = rates?.baseHallPrice !== undefined && Number(rates.baseHallPrice) > 0;
              const hasVeg = rates?.pricePerPlateVeg !== undefined && Number(rates.pricePerPlateVeg) > 0;
              const hasNonVeg = rates?.pricePerPlateNonVeg !== undefined && Number(rates.pricePerPlateNonVeg) > 0;
              const hasPkg = (rates?.eventPackagePrice !== undefined && Number(rates.eventPackagePrice) > 0) || (rates?.packagePrice !== undefined && Number(rates.packagePrice) > 0);
              const pkgVal = rates?.eventPackagePrice || rates?.packagePrice;

              return (
                <View key={celebKey} style={styles.celebPriceRowCard}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.celebTitleText}>{label}</Text>
                    {isVenue ? (
                      hasHall ? (
                        <Text style={styles.celebHallText}>
                          Hall Base: <Text style={{ color: '#ffffff', fontWeight: '800' }}>₹{Number(rates.baseHallPrice).toLocaleString('en-IN')}</Text>
                        </Text>
                      ) : (
                        <Text style={styles.celebHallText}>Standard Hall Base</Text>
                      )
                    ) : hasPkg ? (
                      <Text style={styles.celebHallText}>
                        Event Rate: <Text style={{ color: '#38bdf8', fontWeight: '800' }}>₹{Number(pkgVal).toLocaleString('en-IN')}</Text>
                      </Text>
                    ) : (
                      <Text style={styles.celebHallText}>Standard Service Rate</Text>
                    )}
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 2 }}>
                    {(isVenue || isCatering) && hasVeg && (
                      <Text style={styles.celebVegRateText}>
                        🟢 Veg: ₹{rates.pricePerPlateVeg}/plt
                      </Text>
                    )}
                    {(isVenue || isCatering) && hasNonVeg && (
                      <Text style={styles.celebNonVegRateText}>
                        🔴 Non-Veg: ₹{rates.pricePerPlateNonVeg}/plt
                      </Text>
                    )}
                    {!isVenue && !isCatering && hasPkg && (
                      <Text style={{ fontSize: 12, color: '#38bdf8', fontWeight: '700' }}>Full Event</Text>
                    )}
                    {!hasVeg && !hasNonVeg && !hasPkg && (
                      <Text style={{ fontSize: 11, color: '#64748b' }}>Standard Rate</Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Dynamic Category-Specific Specifications */}
        {(() => {
          const p = service.amenitiesPolicy || {};
          const cat = String(service.category || '').toUpperCase();

          if (cat === 'PHOTOGRAPHY') {
            const team = p.teamSizePhoto || '2 Photographers + 1 Cinematographer';
            const weeks = p.deliveryWeeksPhoto || '3';
            const album = p.deliverablesPhoto?.albumPages || 40;
            const hasDrone = p.deliverablesPhoto?.hasDrone ?? true;
            const hasTeaser = p.deliverablesPhoto?.has4kTeaser ?? true;
            const hasFilm = p.deliverablesPhoto?.hasFullFilm ?? true;
            const hasCandid = p.deliverablesPhoto?.hasCandid ?? true;
            const hasRaw = p.deliverablesPhoto?.hasRawFiles ?? true;

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Camera size={16} color="#38bdf8" />
                    <Text style={styles.cardSectionTitle}>Photography & Film Deliverables</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
                    <ShieldCheck size={11} color="#38bdf8" />
                    <Text style={[styles.badgePillText, { color: '#38bdf8' }]}>Package Specs</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Users size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{team}</Text>
                      <Text style={styles.amenitySub}>Camera Crew Size</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Clock size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{weeks} Weeks</Text>
                      <Text style={styles.amenitySub}>Master Delivery</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Sparkles size={16} color="#fbbf24" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{album} Sheets</Text>
                      <Text style={styles.amenitySub}>Hardcover Album</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasDrone ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                      <CheckCircle2 size={16} color={hasDrone ? '#34d399' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasDrone ? 'Included' : 'Optional'}</Text>
                      <Text style={styles.amenitySub}>4K Drone Aerial</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasTeaser ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                      <Video size={16} color={hasTeaser ? '#38bdf8' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasTeaser ? 'Included' : 'Not Included'}</Text>
                      <Text style={styles.amenitySub}>4K Cinematic Teaser</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasFilm ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                      <CheckCircle2 size={16} color={hasFilm ? '#34d399' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasFilm ? 'Full Movie' : 'Highlights'}</Text>
                      <Text style={styles.amenitySub}>Full Length Film</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasCandid ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                      <CheckCircle2 size={16} color={hasCandid ? '#34d399' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasCandid ? 'Included' : 'Traditional'}</Text>
                      <Text style={styles.amenitySub}>Candid Photography</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasRaw ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                      <CheckCircle2 size={16} color={hasRaw ? '#34d399' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasRaw ? 'All Raw Data' : 'Edited Only'}</Text>
                      <Text style={styles.amenitySub}>Raw Files On Drive</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          if (cat === 'DJ' || cat === 'DJ_MUSIC') {
            const tier = p.soundSetupTier || 'Grand Banquet Setup (Dual Tops + Dual Subs)';
            const hours = p.eventHoursDJ || 4;
            const pyro = p.specialFxRates?.coldPyroPrice;
            const fog = p.specialFxRates?.dryIcePrice;
            const led = p.specialFxRates?.ledFloorPrice;
            const dhol = p.specialFxRates?.dholTeamPrice;

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Music size={16} color="#38bdf8" />
                    <Text style={styles.cardSectionTitle}>DJ Sound & Special FX Setup</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
                    <ShieldCheck size={11} color="#38bdf8" />
                    <Text style={[styles.badgePillText, { color: '#38bdf8' }]}>Audio Rig</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Music size={16} color="#f472b6" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{tier}</Text>
                      <Text style={styles.amenitySub}>Sound Setup Tier</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Clock size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hours} Hours</Text>
                      <Text style={styles.amenitySub}>Included Live Set</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Sparkles size={16} color="#fbbf24" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{pyro ? `₹${Number(pyro).toLocaleString('en-IN')}` : 'Included'}</Text>
                      <Text style={styles.amenitySub}>Cold Pyro Guns (4x)</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Wind size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{fog ? `₹${Number(fog).toLocaleString('en-IN')}` : 'Included'}</Text>
                      <Text style={styles.amenitySub}>Dry Ice Low Fog</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Layers size={16} color="#a78bfa" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{led ? `₹${Number(led).toLocaleString('en-IN')}` : 'Available'}</Text>
                      <Text style={styles.amenitySub}>LED Infinity Dance Floor</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Users size={16} color="#f43f5e" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{dhol ? `₹${Number(dhol).toLocaleString('en-IN')}` : 'Available'}</Text>
                      <Text style={styles.amenitySub}>Punjabi Dhol Duo</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          if (cat === 'CATERING') {
            const cuisines = (p.cuisines && p.cuisines.length > 0) ? p.cuisines.join(', ') : 'North Indian, Mughlai, Chinese';
            const minGuests = p.minDiningGuests || service.minGuests || 50;
            const setups = (p.setupTypes && p.setupTypes.length > 0) ? p.setupTypes.join(' • ') : 'Royal Buffet • Live Counters';

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Utensils size={16} color="#f59e0b" />
                    <Text style={styles.cardSectionTitle}>Catering & Food Service Inclusions</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(245, 158, 11, 0.12)' }]}>
                    <ShieldCheck size={11} color="#f59e0b" />
                    <Text style={[styles.badgePillText, { color: '#f59e0b' }]}>F&B Setup</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Users size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{minGuests} Guests</Text>
                      <Text style={styles.amenitySub}>Min Order Quantity</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Utensils size={16} color="#34d399" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{cuisines}</Text>
                      <Text style={styles.amenitySub}>Cuisines Offered</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <CheckCircle2 size={16} color="#34d399" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{setups}</Text>
                      <Text style={styles.amenitySub}>Dining & Buffet Setup</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          if (cat === 'DECORATION') {
            const floral = p.floralType || 'Fresh Exotic Flowers';
            const stage = p.stageDimensions || '24 ft × 12 ft Stage Backdrop';
            const neon = p.hasCustomNeonSign ? 'Personalized Neon Included' : 'Standard Lighting';

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={16} color="#f43f5e" />
                    <Text style={styles.cardSectionTitle}>Stage & Floral Decoration Inclusions</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(244, 63, 94, 0.12)' }]}>
                    <ShieldCheck size={11} color="#f43f5e" />
                    <Text style={[styles.badgePillText, { color: '#f43f5e' }]}>Theme Decor</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Sparkles size={16} color="#f43f5e" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{floral}</Text>
                      <Text style={styles.amenitySub}>Floral Arrangement</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Layers size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{stage}</Text>
                      <Text style={styles.amenitySub}>Stage Backdrop Size</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Zap size={16} color="#fbbf24" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{neon}</Text>
                      <Text style={styles.amenitySub}>Custom Neon Sign</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          if (cat === 'MAKEUP') {
            const tech = p.makeupTechnique || 'HD & Airbrush Bridal';
            const doorstep = p.isDoorstepAvailable ? 'Available at Venue/Home' : 'Studio Only';
            const fam = p.familyMakeupRatePerPerson || 2500;

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={16} color="#ec4899" />
                    <Text style={styles.cardSectionTitle}>Bridal Styling & Makeup Inclusions</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(236, 72, 153, 0.12)' }]}>
                    <ShieldCheck size={11} color="#ec4899" />
                    <Text style={[styles.badgePillText, { color: '#ec4899' }]}>Beauty Specs</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Sparkles size={16} color="#ec4899" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{tech}</Text>
                      <Text style={styles.amenitySub}>Makeup Technique</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Car size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{doorstep}</Text>
                      <Text style={styles.amenitySub}>Doorstep Service</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Users size={16} color="#34d399" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>₹{Number(fam).toLocaleString('en-IN')}/person</Text>
                      <Text style={styles.amenitySub}>Family Member Makeup</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          if (cat === 'PRIEST_PANDIT') {
            const ceremonies = Array.isArray(p.supportedCeremonies) ? p.supportedCeremonies.join(', ') : (p.supportedCeremonies || 'Vivah Sanskar, Satyanarayan Katha');
            const hawan = p.hawanSamagriIncluded ? 'Included in Dakshina' : (p.hawanSamagriPrice ? `₹${p.hawanSamagriPrice} Extra` : 'Client To Arrange');
            const langs = Array.isArray(p.languagesTradition) ? p.languagesTradition.join(', ') : (p.languagesTradition || 'Vedic Hindi & Sanskrit');

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={16} color="#f97316" />
                    <Text style={styles.cardSectionTitle}>Vedic Puja & Ritual Inclusions</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(249, 115, 22, 0.12)' }]}>
                    <ShieldCheck size={11} color="#f97316" />
                    <Text style={[styles.badgePillText, { color: '#f97316' }]}>Vedic Specs</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Sparkles size={16} color="#f97316" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{ceremonies}</Text>
                      <Text style={styles.amenitySub}>Supported Ceremonies</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <CheckCircle2 size={16} color="#34d399" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{hawan}</Text>
                      <Text style={styles.amenitySub}>Hawan Samagri Kit</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Users size={16} color="#38bdf8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{langs}</Text>
                      <Text style={styles.amenitySub}>Languages & Tradition</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          if (cat === 'RESTAURANT' || cat === 'RESTRO') {
            const seats = p.restroSeatingCapacity || 80;
            const minBill = p.restroMinBill || 500;
            const hasCabin = p.restroHasPrivateCabin ?? false;
            const cabinCap = p.restroPrivateCabinCapacity || 25;
            const hasAc = p.restroHasAcDining ?? true;
            const hasRoof = p.restroHasRooftop ?? false;
            const hasBar = p.restroHasBarMocktail ?? false;
            const hasDj = p.restroHasDjSound ?? false;
            const cuisines = Array.isArray(p.restroCuisines) && p.restroCuisines.length > 0
              ? p.restroCuisines.join(', ')
              : 'Multi-Cuisine Dining';

            return (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Utensils size={16} color="#fb923c" />
                    <Text style={styles.cardSectionTitle}>Restaurant & Dining Specifications</Text>
                  </View>
                  <View style={[styles.badgePill, { backgroundColor: 'rgba(251, 146, 60, 0.12)' }]}>
                    <ShieldCheck size={11} color="#fb923c" />
                    <Text style={[styles.badgePillText, { color: '#fb923c' }]}>Restro Specs</Text>
                  </View>
                </View>

                <View style={styles.amenitiesGrid}>
                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Users size={16} color="#fb923c" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{seats} Seats</Text>
                      <Text style={styles.amenitySub}>Dine-in Capacity</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <DollarSign size={16} color="#34d399" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>₹{Number(minBill).toLocaleString('en-IN')}</Text>
                      <Text style={styles.amenitySub}>Min Spend / Person</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasCabin ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                      <CheckCircle2 size={16} color={hasCabin ? '#34d399' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasCabin ? `Yes (${cabinCap} Pax)` : 'Not Available'}</Text>
                      <Text style={styles.amenitySub}>Private Party Cabin</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasAc ? 'rgba(56, 189, 248, 0.15)' : '#1e293b' }]}>
                      <Wind size={16} color={hasAc ? '#38bdf8' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasAc ? 'Central AC' : 'Standard'}</Text>
                      <Text style={styles.amenitySub}>Air Conditioned</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasRoof ? 'rgba(251, 191, 36, 0.15)' : '#1e293b' }]}>
                      <Sparkles size={16} color={hasRoof ? '#fbbf24' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasRoof ? 'Rooftop Lounge' : 'Indoor Dining'}</Text>
                      <Text style={styles.amenitySub}>Rooftop & Ambience</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasBar ? 'rgba(168, 85, 247, 0.15)' : '#1e293b' }]}>
                      <CheckCircle2 size={16} color={hasBar ? '#a855f7' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasBar ? 'Bar / Mocktails' : 'Non-Alcoholic'}</Text>
                      <Text style={styles.amenitySub}>Beverage Counter</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: hasDj ? 'rgba(244, 63, 94, 0.15)' : '#1e293b' }]}>
                      <Music size={16} color={hasDj ? '#f43f5e' : '#64748b'} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal}>{hasDj ? 'DJ & Party Lights' : 'Background Music'}</Text>
                      <Text style={styles.amenitySub}>Sound System</Text>
                    </View>
                  </View>

                  <View style={styles.amenityCard}>
                    <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                      <Utensils size={16} color="#fb923c" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.amenityVal} numberOfLines={1}>{cuisines}</Text>
                      <Text style={styles.amenitySub}>Cuisines Served</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          }

          // DEFAULT / VENUE:
          const cars = p.parkingCapacityCars !== undefined && p.parkingCapacityCars !== null ? `${p.parkingCapacityCars} Cars` : 'Not specified';
          const bikes = p.parkingCapacityBikes !== undefined && p.parkingCapacityBikes !== null ? `${p.parkingCapacityBikes} Bikes` : 'Not specified';
          const hasValet = p.valetAvailable ?? false;
          const hasAc = p.centralAc ?? false;
          const hasDg = p.powerBackup || 'Not specified';
          const bridal = p.bridalRoomsCount !== undefined && p.bridalRoomsCount !== null ? `${p.bridalRoomsCount} Rooms` : 'Not specified';
          const guestR = p.guestRoomsCount !== undefined && p.guestRoomsCount !== null ? `${p.guestRoomsCount} Rooms` : 'Not specified';
          const djCutoff = p.djCutoffTime || 'Not specified';
          const djPol = p.djPolicy || 'Standard Venue Policy';
          const catPol = p.cateringPolicy || 'Standard Venue Policy';
          const alcPol = p.alcoholPolicy || 'As per local permit rules';
          const outDec = p.outsideDecoratorAllowed ?? false;
          const cctv = p.cctvSecurity ?? false;
          const bookingMode = String((service as any).venueBookingMode || p.venueBookingMode || '').toUpperCase();
          const hallIncluded = p.hallIncludedWithPlates === true;

          return (
            <View style={styles.card}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Car size={16} color="#38bdf8" />
                  <Text style={styles.cardSectionTitle}>Venue Amenities &amp; Booking Mode</Text>
                </View>
                <View style={[styles.badgePill, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
                  <ShieldCheck size={11} color="#38bdf8" />
                  <Text style={[styles.badgePillText, { color: '#38bdf8' }]}>
                    {bookingMode === 'FULL_VENUE' ? 'Full Venue Only' : bookingMode === 'PER_PLATE' ? 'Per-Plate Only' : bookingMode === 'BOTH' ? 'Both Modes' : 'Partner Specs'}
                  </Text>
                </View>
              </View>

              {bookingMode && (
                <View style={{ backgroundColor: '#090d16', padding: 10, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#1e293b' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#e2e8f0' }}>
                    {bookingMode === 'FULL_VENUE'
                      ? `🏛️ Full Venue Space Rental • Base Hall ₹${Number(service.baseHallPrice || service.pricing || 0).toLocaleString('en-IN')}`
                      : bookingMode === 'PER_PLATE'
                      ? `🍽️ Per-Plate Catering • ${hallIncluded ? 'Hall Complimentary with Plates' : `+ ₹${Number(service.baseHallPrice || 0).toLocaleString('en-IN')} Hall Rental`}`
                      : `⚡ Flexible Mode: Per-Plate (₹${Number(service.pricePerPlateVeg || 0).toLocaleString('en-IN')}/plate) or Full Venue (₹${Number(service.baseHallPrice || 0).toLocaleString('en-IN')})`}
                  </Text>
                </View>
              )}

              <View style={styles.amenitiesGrid}>
                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Car size={16} color="#60a5fa" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{cars}</Text>
                    <Text style={styles.amenitySub}>Car Parking</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Car size={16} color="#38bdf8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{bikes}</Text>
                    <Text style={styles.amenitySub}>2-Wheeler Parking</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: hasValet ? 'rgba(52, 211, 153, 0.15)' : '#1e293b' }]}>
                    <CheckCircle2 size={16} color={hasValet ? '#34d399' : '#64748b'} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{hasValet ? 'Available' : 'Self Parking'}</Text>
                    <Text style={styles.amenitySub}>Valet Parking</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Wind size={16} color="#38bdf8" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{hasAc ? 'Central AC' : 'Standard'}</Text>
                    <Text style={styles.amenitySub}>Climate Control</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Zap size={16} color="#fbbf24" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{hasDg}</Text>
                    <Text style={styles.amenitySub}>Power DG Backup</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Bed size={16} color="#f43f5e" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{bridal}</Text>
                    <Text style={styles.amenitySub}>Bridal / Green AC</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Bed size={16} color="#a78bfa" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{guestR}</Text>
                    <Text style={styles.amenitySub}>Guest Stay Rooms</Text>
                  </View>
                </View>

                <View style={styles.amenityCard}>
                  <View style={[styles.amenityIconCircle, { backgroundColor: '#1e293b' }]}>
                    <Music size={16} color="#f472b6" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.amenityVal}>{djCutoff}</Text>
                    <Text style={styles.amenitySub}>Music Curfew</Text>
                  </View>
                </View>
              </View>

              {/* Policies List */}
              <View style={styles.policiesCard}>
                <Text style={styles.policiesTitle}>VENUE POLICIES & PERMISSIONS</Text>
                <View style={styles.policyRow}>
                  <Utensils size={14} color="#64748b" />
                  <Text style={styles.policyKey}>Catering:</Text>
                  <Text style={styles.policyVal}>{catPol}</Text>
                </View>
                <View style={styles.policyRow}>
                  <Music size={14} color="#64748b" />
                  <Text style={styles.policyKey}>DJ & Sound:</Text>
                  <Text style={styles.policyVal}>{djPol}</Text>
                </View>
                <View style={styles.policyRow}>
                  <Sparkles size={14} color="#64748b" />
                  <Text style={styles.policyKey}>Outside Decorators:</Text>
                  <Text style={[styles.policyVal, { color: outDec ? '#4ade80' : '#f87171' }]}>
                    {outDec ? 'Allowed with prior notice' : 'Venue Decorators Only'}
                  </Text>
                </View>
                <View style={styles.policyRow}>
                  <Clock size={14} color="#64748b" />
                  <Text style={styles.policyKey}>Bar & Alcohol:</Text>
                  <Text style={styles.policyVal}>{alcPol}</Text>
                </View>
                <View style={[styles.policyRow, { borderBottomWidth: 0 }]}>
                  <ShieldCheck size={14} color="#64748b" />
                  <Text style={styles.policyKey}>Security:</Text>
                  <Text style={styles.policyVal}>{cctv ? '24/7 CCTV & Guards' : 'Standard Security'}</Text>
                </View>
              </View>
            </View>
          );
        })()}

        {/* Optional Add-on Services */}
        {Boolean(service.addOnServices && service.addOnServices.length > 0) && (
          <View style={styles.card}>
            <Text style={styles.cardSectionTitle}>Optional Add-on Services</Text>
            {service.addOnServices?.map((addon) => (
              <View key={addon.id} style={styles.addonCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addonName}>{addon.name}</Text>
                  {addon.description ? <Text style={styles.addonDesc}>{addon.description}</Text> : null}
                </View>
                <Text style={styles.addonPrice}>+₹{addon.price.toLocaleString('en-IN')}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Fixed Packages */}
        {Boolean(service.packages && service.packages.length > 0) && (
          <View style={styles.card}>
            <Text style={styles.cardSectionTitle}>In-House Event Packages</Text>
            {service.packages?.map((pkg, idx) => (
              <View key={idx} style={styles.addonCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addonName}>{pkg.name}</Text>
                  <Text style={styles.addonDesc}>Up to {pkg.guests} Guests{pkg.description ? ` • ${pkg.description}` : ''}</Text>
                </View>
                <Text style={styles.addonPrice}>₹{pkg.price.toLocaleString('en-IN')}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Amenities List */}
        {Array.isArray(service.features) && service.features.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardSectionTitle}>Included Features & Amenities</Text>
            <View style={styles.featureGrid}>
              {(service.features || []).map((feat, idx) => (
                <View key={idx} style={styles.featureBadge}>
                  <CheckCircle2 size={12} color="#60a5fa" />
                  <Text style={styles.featureBadgeText}>{feat}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Address & Google Maps Direction */}
        <View style={styles.card}>
          <Text style={styles.cardSectionTitle}>Venue / Business Address</Text>
          <Text style={styles.addressText}>{service.location || 'Location not specified'}</Text>
          {Boolean(service.mapUrl || (service.latitude && service.longitude)) && (
            <TouchableOpacity
              style={styles.mapsBtn}
              onPress={() => {
                const url = service.mapUrl || (service.latitude && service.longitude ? `https://www.google.com/maps/search/?api=1&query=${service.latitude},${service.longitude}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(service.name + ' ' + (service.location || ''))}`);
                Linking.openURL(url).catch(() => {});
              }}
            >
              <Navigation size={14} color="#ffffff" />
              <Text style={styles.mapsBtnText}>📍 Open in Google Maps</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Edit Button CTA */}
        <TouchableOpacity
          style={styles.editServiceCta}
          onPress={() => router.push({ pathname: '/edit-service', params: { id: service.id } })}
        >
          <Edit3 size={18} color="#ffffff" />
          <Text style={styles.editServiceCtaText}>Edit Service Details</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Alert */}
      <CustomAlert
        visible={alertConfig.visible}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        buttons={alertConfig.buttons}
        onClose={() => setAlertConfig({ visible: false, title: '', message: '' })}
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
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#161d2d',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0d1117',
    borderWidth: 1,
    borderColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editServiceCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#2563eb',
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 8,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  editServiceCtaText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#ffffff' },
  scroll: { padding: 20, paddingBottom: 40 },
  heroCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#0d1117',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 16,
  },
  categoryBadge: { fontSize: 11, fontWeight: '800', color: '#60a5fa', textTransform: 'uppercase', letterSpacing: 0.5 },
  serviceName: { fontSize: 18, fontWeight: '900', color: '#ffffff', marginTop: 4 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusPillText: { fontSize: 11, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statBox: {
    flex: 1,
    backgroundColor: '#0d1117',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1c2438',
    alignItems: 'center',
    gap: 2,
  },
  statVal: { fontSize: 16, fontWeight: '900', color: '#ffffff', marginTop: 4 },
  statLabel: { fontSize: 11, color: '#64748b' },
  card: {
    backgroundColor: '#0d1117',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1c2438',
    marginBottom: 16,
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center' },
  toggleTitle: { fontSize: 15, fontWeight: '800', color: '#ffffff' },
  toggleSub: { fontSize: 12, color: '#94a3b8', marginTop: 3, lineHeight: 16 },
  cardSectionTitle: { fontSize: 14, fontWeight: '800', color: '#ffffff', marginBottom: 10 },
  descriptionText: { fontSize: 13, color: '#94a3b8', lineHeight: 20 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featureBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#161f30',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#222f47',
  },
  featureBadgeText: { fontSize: 12, fontWeight: '700', color: '#e2e8f0' },
  addressText: { fontSize: 13, color: '#94a3b8', lineHeight: 18 },
  badgePill: {
    backgroundColor: 'rgba(244, 63, 94, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#f43f5e',
  },
  celebPriceRowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#121826',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  celebTitleText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  celebHallText: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 2,
  },
  celebVegRateText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4ade80',
  },
  celebNonVegRateText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#f87171',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  amenityCard: {
    width: (width - 66) / 2,
    backgroundColor: '#121826',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  amenityIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amenityVal: {
    fontSize: 12,
    fontWeight: '800',
    color: '#ffffff',
  },
  amenitySub: {
    fontSize: 10,
    color: '#64748b',
    marginTop: 1,
  },
  policiesCard: {
    backgroundColor: '#090d16',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  policiesTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748b',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  policyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#161f30',
  },
  policyKey: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
    minWidth: 110,
  },
  policyVal: {
    fontSize: 11,
    fontWeight: '600',
    color: '#e2e8f0',
    flex: 1,
  },
  addonCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#121826',
    borderWidth: 1,
    borderColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  addonName: {
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  addonDesc: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  addonPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: '#38bdf8',
  },
  mapsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#1d4ed8',
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  mapsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  photoThumbWrapper: {
    width: 140,
    height: 95,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#1e293b',
    position: 'relative',
    backgroundColor: '#0f172a',
  },
  photoThumb: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  photoIndexBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  photoIndexText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
});
