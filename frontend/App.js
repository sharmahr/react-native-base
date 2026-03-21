import React, { useState, useEffect, useCallback } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from "react-native";
import Constants from "expo-constants";

// On web, derive from browser origin. On iOS Simulator, localhost works
// directly. On Android emulator, 10.0.2.2 maps to the host's loopback.
const getApiUrl = () => {
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return window.location.origin.replace(/:\d+$/, ":8000");
  }
  const configured = Constants.expoConfig?.extra?.apiUrl;
  if (configured) return configured;
  if (Platform.OS === "ios") return "http://localhost:8000";
  return "http://10.0.2.2:8000";
};

const API_URL = getApiUrl();

export default function App() {
  const [greeting, setGreeting] = useState("");
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchGreeting = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/hello`);
      const data = await res.json();
      setGreeting(data.message);
    } catch (err) {
      setError("Failed to connect to backend. Is the server running?");
    }
  }, []);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/messages`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGreeting();
    fetchMessages();
  }, [fetchGreeting, fetchMessages]);

  const handleAddMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newMessage }),
      });
      if (res.ok) {
        setNewMessage("");
        fetchMessages();
      }
    } catch (err) {
      console.error("Failed to add message:", err);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await fetch(`${API_URL}/api/messages/${id}`, { method: "DELETE" });
      fetchMessages();
    } catch (err) {
      console.error("Failed to delete message:", err);
    }
  };

  const renderMessage = ({ item }) => (
    <View style={styles.messageRow}>
      <View style={styles.messageContent}>
        <Text style={styles.messageText}>{item.text}</Text>
        <Text style={styles.messageDate}>{item.created_at}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteMessage(item.id)}
      >
        <Text style={styles.deleteButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🚀 React Native + FastAPI</Text>

      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : (
        <Text style={styles.greeting}>{greeting}</Text>
      )}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type a message..."
          value={newMessage}
          onChangeText={setNewMessage}
          onSubmitEditing={handleAddMessage}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddMessage}>
          <Text style={styles.addButtonText}>Send</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Messages (SQLite)</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#4f46e5" />
      ) : messages.length === 0 ? (
        <Text style={styles.emptyText}>
          No messages yet. Add one above!
        </Text>
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMessage}
          style={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
  },
  greeting: {
    fontSize: 18,
    color: "#4f46e5",
    marginBottom: 24,
  },
  error: {
    fontSize: 16,
    color: "#dc2626",
    marginBottom: 24,
    textAlign: "center",
  },
  inputRow: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 500,
    marginBottom: 24,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#fff",
    marginRight: 8,
  },
  addButton: {
    backgroundColor: "#4f46e5",
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
    alignSelf: "flex-start",
    maxWidth: 500,
    width: "100%",
  },
  list: {
    width: "100%",
    maxWidth: 500,
  },
  messageRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
  },
  messageContent: {
    flex: 1,
  },
  messageText: {
    fontSize: 16,
    color: "#1f2937",
  },
  messageDate: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
  },
  deleteButton: {
    marginLeft: 12,
    backgroundColor: "#fee2e2",
    borderRadius: 6,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonText: {
    color: "#dc2626",
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyText: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 8,
  },
});
