// Serves Vipin Kumar's official attached PDF resume directly from /public/assets/aistudio/
export const RESUME_PDF_URL = '/assets/aistudio/Vipin_Kumar_Resume_Premium_v8_3f43feb3.pdf';
export const RESUME_DOWNLOAD_NAME = 'Vipin_Kumar_Resume.pdf';

export async function downloadVipinResumePdf(): Promise<void> {
  try {
    const response = await fetch(RESUME_PDF_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = RESUME_DOWNLOAD_NAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = RESUME_PDF_URL;
    fallbackLink.download = RESUME_DOWNLOAD_NAME;
    document.body.appendChild(fallbackLink);
    fallbackLink.click();
    document.body.removeChild(fallbackLink);
  }
}
