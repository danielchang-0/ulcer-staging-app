import * as ort from 'onnxruntime-react-native';
import { Asset } from 'expo-asset';

let cachedSession: ort.InferenceSession | null = null;

export async function getSession(): Promise<ort.InferenceSession> {
    if (!cachedSession) {
        const asset = Asset.fromModule(require('./assets/ulcer_cnn.onnx'))
        await asset.downloadAsync();
        cachedSession = await ort.InferenceSession.create(asset.localUri ?? asset.uri);
    }
    return cachedSession;
}

