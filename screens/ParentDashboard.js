import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import API from '../api';

export default function ParentDashboard({ user, onLogout }) {
  const [screen, setScreen] = useState('home');
  const [upiList, setUpiList] = useState([]);
  const [payAmount, setPayAmount] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);

  useEffect(() => { loadUpi(); }, []);

  async function loadUpi() {
    try {
      const res = await API.get('/upi-settings');
      setUpiList(res.data);
    } catch(e) {}
  }

  async function payNow() {
  if (!payAmount || payAmount <= 0) { Alert.alert('Error', 'Enter valid amount'); return; }
  if (upiList.length === 0) { Alert.alert('Error', 'No UPI ID configured by school'); return; }
  const upiId = upiList[0].upi_id;
  const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&am=${payAmount}&cu=INR`;
  
  try {
    const supported = await Linking.canOpenURL(upiUrl);
    
    // Log attempt
    await API.post('/log-payment', {
      upi_id: upiId,
      amount: payAmount,
      status: supported ? 'attempted' : 'failed',
      error: supported ? null : 'No UPI app found',
      device: `Android`
    });

    if (supported) {
      await Linking.openURL(upiUrl);
      // After returning from UPI app ask user
      Alert.alert(
        'Payment Status',
        'Was your payment successful?',
        [
          { text: 'Yes ✅', onPress: () => logPaymentResult(upiId, payAmount, 'success') },
          { text: 'No ❌', onPress: () => logPaymentResult(upiId, payAmount, 'failed') },
        ]
      );
    } else {
      Alert.alert('Error', 'No UPI app found on this device');
    }
  } catch(e) {
    // Log error
    await API.post('/log-payment', {
      upi_id: upiId,
      amount: payAmount,
      status: 'error',
      error: e.message,
      device: 'Android'
    }).catch(()=>{});
    Alert.alert('Error', 'Could not open UPI app: ' + e.message);
  }
}

async function logPaymentResult(upiId, amount, status) {
  try {
    await API.post('/log-payment', {
      upi_id: upiId,
      amount: amount,
      status: status,
      error: status === 'failed' ? 'User reported failure' : null,
      device: 'Android'
    });
  } catch(e) {}
}

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>VidyaNetra</Text>
          <Text style={styles.headerSub}>Welcome, {user?.name}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Nav Tabs */}
      <View style={styles.tabs}>
        {[{id:'home',label:'🏠 Home'},{id:'fee',label:'💳 Fee'}].map(t => (
          <TouchableOpacity key={t.id} onPress={() => setScreen(t.id)}
            style={[styles.tab, screen===t.id && styles.tabActive]}>
            <Text style={[styles.tabText, screen===t.id && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {screen === 'home' && (
          <View>
            <View style={styles.welcomeCard}>
              <Text style={styles.welcomeIcon}>👋</Text>
              <Text style={styles.welcomeText}>Welcome back, {user?.name}!</Text>
              <Text style={styles.welcomeSub}>Arjun Sharma – Grade 5-A</Text>
            </View>
            <View style={styles.infoGrid}>
              <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>📊</Text>
                <Text style={styles.infoValue}>95%</Text>
                <Text style={styles.infoLabel}>Attendance</Text>
              </View>
              <View style={styles.infoCard}>
                <Text style={styles.infoIcon}>💰</Text>
                <Text style={styles.infoValue} numberOfLines={1}>Paid ✅</Text>
                <Text style={styles.infoLabel}>Fee Status</Text>
              </View>
            </View>
          </View>
        )}

        {screen === 'fee' && (
          <View>
            {/* Due Card */}
            <View style={styles.dueCard}>
              <View style={{flex:1}}>
                <Text style={styles.dueTitle}>Term 3 Fee – July 2026</Text>
                <Text style={styles.dueSub}>Due: July 1, 2026 · ₹17,000</Text>
              </View>
              <TouchableOpacity style={styles.payBtn} onPress={() => { setPayAmount('17000'); setShowPayModal(true); }}>
                <Text style={styles.payBtnText}>Pay Now</Text>
              </TouchableOpacity>
            </View>

            {/* Fee Breakdown */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Fee Breakdown</Text>
              {[
                {label:'Tuition Fee', amount:'₹12,000'},
                {label:'Lab Fee', amount:'₹1,000'},
                {label:'Sports Fee', amount:'₹1,500'},
                {label:'Transport Fee', amount:'₹2,500'},
              ].map(f => (
                <View key={f.label} style={styles.feeRow}>
                  <Text style={styles.feeLabel}>{f.label}</Text>
                  <Text style={styles.feeAmount}>{f.amount}</Text>
                </View>
              ))}
              <View style={[styles.feeRow, {borderTopWidth:2, borderTopColor:'#e2e8f0', marginTop:8, paddingTop:8}]}>
                <Text style={[styles.feeLabel, {color:'#2563eb', fontWeight:'800'}]}>Total</Text>
                <Text style={[styles.feeAmount, {color:'#2563eb', fontWeight:'800'}]}>₹17,000</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Pay Now Modal */}
      {showPayModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>💳 Pay School Fee</Text>
            <Text style={styles.modalSub}>Enter amount to pay</Text>
            <View style={styles.field}>
              <Text style={styles.fieldIcon}>₹</Text>
              <TextInput style={styles.input} placeholder="Amount"
                value={payAmount} onChangeText={setPayAmount}
                keyboardType="numeric" />
            </View>
            <TouchableOpacity style={styles.payBtn} onPress={payNow}>
              <Text style={styles.payBtnText}>Open UPI App & Pay</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowPayModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#f8fafc' },
  header: { backgroundColor:'#2563eb', padding:20, paddingTop:50, flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  headerTitle: { fontSize:20, fontWeight:'800', color:'white' },
  headerSub: { fontSize:12, color:'#bfdbfe' },
  logoutBtn: { backgroundColor:'rgba(255,255,255,0.2)', padding:'8px 14px', paddingHorizontal:14, paddingVertical:8, borderRadius:10 },
  logoutText: { color:'white', fontSize:12, fontWeight:'700' },
  tabs: { flexDirection:'row', backgroundColor:'white', borderBottomWidth:1, borderBottomColor:'#e2e8f0' },
  tab: { flex:1, padding:14, alignItems:'center', borderBottomWidth:2, borderBottomColor:'transparent' },
  tabActive: { borderBottomColor:'#2563eb' },
  tabText: { fontSize:13, fontWeight:'700', color:'#64748b' },
  tabTextActive: { color:'#2563eb' },
  content: { flex:1, padding:16 },
  welcomeCard: { backgroundColor:'#2563eb', borderRadius:16, padding:20, alignItems:'center', marginBottom:16 },
  welcomeIcon: { fontSize:40, marginBottom:8 },
  welcomeText: { fontSize:18, fontWeight:'800', color:'white' },
  welcomeSub: { fontSize:13, color:'#bfdbfe', marginTop:4 },
  infoGrid: { flexDirection:'row', gap:12, marginBottom:16 },
  infoCard: { flex:1, backgroundColor:'white', borderRadius:14, padding:16, alignItems:'center', borderWidth:1, borderColor:'#e2e8f0' },
  infoIcon: { fontSize:28, marginBottom:8 },
  infoValue: { fontSize:18, fontWeight:'800', color:'#1e293b' },
  infoLabel: { fontSize:11, color:'#64748b', marginTop:2 },
  dueCard: { backgroundColor:'#eff6ff', borderRadius:14, padding:16, flexDirection:'row', alignItems:'center', marginBottom:16, borderWidth:1, borderColor:'#bfdbfe' },
  dueTitle: { fontSize:14, fontWeight:'800', color:'#1e40af' },
  dueSub: { fontSize:12, color:'#3b82f6', marginTop:2 },
  payBtn: { backgroundColor:'#2563eb', borderRadius:10, paddingHorizontal:16, paddingVertical:10 },
  payBtnText: { color:'white', fontSize:13, fontWeight:'800' },
  card: { backgroundColor:'white', borderRadius:14, padding:16, marginBottom:16, borderWidth:1, borderColor:'#e2e8f0' },
  cardTitle: { fontSize:14, fontWeight:'800', color:'#1e293b', marginBottom:12 },
  feeRow: { flexDirection:'row', justifyContent:'space-between', paddingVertical:8, borderBottomWidth:1, borderBottomColor:'#f1f5f9' },
  feeLabel: { fontSize:13, color:'#64748b', fontWeight:'600' },
  feeAmount: { fontSize:13, color:'#1e293b', fontWeight:'700' },
  modalOverlay: { position:'absolute', top:0, left:0, right:0, bottom:0, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', alignItems:'center', padding:16 },
  modalBox: { backgroundColor:'white', borderRadius:20, padding:24, width:'100%', maxWidth:360 },
  modalTitle: { fontSize:18, fontWeight:'800', color:'#1e293b', marginBottom:4 },
  modalSub: { fontSize:13, color:'#64748b', marginBottom:16 },
  field: { flexDirection:'row', alignItems:'center', gap:10, borderWidth:1.5, borderColor:'#e2e8f0', borderRadius:12, padding:12, marginBottom:12, backgroundColor:'#f8faff' },
  fieldIcon: { fontSize:16 },
  input: { flex:1, fontSize:14, color:'#1e293b' },
  cancelBtn: { marginTop:8, padding:12, alignItems:'center', borderWidth:1.5, borderColor:'#e2e8f0', borderRadius:12 },
  cancelText: { fontSize:13, color:'#94a3b8', fontWeight:'700' },
});