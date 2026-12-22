import { Container } from '@/components/container';
import { AnalysisForm, type AnalysisFormProps } from './analysis-form';
import { CorrectedSpecimen } from './corrected-specimen';

export function Landing(props: AnalysisFormProps) {
  return (
    <div className="bg-blotter">
      <Container className="grid items-center gap-x-16 gap-y-12 py-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:py-16">
        <div className="space-y-8">
          <div className="space-y-5 text-white">
            <h1 className="text-4xl leading-[1.05] title text-balance sm:text-5xl xl:text-6xl">
              Tu CV, corregido antes de enviarlo
            </h1>
            <p className="max-w-[54ch] text-lg text-white/85">
              La IA marca los problemas sobre tu propio PDF, explica por qué importan y
              propone cómo reescribirlos.
            </p>
          </div>
          <AnalysisForm {...props} />
        </div>
        <CorrectedSpecimen />
      </Container>
    </div>
  );
}
