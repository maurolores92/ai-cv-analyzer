import { useState, type SubmitEvent } from 'react';
import { Button } from '@/components/button';
import { ErrorMessage } from '@/components/error-message';
import { MAX_JOB_OFFER_CHARS } from '@/lib/analysis-schema';
import { FilePicker } from './file-picker';
import { fetchSampleCv } from './sample-cv';

export type AnalysisFormProps = {
  isWorking: boolean;
  error?: string;
  onAnalyze: (file: File, jobOffer: string) => void;
  onCancel: () => void;
};

export function AnalysisForm({
  isWorking,
  error,
  onAnalyze,
  onCancel,
}: AnalysisFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [jobOffer, setJobOffer] = useState('');
  const [sampleFailed, setSampleFailed] = useState(false);

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (file && !isWorking) onAnalyze(file, jobOffer);
  }

  async function selectSample() {
    const sample = await fetchSampleCv().catch(() => null);
    setSampleFailed(!sample);
    if (sample) setFile(sample);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl bg-sheet p-5 sm:p-6">
      <FilePicker file={file} disabled={isWorking} onSelect={setFile} />

      <div className="space-y-2">
        <label htmlFor="job-offer" className="block font-semibold">
          Oferta de empleo <span className="font-normal text-muted">(opcional)</span>
        </label>
        <textarea
          id="job-offer"
          value={jobOffer}
          onChange={(event) => setJobOffer(event.target.value)}
          maxLength={MAX_JOB_OFFER_CHARS}
          disabled={isWorking}
          rows={3}
          aria-describedby="job-offer-hint"
          className="block w-full resize-y rounded-lg border border-rule bg-transparent px-3 py-2 focus-visible:border-action focus-visible:outline-none"
        />
        <p id="job-offer-hint" className="text-sm text-muted">
          Pega la descripción del puesto para saber qué palabras clave te faltan.
        </p>
      </div>

      {error && <ErrorMessage>{error}</ErrorMessage>}
      {sampleFailed && <ErrorMessage>No se pudo cargar el CV de ejemplo.</ErrorMessage>}

      <div className="flex flex-wrap items-center gap-3">
        {isWorking ? (
          <>
            <p role="status" className="animate-pulse font-medium">
              Leyendo y corrigiendo tu CV…
            </p>
            <Button onClick={onCancel}>Cancelar</Button>
          </>
        ) : (
          <>
            <Button type="submit" variant="primary" disabled={!file}>
              Analizar CV
            </Button>
            <Button variant="ghost" onClick={selectSample}>
              Usar un CV de ejemplo
            </Button>
          </>
        )}
      </div>

      <p className="border-t border-rule pt-4 text-sm text-muted">
        El PDF se lee en tu navegador. Su texto, con los datos personales que contenga, se
        envía a Groq para analizarlo. Esta aplicación no lo guarda.
      </p>
    </form>
  );
}
