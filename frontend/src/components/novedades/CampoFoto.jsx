import { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { comprimirImagen, pesoDataUrl } from '../../utils/comprimirImagen.js';

const kb = (bytes) => `${Math.round(bytes / 1024).toLocaleString('es-BO')} KB`;

/** Elige o suelta una foto y la reduce antes de enviarla. `onChange` recibe la data URL o `null`. */
export function CampoFoto({ valor, onChange }) {
  const entrada = useRef(null);
  const [leyendo, setLeyendo] = useState(false);
  const [error, setError] = useState('');
  const [original, setOriginal] = useState(0);
  const [encima, setEncima] = useState(false);

  async function recibir(archivo) {
    if (!archivo) return;
    setLeyendo(true);
    setError('');
    try {
      onChange(await comprimirImagen(archivo));
      setOriginal(archivo.size);
    } catch (err) {
      setError(err.message);
    } finally {
      setLeyendo(false);
    }
  }

  let ayuda = 'JPG, PNG o WebP. La reducimos aquí mismo.';
  if (leyendo) ayuda = 'Reduciendo la foto…';
  else if (valor) ayuda = original ? `De ${kb(original)} a ${kb(pesoDataUrl(valor))}` : `Pesa ${kb(pesoDataUrl(valor))}`;

  return (
    <div>
      <p className="mb-1.5 text-[13px] font-bold text-tinta/85">Foto</p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={leyendo}
          onClick={() => entrada.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={(e) => {
            e.preventDefault();
            setEncima(false);
            recibir(e.dataTransfer.files[0]);
          }}
          className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl border-2 border-dashed border-(--acento) p-3 text-left transition hover:bg-(--acento)/20 disabled:opacity-60 ${encima ? 'bg-(--acento)/30' : 'bg-(--acento)/10'}`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
            <ImagePlus className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 text-xs text-tinta/70" aria-live="polite">
            <strong className="block text-sm text-tinta">{valor ? 'Cambiar la foto' : 'Elegir o soltar una foto'}</strong>
            {ayuda}
          </span>
        </button>
        {valor && (
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setOriginal(0);
            }}
            aria-label="Quitar la foto"
            title="Quitar la foto"
            className="flex w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-600 hover:text-white"
          >
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
      <input
        ref={entrada}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label="Archivo de la foto"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          recibir(e.target.files[0]);
          e.target.value = '';
        }}
      />
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-700">
          {error}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-tinta/65">
          Publica solo fotos con permiso de quienes aparecen y evita mostrar a menores.
        </p>
      )}
    </div>
  );
}
