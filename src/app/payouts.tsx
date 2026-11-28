import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  BackHandler,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import {
  ArrowLeft,
  Wallet,
  IndianRupee,
  Clock,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  Sparkles,
  ExternalLink,
  AlertCircle,
} from 'lucide-react-native';
import PartnerDatabase, { PartnerSession } from '../services/partnerDatabase';
import { PARTNER_API } from '../constants/api';

export default function PartnerPayoutsScreen() {
  const [session, setSession] = useState<PartnerSession | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onBack = () => {
      if (router.canGoBack()) router.back();
      else router.replace('/(tabs)');
      return true;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, []);

  const loadFinancials = useCallback(async () => {
    try {
      setErrorMsg(null);
      const s = await PartnerDatabase.getSession();
      setSession(s);
      if (!s?.token) {
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const [meRes, payoutRes, walletRes] = await Promise.all([
        fetch(`${PARTNER_API}/me`, { headers: { Authorization: `Bearer ${s.token}` } }).catch(() => null),
        fetch(`${PARTNER_API}/payouts`, { headers: { Authorization: `Bearer ${s.token}` } }).catch(() => null),
        fetch(`${PARTNER_API}/wallet`, { headers: { Authorization: `Bearer ${s.token}` } }).catch(() => null),
      ]);

      if (meRes?.ok) {
        const meJson = await meRes.json().catch(() => null);
        if (meJson?.success && meJson?.data) {
          const merged = { ...s, ...meJson.data, token: s.token };
          setSession(merged);
          await PartnerDatabase.saveSession(merged);
        }
      }

      if (payoutRes?.ok) {
        const pJson = await payoutRes.json().catch(() => null);
        if (pJson?.success) {
          if (Array.isArray(pJson.data)) setPayouts(pJson.data);
          if (typeof pJson.walletBalance === 'number') setWalletBalance(pJson.walletBalance);
        }
      } else if (payoutRes) {
        setErrorMsg('Unable to load latest settlement ledger.');
      }

      if (walletRes?.ok) {
        const wJson = await walletRes.json().catch(() => null);
        if (wJson?.success) {
          if (typeof wJson.walletBalance === 'number') setWalletBalance(wJson.walletBalance);
          if (Array.isArray(wJson.transactions)) setTransactions(wJson.transactions);
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not load payout history.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadFinancials();
    }, [loadFinancials])
  );

  const subActive = session?.subscriptionStatus === 'ACTIVE';
  const totalSettled = payouts
    .filter((p) => String(p.status || '').toUpperCase() === 'PROCESSED' || String(p.status || '').toUpperCase() === 'SETTLED')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#070a12" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}>
          <ArrowLeft size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wallet, Payouts & Hosting Plan</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadFinancials();
            }}
            tintColor="#3b82f6"
          />
        }
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text style={styles.loadingText}>Loading settlement ledger...</Text>
          </View>
        ) : (
          <>
            {errorMsg && (
              <View style={styles.errorBanner}>
                <AlertCircle size={16} color="#f87171" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {/* Wallet Summary Card */}
            <View style={styles.heroCard}>
              <View style={styles.heroTop}>
                <View style={styles.walletIconBox}>
                  <Wallet size={22} color="#60a5fa" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.heroLabel}>Settlement Wallet Balance</Text>
                  <Text style={styles.heroAmount}>₹{Number(walletBalance || session?.walletBalance || 0).toLocaleString('en-IN')}</Text>
                </View>
              </View>
              <Text style={styles.heroNote}>
                95% of gross booking value is credited automatically after verified customer Completion OTP (5% HappyLokam platform commission).
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.miniStat}>
                  <Text style={styles.miniLabel}>Settled Payouts</Text>
                  <Text style={styles.miniVal}>₹{totalSettled.toLocaleString('en-IN')}</Text>
                </View>
                <View style={styles.miniStat}>
                  <Text style={styles.miniLabel}>Bank KYC</Text>
                  <Text style={[styles.miniVal, { color: session?.bankAccount ? '#34d399' : '#fbbf24' }]}>
                    {session?.bankAccount ? `•••• ${String(session.bankAccount).slice(-4)}` : 'Setup Needed'}
                  </Text>
                </View>
              </View>
              {!session?.bankAccount && (
                <TouchableOpacity style={styles.kycCta} onPress={() => router.push('/kyc')}>
                  <CreditCard size={15} color="#ffffff" />
                  <Text style={styles.kycCtaText}>Configure Bank Account for Payouts</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Partner ₹99/mo Subscription Card */}
            <View style={styles.subCard}>
              <View style={styles.subRow}>
                <Sparkles size={18} color={subActive ? '#34d399' : '#fbbf24'} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.subTitle}>
                    Partner Cloud Hosting Plan • ₹99/month
                  </Text>
                  <Text style={styles.subDesc}>
                    {subActive
                      ? `ACTIVE${session?.subscriptionEnd ? ` until ${new Date(session.subscriptionEnd).toLocaleDateString('en-IN')}` : ''}`
                      : 'Free Trial / Inactive • Activate on Partner Web Portal to keep live server hosting active'}
                  </Text>
                </View>
                <View style={[styles.statusBadge, subActive ? styles.badgeGreen : styles.badgeAmber]}>
                  <Text style={[styles.badgeText, { color: subActive ? '#34d399' : '#fbbf24' }]}>
                    {subActive ? 'ACTIVE' : 'PENDING'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.managePlanBtn}
                onPress={() => Linking.openURL('https://happylokam.com/partner/subscription').catch(() => {})}
              >
                <Text style={styles.managePlanText}>Manage Hosting Subscription (Web)</Text>
                <ExternalLink size={14} color="#60a5fa" />
              </TouchableOpacity>
            </View>

            {/* Payout History */}
            <Text style={styles.sectionTitle}>Settlement Payout History ({payouts.length})</Text>
            {payouts.length === 0 ? (
              <View style={styles.emptyBox}>
                <IndianRupee size={28} color="#475569" />
                <Text style={styles.emptyTitle}>No Payout Settlements Yet</Text>
                <Text style={styles.emptySub}>
                  Complete a customer celebration by verifying the Completion OTP to unlock settlement payouts.
                </Text>
              </View>
            ) : (
              payouts.map((p: any, idx: number) => (
                <View key={p.id || idx} style={styles.txCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>
                      Payout Settlement {p.bookingId ? `• #${String(p.bookingId).slice(-6).toUpperCase()}` : ''}
                    </Text>
                    <Text style={styles.txSub}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                      {p.grossAmount ? ` • Gross ₹${Number(p.grossAmount).toLocaleString('en-IN')}` : ''}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.txAmount}>₹{Number(p.amount || 0).toLocaleString('en-IN')}</Text>
                    <Text style={[styles.txStatus, { color: p.status === 'PROCESSED' ? '#34d399' : '#fbbf24' }]}>
                      {p.status || 'PENDING'}
                    </Text>
                  </View>
                </View>
              ))
            )}

            {/* Wallet Ledger Transactions */}
            <Text style={[styles.sectionTitle, { marginTop: 22 }]}>Wallet Transactions ({transactions.length})</Text>
            {transactions.length === 0 ? (
              <View style={styles.emptyBox}>
                <ShieldCheck size={26} color="#475569" />
                <Text style={styles.emptyTitle}>No Ledger Activity</Text>
                <Text style={styles.emptySub}>Booking credits, referral bonuses, and payout debits appear here.</Text>
              </View>
            ) : (
              transactions.map((t: any, idx: number) => {
                const isCredit = String(t.type || '').toUpperCase() === 'CREDIT';
                return (
                  <View key={t.id || idx} style={styles.txCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.txTitle}>{t.description || (isCredit ? 'Wallet Credit' : 'Wallet Debit')}</Text>
                      <Text style={styles.txSub}>
                        {t.createdAt ? new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                      </Text>
                    </View>
                    <Text style={[styles.txAmount, { color: isCredit ? '#34d399' : '#f87171' }]}>
                      {isCredit ? '+' : '-'}₹{Number(t.amount || 0).toLocaleString('en-IN')}
                    </Text>
                  </View>
                );
              })
            )}
          </>
        )}
      </ScrollView>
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
    borderBottomColor: '#1e293b',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#0f172a',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#ffffff' },
  scroll: { padding: 16, paddingBottom: 40 },
  centerBox: { paddingVertical: 60, alignItems: 'center' },
  loadingText: { color: '#94a3b8', marginTop: 12, fontSize: 13 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(239,68,68,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    marginBottom: 14,
  },
  errorText: { color: '#f87171', fontSize: 12, fontWeight: '600', flex: 1 },
  heroCard: {
    backgroundColor: '#0f1a2e',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1e3a8a',
    marginBottom: 16,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  walletIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(59,130,246,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLabel: { fontSize: 12, color: '#94a3b8', fontWeight: '600' },
  heroAmount: { fontSize: 28, fontWeight: '900', color: '#ffffff', marginTop: 2 },
  heroNote: { fontSize: 11.5, color: '#cbd5e1', lineHeight: 17, marginBottom: 14 },
  statsRow: { flexDirection: 'row', gap: 12 },
  miniStat: { flex: 1, backgroundColor: '#090d16', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#1e293b' },
  miniLabel: { fontSize: 10.5, color: '#94a3b8', fontWeight: '600' },
  miniVal: { fontSize: 15, fontWeight: '800', color: '#ffffff', marginTop: 4 },
  kycCta: {
    marginTop: 14,
    backgroundColor: '#2563eb',
    paddingVertical: 11,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  kycCtaText: { color: '#ffffff', fontSize: 13, fontWeight: '700' },
  subCard: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 20,
  },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  subTitle: { fontSize: 14, fontWeight: '800', color: '#ffffff' },
  subDesc: { fontSize: 11.5, color: '#94a3b8', marginTop: 3 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  badgeGreen: { backgroundColor: 'rgba(52,211,153,0.12)', borderColor: '#059669' },
  badgeAmber: { backgroundColor: 'rgba(251,191,36,0.12)', borderColor: '#b45309' },
  badgeText: { fontSize: 10, fontWeight: '800' },
  managePlanBtn: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  managePlanText: { color: '#60a5fa', fontSize: 12.5, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#ffffff', marginBottom: 10 },
  emptyBox: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#ffffff', marginTop: 10 },
  emptySub: { fontSize: 12, color: '#94a3b8', textAlign: 'center', marginTop: 4, lineHeight: 18 },
  txCard: {
    backgroundColor: '#0f172a',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  txTitle: { fontSize: 13.5, fontWeight: '700', color: '#ffffff' },
  txSub: { fontSize: 11.5, color: '#94a3b8', marginTop: 3 },
  txAmount: { fontSize: 15, fontWeight: '900', color: '#ffffff' },
  txStatus: { fontSize: 10, fontWeight: '800', marginTop: 3 },
});
