import { LogIn } from 'lucide-react';
import { EmptyState } from '../../components/ui';

export function LoginPage() {
  return (
    <>
      <title>Accedi · Cinema</title>
      <h1 className="mb-6 text-center text-2xl font-bold">Accedi</h1>
      <EmptyState
        icon={LogIn}
        title="Accesso non ancora disponibile"
        description="L'accesso con email sarà attivo dopo il collegamento a Supabase Auth. Le registrazioni pubbliche sono disattivate: gli account vengono creati su invito."
      />
    </>
  );
}
