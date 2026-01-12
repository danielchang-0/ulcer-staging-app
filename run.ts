import { preprocessToTensor } from './preprocess';
import { getSession } from './session';
import * as ort from 'onnxruntime-react-native'

export async function analyzeImage(uri: string) {
    const session = await getSession();
    const input = await preprocessToTensor(uri);
    const feeds: Record<string, ort.Tensor> = {
        [session.inputNames[0]]: input,
    };
    return session.run(feeds);
}