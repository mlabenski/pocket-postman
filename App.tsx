import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import RequestForm from './components/RequestForm';

export default function App() {
  return (
    <View style={styles.container}>
      <RequestForm />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
});
