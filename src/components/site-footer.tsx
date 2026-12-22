import { SITE } from '@/lib/site';
import { Container } from './container';

export function SiteFooter() {
  return (
    <footer>
      <Container className="py-6 text-sm text-muted">
        Hecho por {SITE.author}. Código abierto con licencia MIT.
      </Container>
    </footer>
  );
}
