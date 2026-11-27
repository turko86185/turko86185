import { Clock } from 'lucide-react';
import { EmptyState, PageHeader } from '../../components/ui';

export function HistoryPage() {
  return (
    <>
      <PageHeader title="Cronologia" />
      <EmptyState
        icon={Clock}
        title="Nessuna visione registrata"
        description="La cronologia e i punti di riproduzione verranno salvati nel tuo account quando il database sarà collegato."
      />
    </>
  );
}
