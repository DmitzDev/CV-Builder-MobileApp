import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Picks an image offline from device gallery, center-crops to 1x1 square,
 * resizes to 260x260 JPEG, and returns a compact base64 data URL stored inside the local CV draft.
 */
export async function pickAndCropSquarePhoto() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Photo library permission is required to add a 1×1 ID photo.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.85,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  const minSide = Math.min(asset.width || 260, asset.height || 260);
  const originX = Math.max(0, Math.floor(((asset.width || minSide) - minSide) / 2));
  const originY = Math.max(0, Math.floor(((asset.height || minSide) - minSide) / 2));

  const manipulated = await ImageManipulator.manipulateAsync(
    asset.uri,
    [
      { crop: { originX, originY, width: minSide, height: minSide } },
      { resize: { width: 260, height: 260 } },
    ],
    {
      compress: 0.82,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    }
  );

  if (!manipulated.base64) {
    throw new Error('Could not process selected photo.');
  }

  return `data:image/jpeg;base64,${manipulated.base64}`;
}
