import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function TeacherDashboard({ user, onLogout }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome, {user?.name}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <Text style={styles.coming}>🚧 Teacher Dashboard Coming Soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#f8fafc' },
  header: { backgroundColor:'#7c3aed', padding:20, paddingTop:50, flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  title: { fontSize:18, fontWeight:'800', color:'white' },
  logoutBtn: { backgroundColor:'rgba(255,255,255,0.2)', paddingHorizontal:14, paddingVertical:8, borderRadius:10 },
  logoutText: { color:'white', fontSize:12, fontWeight:'700' },
  content: { flex:1, justifyContent:'center', alignItems:'center' },
  coming: { fontSize:18, color:'#64748b' },
});