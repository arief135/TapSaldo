import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import NfcManager from 'react-native-nfc-manager';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scanCard, ScanResult } from './NfcService';

// Define the internal state structure for a scanned card
interface ScannedCardData {
  name: string;
  balance: number;
}

export default function Index() {
  const [hasNfc, setHasNfc] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [cardData, setCardData] = useState<ScannedCardData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    async function checkNfc() {
      const supported = await NfcManager.isSupported();
      setHasNfc(supported);
      if (supported) {
        await NfcManager.start();
      }
    }
    checkNfc();
  }, []);

  const handleScan = async (): Promise<void> => {
    setIsScanning(true);
    setCardData(null);
    setErrorMsg('');

    const result: ScanResult = await scanCard();

    if (result.success) {
      setCardData({ name: result.cardName, balance: result.balance });
    } else {
      setErrorMsg(result.error ?? 'Unknown error occurred');
    }
    
    setIsScanning(false);
  };

  const formatIDR = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (hasNfc === false) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Your device does not support NFC.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tap & Check</Text>
        <Text style={styles.subtitle}>Indonesian E-Money Reader</Text>
      </View>

      <View style={styles.cardContainer}>
        {isScanning ? (
          <View style={styles.scanState}>
            <ActivityIndicator size="large" color="#4F8EF7" />
            <Text style={styles.scanText}>Ready to Scan</Text>
            <Text style={styles.scanSubText}>Hold your card against the back of your phone</Text>
          </View>
        ) : cardData ? (
          <View style={styles.resultState}>
            <Text style={styles.cardName}>{cardData.name}</Text>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceText}>{formatIDR(cardData.balance)}</Text>
          </View>
        ) : (
          <View style={styles.idleState}>
            <Text style={styles.idleText}>No card scanned yet.</Text>
          </View>
        )}
      </View>

      {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

      <TouchableOpacity 
        style={[styles.button, isScanning && styles.buttonDisabled]} 
        onPress={handleScan}
        disabled={isScanning}
      >
        <Text style={styles.buttonText}>
          {isScanning ? 'Scanning...' : 'Scan Card Now'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', padding: 20, justifyContent: 'space-between' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' },
  header: { marginTop: 40, alignItems: 'center' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF' },
  subtitle: { fontSize: 16, color: '#A0A0A0', marginTop: 8 },
  cardContainer: {
    backgroundColor: '#1E1E1E',
    borderRadius: 20,
    padding: 30,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  scanState: { alignItems: 'center' },
  scanText: { color: '#4F8EF7', fontSize: 20, fontWeight: '600', marginTop: 20 },
  scanSubText: { color: '#A0A0A0', fontSize: 14, textAlign: 'center', marginTop: 10, paddingHorizontal: 20 },
  resultState: { alignItems: 'center', width: '100%' },
  cardName: { color: '#FFFFFF', fontSize: 22, fontWeight: '600', marginBottom: 30 },
  balanceLabel: { color: '#A0A0A0', fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 },
  balanceText: { color: '#4DE595', fontSize: 36, fontWeight: 'bold', marginTop: 5 },
  idleState: { alignItems: 'center' },
  idleText: { color: '#555555', fontSize: 16 },
  errorText: { color: '#FF6B6B', textAlign: 'center', fontSize: 16, marginTop: 20 },
  button: {
    backgroundColor: '#4F8EF7',
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: { backgroundColor: '#2A4474' },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
});