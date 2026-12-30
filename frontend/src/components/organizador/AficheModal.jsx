import { useEffect, useRef, useState } from 'react';
import { Check, Download, Image, Printer } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { dibujarAfiche, ESTILOS, FORMATOS, imprimirAfiche } from '../../utils/afiche.js';
import { descargar } from '../../utils/calendario.js';
import { formatearBs, formatearFechaCorta } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';
import { useToast } from '../ui/Toast.jsx';

const OPCION =
  'flex items-center gap-2.5 rounded-2xl border-2 border-tinta/10 bg-white p-2.5 text-left transition duration-300 hover:-translate-y-0.5 hover:border-tinta/30 aria-pressed:border-verde aria-pressed:bg-verde/10';

/** Crea un afiche de la rifa para compartir o imprimir. Se dibuja en el navegador. */
export function AficheModal({ rifa, onClose }) {
  const [formato, setFormato] = useState('cuadrado');
  const [estilo, setEstilo] = useState('noche');
  const [premioId, setPremioId] = useState(rifa.premios[0]?.premioId);
  const [listo, setListo] = useState(false);
  const lienzo = useRef(null);
  const icono = useRef(null);
  const toast = useToast();

  const principal = rifa.premios.find((p) => p.premioId === premioId)?.nombre ?? rifa.nombre;
  const Dibujo = dibujoPremio(principal);

  useEffect(() => {
    let vigente = true;
    // Se dibuja aparte para que dos cambios seguidos no se mezclen en el mismo lienzo.
    const borrador = document.createElement('canvas');
    dibujarAfiche(borrador, {
      formato,
      estilo,
      icono: icono.current.querySelector('svg'),
      datos: {
        principal,
        otros: rifa.premios.filter((p) => p.premioId !== premioId).map((p) => p.nombre),
        precio: formatearBs(rifa.precioTicket).replace('.00', ''),
        fecha: `Hasta el ${formatearFechaCorta(rifa.fechaFin)}`,
        causa: rifa.causa?.nombre,
        enlace: `${window.location.origin}/rifas/${rifa.rifaId}`,
      },
    })
      .then(() => {
        if (!vigente) return;
        lienzo.current.width = borrador.width;
        lienzo.current.height = borrador.height;
        lienzo.current.getContext('2d').drawImage(borrador, 0, 0);
        setListo(true);
      })
      .catch(() => {
        if (vigente) toast.error('No se pudo dibujar el afiche', 'Cierra la ventana e inténtalo otra vez.');
      });
    return () => {
      vigente = false;
    };
  }, [formato, estilo, principal, premioId, rifa, toast]);

  const guardar = () =>
    lienzo.current.toBlob((imagen) => {
      descargar(imagen, `afiche-rifa-${rifa.rifaId}-${formato}.png`);
      toast.success('Afiche descargado', 'Ya puedes compartirlo.');
    }, 'image/png');

  return (
    <Modal
      open
      onClose={onClose}
      title="Crear un afiche"
      description={rifa.nombre}
      badge="Difusión"
      icon={Image}
      tone="amber"
      maxWidth="max-w-4xl"
      footer={
        <>
          <Button variant="secondary" size="sm" disabled={!listo} onClick={() => imprimirAfiche(lienzo.current)}>
            <Printer /> Imprimir
          </Button>
          <Button variant="amber" size="sm" disabled={!listo} onClick={guardar}>
            <Download /> Descargar PNG
          </Button>
        </>
      }
    >
      <span ref={icono} className="hidden">
        <Dibujo strokeWidth={1.6} />
      </span>
      <div className="grid gap-4 md:grid-cols-[1.15fr_1fr]">
        <div className="flex h-[26rem] items-center justify-center rounded-2xl bg-petroleo/15 p-4 max-md:h-80">
          <canvas
            ref={lienzo}
            role="img"
            aria-label={`Afiche de ${rifa.nombre}: ${principal}`}
            className={`max-h-full max-w-full rounded-lg shadow-2xl transition-opacity duration-500 ${listo ? '' : 'opacity-0'}`}
          />
        </div>
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-1.5 text-[13px] font-bold">Formato</legend>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(FORMATOS).map(([id, { texto, uso, ancho, alto }]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={formato === id}
                  onClick={() => setFormato(id)}
                  className={`flex-col justify-end !text-center ${OPCION}`}
                >
                  <span
                    className="w-7 rounded-md bg-petroleo"
                    style={{ aspectRatio: `${ancho} / ${alto}` }}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="block text-xs">{texto}</strong>
                    <span className="block text-[11px] text-tinta/70">{uso}</span>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1.5 text-[13px] font-bold">Estilo</legend>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ESTILOS).map(([id, { texto, muestra }]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={estilo === id}
                  onClick={() => setEstilo(id)}
                  className={OPCION}
                >
                  <span className={`flex size-7 items-center justify-center rounded-full ${muestra}`}>
                    {estilo === id && <Check className="size-4 text-white" strokeWidth={3} aria-hidden="true" />}
                  </span>
                  <strong className="text-xs">{texto}</strong>
                </button>
              ))}
            </div>
          </fieldset>
          {rifa.premios.length > 1 && (
            <Select
              label="Premio principal"
              value={premioId}
              options={rifa.premios.map((p) => ({ value: p.premioId, label: p.nombre }))}
              onValueChange={setPremioId}
            />
          )}
          <p className="rounded-2xl bg-verde/15 p-3 text-sm">
            El código QR abre la página pública de la rifa, donde se eligen los números. Pruébalo con tu
            teléfono antes de imprimir.
          </p>
        </div>
      </div>
    </Modal>
  );
}
