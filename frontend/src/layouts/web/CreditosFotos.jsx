import { useQuery } from '@tanstack/react-query';
import { Camera, Check } from 'lucide-react';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

/** Autores y licencias de las fotos, como piden las licencias Creative Commons. */
export function CreditosFotos({ open, onClose }) {
  const { data } = useQuery({
    queryKey: ['creditos-fotos'],
    queryFn: () => fetch('/fotos/creditos.json').then((r) => r.json()),
    enabled: open,
    staleTime: Infinity,
  });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Créditos de fotos"
      description="Imágenes de Wikimedia Commons, recortadas y comprimidas."
      icon={Camera}
      maxWidth="max-w-2xl"
      footer={
        <Button size="sm" onClick={onClose}>
          <Check /> Entendido
        </Button>
      }
    >
      <ul className="escalonado grid gap-2.5 sm:grid-cols-2">
        {Object.entries(data ?? {}).map(([nombre, { autor, licencia, fuente }]) => (
          <li key={nombre} className="flex items-center gap-3 rounded-2xl bg-petroleo/8 p-2 text-sm">
            <img
              src={`/fotos/${nombre}.webp`}
              alt=""
              loading="lazy"
              className="size-14 shrink-0 rounded-xl object-cover"
            />
            <span className="min-w-0">
              <span className="block leading-tight font-extrabold">{autor || 'Autoría no indicada'}</span>
              <a
                href={fuente}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-petroleo underline"
              >
                {licencia} · ver original
              </a>
            </span>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
