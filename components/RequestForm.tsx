import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';

interface Response {
  status: number;
  statusText: string;
  data: string;
  headers: Record<string, string>;
}

export default function RequestForm() {
  const [url, setUrl] = useState('');
  const [xmlData, setXmlData] = useState('');
  const [response, setResponse] = useState<Response | null>(null);
  const [loading, setLoading] = useState(false);

  const sendRequest = async () => {
    if (!url.trim()) {
      Alert.alert('Error', 'Please enter a URL');
      return;
    }

    setLoading(true);
    setResponse(null);

    try {
      const fetchResponse = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/xml',
        },
        body: xmlData,
        ...(Platform.OS === 'android' && {
          agent: false,
          rejectUnauthorized: false,
        }),
      });

      const responseText = await fetchResponse.text();
      
      const responseHeaders: Record<string, string> = {};
      fetchResponse.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      setResponse({
        status: fetchResponse.status,
        statusText: fetchResponse.statusText,
        data: responseText,
        headers: responseHeaders,
      });
    } catch (error) {
      console.log('Request error:', error);
      let errorMessage = 'Unknown error occurred';
      
      if (error instanceof TypeError) {
        if (error.message.includes('Network request failed')) {
          errorMessage = 'Network error - Check:\n• Device connectivity\n• Server is running\n• Correct IP/Port\n• Firewall settings';
        } else {
          errorMessage = `Network error: ${error.message}`;
        }
      } else {
        errorMessage = `Request failed: ${error}`;
      }
      
      Alert.alert('Request Failed', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Postman Clone</Text>
      
      <View style={styles.section}>
        <Text style={styles.label}>URL (IP:Port/endpoint)</Text>
        <TextInput
          style={styles.input}
          value={url}
          onChangeText={setUrl}
          placeholder="http://192.168.1.100:3000/api/endpoint"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>XML Data</Text>
        <TextInput
          style={[styles.input, styles.xmlInput]}
          value={xmlData}
          onChangeText={setXmlData}
          placeholder="Enter XML data here..."
          multiline
          numberOfLines={8}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={sendRequest}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Sending...' : 'Send POST Request'}
        </Text>
      </TouchableOpacity>

      {response && (
        <View style={styles.responseContainer}>
          <Text style={styles.responseTitle}>Response</Text>
          
          <View style={styles.statusContainer}>
            <Text style={styles.statusText}>
              Status: {response.status} {response.statusText}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Headers:</Text>
          <View style={styles.headersContainer}>
            {Object.entries(response.headers).map(([key, value]) => (
              <Text key={key} style={styles.headerText}>
                {key}: {value}
              </Text>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Response Body:</Text>
          <ScrollView style={styles.responseBody}>
            <Text style={styles.responseText}>{response.data}</Text>
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  xmlInput: {
    height: 120,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  responseContainer: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    marginTop: 10,
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  statusContainer: {
    backgroundColor: '#e8f5e8',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d5a2d',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
    color: '#333',
  },
  headersContainer: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  headerText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  responseBody: {
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 4,
    maxHeight: 200,
  },
  responseText: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#333',
  },
});