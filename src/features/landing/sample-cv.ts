const SAMPLE_URL = '/cv-de-ejemplo.pdf';
const SAMPLE_NAME = 'CV de ejemplo - Lucía Ferrer.pdf';

export async function fetchSampleCv(): Promise<File> {
  const response = await fetch(SAMPLE_URL);
  if (!response.ok) throw new Error(`Sample CV request failed: ${response.status}`);

  return new File([await response.blob()], SAMPLE_NAME, { type: 'application/pdf' });
}
