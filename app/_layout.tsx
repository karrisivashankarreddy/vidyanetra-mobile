import { useState } from 'react';
import { View } from 'react-native';
import LoginScreen from '../screens/LoginScreen';
import ParentDashboard from '../screens/ParentDashboard';
import TeacherDashboard from '../screens/TeacherDashboard';

export default function RootLayout() {
  const [screen, setScreen] = useState('login');
  const [user, setUser] = useState(null);

  function onLogin(userData) {
    setUser(userData);
    setScreen(userData.role);
  }

  function onLogout() {
    setUser(null);
    setScreen('login');
  }

  return (
    <View style={{flex:1}}>
      {screen === 'login' && <LoginScreen onLogin={onLogin} />}
      {screen === 'parent' && <ParentDashboard user={user} onLogout={onLogout} />}
      {screen === 'teacher' && <TeacherDashboard user={user} onLogout={onLogout} />}
    </View>
  );
}