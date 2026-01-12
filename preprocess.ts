import * as ImageManipulator from 'expo-image-manipulator';
import jpeg from 'jpeg-js';
import { Buffer } from 'buffer';
import * as ort from 'onnxruntime-react-native';

const MEAN: [number, number, number] = [0.485, 0.456, 0.406];
const STD: [number, number, number] = [0.229, 0.224, 0.225];
const TARGET = { width: 64, height: 64 };

export async function preprocessToTensor(
  uri: string,
  width = TARGET.width,
  height = TARGET.height
): Promise<ort.Tensor> {
  const { base64 } = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width, height } }],
    { base64: true, compress: 1 }
  );
  if (!base64) throw new Error('Failed to read image');

  const decoded = jpeg.decode(Buffer.from(base64, 'base64'), { useTArray: true });
  const { data } = decoded; 
  const size = width * height;
  const floats = new Float32Array(size * 3);

  for (let i = 0; i < size; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    floats[i] = (r - MEAN[0]) / STD[0];
    floats[i + size] = (g - MEAN[1]) / STD[1];
    floats[i + 2 * size] = (b - MEAN[2]) / STD[2];
  }

  return new ort.Tensor('float32', floats, [1, 3, height, width]); 
}
