import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StatusBar, Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Mail, Lock, ArrowRight, Eye, EyeOff, Briefcase, X, KeyRound, CheckCircle2 } from 'lucide-react-native';
import { PARTNER_API, API_BASE_URL } from '../constants/api';
import PartnerDatabase from '../services/partnerDatabase';
import { syncPartnerDeviceTokenWithBackend, getCachedPushToken } from '../services/pushNotifications';

export default function LoginScreen() {
  const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [loginOtpTimer, setLoginOtpTimer] = useState(0);
  const [loginOtpSending, setLoginOtpSending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot Password States
  const [forgotModalVisible, setForgotModalVisible] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [resetOtpTimer, setResetOtpTimer] = useState(0);

  useEffect(() => {
    let interval: any;
    if (loginOtpTimer > 0) {
      interval = setInterval(() => {
        setLoginOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [loginOtpTimer]);

  useEffect(() => {
    let interval: any;
    if (resetOtpTimer > 0) {
      interval = setInterval(() => {
        setResetOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resetOtpTimer]);

  const handleOpenForgot = () => {
    setForgotInput(email.trim());
    setForgotOtp('');
    setNewPassword('');
    setForgotError('');
    setForgotSuccess('');
    setForgotStep(1);
    setForgotModalVisible(true);
  };

  const handleSendResetOtp = async () => {
    if (!forgotInput.trim()) {
      setForgotError('Please enter your registered email or phone number.');
      return;
    }
    setForgotError('');
    setForgotLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneOrEmail: forgotInput.trim(), purpose: 'RESET_PASSWORD', role: 'PARTNER' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to send OTP verification code.');
      }
      setResetOtpTimer(60);
      setForgotStep(2);
      setForgotSuccess(json.otp ? `OTP generated: ${json.otp}. Enter OTP & your new password.` : (json.message || 'Verification OTP issued. Please enter OTP & your new password.'));
    } catch (e: any) {
      setForgotError(e?.message || 'Network error while requesting verification OTP. Please retry.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSendLoginOtp = async () => {
    if (!email.trim()) {
      setError('Please enter your registered email, phone number, or HLP ID.');
      return;
    }
    setError('');
    setLoginOtpSending(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneOrEmail: email.trim(), purpose: 'LOGIN', role: 'PARTNER' }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to send login OTP.');
      }
      setLoginOtpTimer(60);
      setSuccessMsg(json.otp ? `Login OTP generated: ${json.otp}. Enter OTP to sign in.` : (json.message || 'Login OTP sent. Please check your phone or email.'));
    } catch (e: any) {
      setError(e?.message || 'Network error while requesting login OTP.');
    } finally {
      setLoginOtpSending(false);
    }
  };

  const handleConfirmResetPassword = async () => {
    if (!forgotOtp.trim() || forgotOtp.trim().length < 4) {
      setForgotError('Please enter the 4-digit or 6-digit OTP code.');
      return;
    }
    if (!newPassword.trim() || newPassword.trim().length < 6) {
      setForgotError('New password must be at least 6 characters long.');
      return;
    }

    setForgotError('');
    setForgotLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneOrEmail: forgotInput.trim(),
          otp: forgotOtp.trim(),
          newPassword: newPassword.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Invalid OTP or password reset failed.');
      }

      setForgotLoading(false);
      setForgotModalVisible(false);
      setEmail(forgotInput.trim());
      setPassword(newPassword.trim());
      setError('');
      setSuccessMsg('Password reset successful! Sign in with your new password.');
    } catch (e: any) {
      setForgotLoading(false);
      setForgotError(e?.message || 'Unable to reset password. Check your OTP and connection.');
    }
  };

  const handleLogin = async () => {
    // 1. Instant OTP Login
    if (loginMode === 'otp') {
      if (!email.trim() || !loginOtp.trim()) {
        setError('Please enter your email/phone and the 6-digit OTP.');
        return;
      }
      setError('');
      setLoading(true);

      try {
        const res = await fetch(`${API_BASE_URL}/auth/login-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phoneOrEmail: email.trim(), otp: loginOtp.trim() }),
        });

        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.success) {
          setError(json.error || 'OTP login failed. Invalid or expired code.');
          setLoading(false);
          return;
        }

        const sessionData = json.user ? { ...json.user, token: json.token } : json.data;
        await PartnerDatabase.saveSession(sessionData);

        const pushTok = await getCachedPushToken();
        if (pushTok && sessionData?.token) {
          void syncPartnerDeviceTokenWithBackend(pushTok, sessionData.token);
        }

        router.replace('/(tabs)');
      } catch (e: any) {
        setError('Network error. Check your connection.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // 2. Standard Password Login
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email/phone and password.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const clean = email.trim();
      const payload = clean.toUpperCase().startsWith('HLP')
        ? { hlpId: clean, password }
        : clean.includes('@')
        ? { email: clean, password }
        : { phone: clean, password };

      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        setError(json.error || 'Login failed.');
        setLoading(false);
        return;
      }

      const sessionData = json.user ? { ...json.user, token: json.token } : json.data;
      await PartnerDatabase.saveSession(sessionData);

      const pushTok = await getCachedPushToken();
      if (pushTok && sessionData?.token) {
        void syncPartnerDeviceTokenWithBackend(pushTok, sessionData.token);
      }

      router.replace('/(tabs)');
    } catch (e: any) {
      setError('Network error. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070a12" />
      <View style={styles.aura1} />
      <View style={styles.aura2} />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Briefcase size={28} color="#ffffff" />
            </View>
            <Text style={styles.title}>Partner Login</Text>
            <Text style={styles.subtitle}>Sign in to manage your business on happylokam</Text>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            {successMsg ? (
              <View style={styles.modalSuccessBanner}>
                <Text style={styles.modalSuccessText}>{successMsg}</Text>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Mode Switcher */}
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
              <TouchableOpacity
                onPress={() => setLoginMode('password')}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  alignItems: 'center',
                  backgroundColor: loginMode === 'password' ? 'rgba(37, 99, 235, 0.2)' : '#121622',
                  borderWidth: 1,
                  borderColor: loginMode === 'password' ? '#2563eb' : '#1c2333',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: loginMode === 'password' ? '#60a5fa' : '#64748b' }}>
                  Password Login
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setLoginMode('otp')}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  alignItems: 'center',
                  backgroundColor: loginMode === 'otp' ? 'rgba(37, 99, 235, 0.2)' : '#121622',
                  borderWidth: 1,
                  borderColor: loginMode === 'otp' ? '#2563eb' : '#1c2333',
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: loginMode === 'otp' ? '#60a5fa' : '#64748b' }}>
                  Instant OTP Login
                </Text>
              </TouchableOpacity>
            </View>

            {loginMode === 'otp' ? (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>HLP ID, Email, or Phone</Text>
                  <View style={[styles.inputRow, { paddingRight: 6 }]}>
                    <Mail size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. HLP-1024 or email or phone"
                      placeholderTextColor="#475569"
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={handleSendLoginOtp}
                      disabled={loginOtpSending || loginOtpTimer > 0}
                      style={{
                        backgroundColor: loginOtpTimer > 0 ? '#334155' : '#2563eb',
                        borderRadius: 10,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                      }}
                    >
                      {loginOtpSending ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                      ) : (
                        <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>
                          {loginOtpTimer > 0 ? `${loginOtpTimer}s` : 'Send OTP'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>6-Digit Login OTP</Text>
                  <View style={styles.inputRow}>
                    <KeyRound size={18} color="#64748b" />
                    <TextInput
                      style={[styles.input, { letterSpacing: 4, fontWeight: '700' }]}
                      placeholder="••••••"
                      placeholderTextColor="#475569"
                      value={loginOtp}
                      onChangeText={setLoginOtp}
                      keyboardType="numeric"
                      maxLength={6}
                    />
                  </View>
                </View>
              </>
            ) : (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>HLP ID, Email, or Phone</Text>
                  <View style={styles.inputRow}>
                    <Mail size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="partner@example.com or HLP ID"
                      placeholderTextColor="#475569"
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Password</Text>
                  <View style={styles.inputRow}>
                    <Lock size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••"
                      placeholderTextColor="#475569"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity style={styles.forgotLinkRow} onPress={handleOpenForgot}>
                  <Text style={styles.forgotLinkText}>Forgot Password?</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={[styles.loginBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.88}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.loginBtnText}>{loginMode === 'otp' ? 'Verify OTP & Sign In' : 'Sign In'}</Text>
                  <ArrowRight size={18} color="#ffffff" />
                </View>
              )}
            </TouchableOpacity>

          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to happylokam?</Text>
            <TouchableOpacity onPress={() => router.push('/signup')}>
              <Text style={styles.footerLink}> Register as Partner</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal visible={forgotModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <KeyRound size={20} color="#60a5fa" />
                <Text style={styles.modalTitle}>Reset Password</Text>
              </View>
              <TouchableOpacity onPress={() => setForgotModalVisible(false)}>
                <X size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {forgotError ? (
              <View style={styles.modalErrorBanner}>
                <Text style={styles.modalErrorText}>{forgotError}</Text>
              </View>
            ) : null}

            {forgotSuccess ? (
              <View style={styles.modalSuccessBanner}>
                <Text style={styles.modalSuccessText}>{forgotSuccess}</Text>
              </View>
            ) : null}

            {forgotStep === 1 ? (
              <View>
                <Text style={styles.modalSub}>
                  Enter your registered partner email address or phone number to receive a verification OTP code.
                </Text>

                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalLabel}>Email or Phone Number</Text>
                  <View style={styles.modalInputRow}>
                    <Mail size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="partner@example.com or 9876543210"
                      placeholderTextColor="#475569"
                      value={forgotInput}
                      onChangeText={setForgotInput}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.modalSubmitBtn, (forgotLoading || resetOtpTimer > 0) && { opacity: 0.7 }]}
                  disabled={forgotLoading || resetOtpTimer > 0}
                  onPress={handleSendResetOtp}
                  activeOpacity={0.88}
                >
                  {forgotLoading ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.modalSubmitBtnText}>
                      {resetOtpTimer > 0 ? `Resend in ${resetOtpTimer}s` : 'Send OTP Code'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <Text style={styles.modalSub}>
                  Enter the verification code received on {forgotInput} and choose your new password.
                </Text>

                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalLabel}>4-Digit / 6-Digit OTP</Text>
                  <View style={styles.modalInputRow}>
                    <Lock size={18} color="#64748b" />
                    <TextInput
                      style={[styles.input, { letterSpacing: 4, fontWeight: '700' }]}
                      placeholder="••••"
                      placeholderTextColor="#475569"
                      value={forgotOtp}
                      onChangeText={setForgotOtp}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <View style={styles.modalInputGroup}>
                  <Text style={styles.modalLabel}>New Password (Min 6 Characters)</Text>
                  <View style={styles.modalInputRow}>
                    <Lock size={18} color="#64748b" />
                    <TextInput
                      style={styles.input}
                      placeholder="••••••••"
                      placeholderTextColor="#475569"
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showNewPassword}
                    />
                    <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      {showNewPassword ? <EyeOff size={18} color="#64748b" /> : <Eye size={18} color="#64748b" />}
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.modalSubmitBtn, forgotLoading && { opacity: 0.7 }]}
                  disabled={forgotLoading}
                  onPress={handleConfirmResetPassword}
                  activeOpacity={0.88}
                >
                  {forgotLoading ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.modalSubmitBtnText}>Reset Password & Return</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={{ alignSelf: 'center', marginTop: 14 }}
                  onPress={() => setForgotStep(1)}
                >
                  <Text style={{ fontSize: 13, color: '#94a3b8', fontWeight: '600' }}>
                    Didn't get code? Change email / Resend
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070a12' },
  aura1: { position: 'absolute', top: -60, left: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(37, 99, 235, 0.12)' },
  aura2: { position: 'absolute', bottom: 100, right: -50, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(99, 102, 241, 0.08)' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 32 },
  logoBox: {
    width: 64, height: 64, borderRadius: 20, backgroundColor: '#2563eb',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    shadowColor: '#2563eb', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10,
  },
  title: { fontSize: 26, fontWeight: '900', color: '#ffffff' },
  subtitle: { fontSize: 13, color: '#94a3b8', marginTop: 6, textAlign: 'center' },
  formCard: {
    backgroundColor: '#0d1117', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: '#1c2333',
  },
  errorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)', borderRadius: 10, padding: 12, marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  errorText: { fontSize: 13, color: '#f87171', fontWeight: '600' },
  inputGroup: { marginBottom: 18 },
  label: { fontSize: 12, fontWeight: '700', color: '#94a3b8', marginBottom: 8, letterSpacing: 0.5 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#121622', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14,
    borderWidth: 1, borderColor: '#1c2333',
  },
  input: { flex: 1, fontSize: 15, color: '#e2e8f0', fontWeight: '500' },
  forgotLinkRow: {
    alignSelf: 'flex-end',
    marginBottom: 16,
    marginTop: -6,
  },
  forgotLinkText: {
    fontSize: 13,
    color: '#60a5fa',
    fontWeight: '600',
  },
  loginBtn: {
    backgroundColor: '#2563eb', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 8,
    shadowColor: '#2563eb', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  loginBtnText: { fontSize: 16, fontWeight: '800', color: '#ffffff' },
  demoBtn: {
    marginTop: 12,
    backgroundColor: 'rgba(37, 99, 235, 0.12)',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(37, 99, 235, 0.35)',
  },
  demoBtnText: { fontSize: 13, fontWeight: '700', color: '#60a5fa' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { fontSize: 14, color: '#64748b' },
  footerLink: { fontSize: 14, fontWeight: '700', color: '#60a5fa' },
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#0d1117',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
  },
  modalSub: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 18,
    marginBottom: 16,
  },
  modalErrorBanner: {
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  modalErrorText: {
    fontSize: 12,
    color: '#f87171',
    fontWeight: '600',
  },
  modalSuccessBanner: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  modalSuccessText: {
    fontSize: 12,
    color: '#4ade80',
    fontWeight: '600',
  },
  modalInputGroup: {
    marginBottom: 14,
  },
  modalLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94a3b8',
    marginBottom: 6,
  },
  modalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#121622',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  modalSubmitBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  modalSubmitBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
});
