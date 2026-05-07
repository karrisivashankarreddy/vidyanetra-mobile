import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import API from '../api';

const roles = [
  { id: 'teacher', icon: '📚', label: 'Teacher' },
  { id: 'parent', icon: '👨‍👩‍👧', label: 'Parent' }
];

export default function LoginScreen({ onLogin }) {
  const [role, setRole] = useState('parent');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  async function doLogin() {
    if (!email || !password) { Alert.alert('Error', 'Please enter email and password'); return; }
    setLoading(true);
    try {
      const res = await API.post('/login', { email, password, role });
      onLogin({ name: res.data.name, role });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed';
      Alert.alert('Login Failed', msg);
    } finally { setLoading(false); }
  }

  return (
    <ScrollView contentContainerStyle={styles.bg}>
      <View style={styles.card}>
        {/* Brand */}
        <View style={styles.brand}>
          <View style={styles.brandIcon}><Text style={{fontSize:24}}>🎓</Text></View>
          <View>
            <Text style={styles.brandName}>VidyaNetra</Text>
            <Text style={styles.brandSub}>SCHOOL MANAGEMENT</Text>
          </View>
        </View>
        <Text style={styles.tagline}>Select your role and sign in</Text>

        {/* Role Cards */}
        <View style={styles.roleRow}>
          {roles.map(r => (
            <TouchableOpacity key={r.id} onPress={() => setRole(r.id)}
              style={[styles.roleCard, role === r.id && styles.roleCardActive]}>
              <Text style={styles.roleIcon}>{r.icon}</Text>
              <Text style={[styles.roleLabel, role === r.id && styles.roleLabelActive]}>{r.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Email */}
        <View style={styles.field}>
          <Text style={styles.fieldIcon}>✉️</Text>
          <TextInput style={styles.input} placeholder="Email Address"
            value={email} onChangeText={setEmail}
            keyboardType="email-address" autoCapitalize="none" />
        </View>

        {/* Password */}
        <View style={styles.field}>
          <Text style={styles.fieldIcon}>🔒</Text>
          <TextInput style={styles.input} placeholder="Password"
            value={password} onChangeText={setPassword}
            secureTextEntry={!showPass} />
          <TouchableOpacity onPress={() => setShowPass(!showPass)}>
            <Text style={styles.fieldIcon}>{showPass ? '🙈' : '👁️'}</Text>
          </TouchableOpacity>
        </View>

        {/* Login Button */}
        <TouchableOpacity style={styles.loginBtn} onPress={doLogin} disabled={loading}>
          <Text style={styles.loginBtnText}>{loading ? 'Signing in...' : 'Sign In →'}</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>VidyaNetra © 2026</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bg: { flexGrow:1, background:'#2563eb', backgroundColor:'#2563eb', justifyContent:'center', alignItems:'center', padding:16 },
  card: { backgroundColor:'white', borderRadius:20, padding:24, width:'100%', maxWidth:400 },
  brand: { flexDirection:'row', alignItems:'center', gap:12, marginBottom:8 },
  brandIcon: { width:48, height:48, backgroundColor:'#2563eb', borderRadius:14, justifyContent:'center', alignItems:'center' },
  brandName: { fontSize:22, fontWeight:'800', color:'#1e293b' },
  brandSub: { fontSize:9, color:'#2563eb', fontWeight:'700', letterSpacing:2 },
  tagline: { fontSize:13, color:'#64748b', marginBottom:20, paddingBottom:16, borderBottomWidth:1, borderBottomColor:'#e2e8f0' },
  roleRow: { flexDirection:'row', gap:10, marginBottom:20 },
  roleCard: { flex:1, padding:12, borderWidth:2, borderColor:'#e2e8f0', borderRadius:14, alignItems:'center', backgroundColor:'#f8fafc' },
  roleCardActive: { borderColor:'#2563eb', backgroundColor:'#eff6ff' },
  roleIcon: { fontSize:24, marginBottom:4 },
  roleLabel: { fontSize:12, fontWeight:'700', color:'#64748b' },
  roleLabelActive: { color:'#2563eb' },
  field: { flexDirection:'row', alignItems:'center', gap:10, borderWidth:1.5, borderColor:'#e2e8f0', borderRadius:12, padding:12, marginBottom:12, backgroundColor:'#f8faff' },
  fieldIcon: { fontSize:16 },
  input: { flex:1, fontSize:14, color:'#1e293b' },
  loginBtn: { backgroundColor:'#2563eb', borderRadius:12, padding:14, alignItems:'center', marginBottom:10 },
  loginBtnText: { color:'white', fontSize:15, fontWeight:'800' },
  footer: { textAlign:'center', fontSize:11, color:'#94a3b8', marginTop:8 },
});