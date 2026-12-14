import * as Print from 'expo-print';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { generateCVHtml } from './cvHtmlGenerator';

/**
 * Generates an exact 1:1 selectable vector A4 PDF (595pt x 842pt) completely offline
 * using Android's native print engine, then opens the native Save/Share sheet.
 */
export async function exportProfileToPdf(profile) {
  const html = generateCVHtml(profile, { previewMode: false });

  const { uri } = await Print.printToFileAsync({
    html,
    width: 595, // Exact A4 width in PostScript points (210mm)
    height: 842, // Exact A4 height in PostScript points (297mm)
  });

  const personal = profile?.data?.personal || {};
  const cleanName = (personal.fullName || profile?.name || 'CV')
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '_');
  const filename = `${cleanName || 'CV'}_Resume.pdf`;

  const srcFile = new File(uri);
  const destFile = new File(Paths.cache, filename);
  if (destFile.exists) {
    destFile.delete();
  }
  srcFile.copy(destFile);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(destFile.uri, {
      mimeType: 'application/pdf',
      dialogTitle: `Save or Share ${filename}`,
      UTI: 'com.adobe.pdf',
    });
  }

  return destFile.uri;
}
