import * as ImagePicker from "expo-image-picker";
import React from "react";
import { useRouter } from 'expo-router';
import { usePhoto } from "@/hooks/photo";
import { setPredictionProbs } from "@/hooks/prediction-store";
import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Page() {
  const { photoUri, setPhotoUri } = usePhoto();
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const router = useRouter();

  const apiBase =
    process.env.EXPO_PUBLIC_API_BASE ||
    (Platform.OS === "android"
      ? "http://10.0.2.2:8000"
      : "http://localhost:8000");
  console.log("API base", apiBase);
  const STAGES = ["Stage I", "Stage II", "Stage III", "Stage IV"];

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Please allow camera access.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length) {
      const uri = result.assets[0].uri;
      setPhotoUri(uri);
    }
  };

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission needed", "Please allow gallery access.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length) {
      const uri = result.assets[0].uri;
      setPhotoUri(uri);    }
  };

  const submit = async () => {
    if (!photoUri) {
      Alert.alert("No photo", "Please take a photo first.");
      return;
    }
    setIsAnalyzing(true);
    setPredictionProbs(null);
    try {
      console.log("Submitting image to API with URI:", photoUri);
      console.log("POST", `${apiBase}/analyze`);

      const form = new FormData();
      form.append("file", {
        uri: photoUri,
        name: "photo.jpg",
        type: "image/jpeg",
      } as any);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);

      const response = await fetch(`${apiBase}/analyze`, {
        method: "POST",
        body: form,
        // Let fetch set the multipart boundary automatically
        signal: controller.signal,
      });

      clearTimeout(timeout);

      console.log("API response status:", response.status);

      if (!response.ok) {
        const text = await response.text();
        console.log("API error body:", text);
        throw new Error(`API error ${response.status}: ${text}`);
      }

      const json = await response.json();
      const outputs = json?.outputs?.[0]?.[0];
      if (Array.isArray(outputs) && outputs.length) {
        const exp = outputs.map((v) => Math.exp(v));
        const sumExp = exp.reduce((a, b) => a + b, 0);
        const probs = exp.map((v) => (sumExp ? v / sumExp : 0));
        setPredictionProbs(probs);

        console.log(
          "Probs",
          probs.map((p, i) => ({
            i,
            label: STAGES[i],
            p: +(p * 100).toFixed(1),
          }))
        );

        const topScore = Math.max(...probs);
        const topIndex = probs.indexOf(topScore);
        const topLabel = STAGES[topIndex] ?? `index ${topIndex}`;
        console.log("Top prediction", {
          label: topLabel,
          index: topIndex,
          probability: `${(topScore * 100).toFixed(1)}%`,
        });
      } else {
        console.log("Prediction response (unparsed):", json);
      }
      Alert.alert("Submitted", "Image sent for analysis. Check analysis for results.");
    } catch (error: any) {
      console.error("Analysis failed", error);
      const message =
        error?.name === "AbortError"
          ? "Request timed out (15s). Is the server running?"
          : error?.message?.includes("Network request failed")
            ? "Network request failed. Check the API URL/IP and that the server is reachable."
            : String(error);
      Alert.alert("Error", message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.placeholderTitle}>WoundWise</Text>

        <Text style={styles.title}>Photo Capture</Text>

        <View style={styles.card}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.image} />
          ) : (
            <Text style={styles.placeholder}>No photo yet</Text>
          )}
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={takePhoto}>
          <Text style={styles.buttonText}>Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryButton} onPress={pickFromGallery}>
          <Text style={styles.buttonText}>Pick from Gallery</Text>
        </TouchableOpacity>


        <TouchableOpacity
          style={[styles.secondaryButton, !photoUri && styles.disabled]}
          onPress={submit}
          disabled={!photoUri}
        >
          <Text style={styles.secondaryText}>
            {isAnalyzing ? "Analyzing..." : "Submit"}
          </Text>
        </TouchableOpacity>

        {/* Read-only description */}
        <Text style={styles.descriptionText}>
          Take a or insert a picture of your injury to accurately stage it and be provided with treatment advice!
        </Text>

      </View>
    </View>
  );

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#070914",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  content: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    alignItems: "center",
    gap: 12,
  },

  placeholderTitle: {
    alignSelf: "flex-start",
    color: "#C4B5FD",
    fontSize: 13,
    fontWeight: "600",
    opacity: 0.8,
    marginTop: 8,
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },

  card: {
    width: "100%",
    height: 320,
    backgroundColor: "#0F1220",
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#8B5CF6",
  },

  placeholder: {
    color: "#6B7280",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },

  primaryButton: {
    width: "100%",
    backgroundColor: "#1F1642",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#8B5CF6",
  },

  secondaryButton: {
    width: "100%",
    backgroundColor: "#0F1220",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#3B2A5E",
  },

  disabled: {
    opacity: 0.4,
  },

  buttonText: {
    color: "#C4B5FD",
    fontSize: 15,
    fontWeight: "600",
  },

  secondaryText: {
    color: "#9CA3AF",
    fontSize: 15,
    fontWeight: "500",
  },

  descriptionText: {
    width: "100%",
    minHeight: 60,
    backgroundColor: "#0F1220",
    color: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#8B5CF6",
    padding: 12,
    textAlignVertical: "top",
    marginTop: 12,
    fontSize: 14,
  },
  link: {
    marginTop: 10,
  },
  linkText: {
    color: "#8B5CF6",
    fontWeight: "700",
  },
});
