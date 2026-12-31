import { useState } from 'react';
import { Eye, RotateCcw, Save, Undo2 } from 'lucide-react';
import { PanelCard } from '../panel/Hero.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ConfirmModal } from '../ui/Modal.jsx';

/** Formulario de una sección de Ajustes a la izquierda y su vista previa a la derecha. */
export function MarcoAjuste({ formulario, icon, title, subtitle, accent, vistaPrevia, children }) {
  const { guardar, restablecer, ocupado, guardado, cambiado } = formulario;
  const [confirmando, setConfirmando] = useState(false);

  return (
    <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
      <PanelCard
        icon={icon}
        title={title}
        subtitle={subtitle}
        accent={accent}
        actions={
          <Badge color={guardado ? 'emerald' : 'slate'}>
            {guardado ? 'Personalizado' : 'Sin cargar'}
          </Badge>
        }
      >
        <form noValidate onSubmit={guardar} className="space-y-3.5">
          {children}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-tinta/10 pt-3.5">
            {guardado && (
              <Button
                variant="ghost"
                size="sm"
                className="mr-auto"
                disabled={ocupado}
                onClick={() => setConfirmando(true)}
              >
                <RotateCcw /> Restablecer
              </Button>
            )}
            {cambiado && (
              <span className="animate-aparecer text-xs font-bold text-ambar-oscuro">
                Hay cambios sin guardar
              </span>
            )}
            <Button type="submit" loading={ocupado} disabled={!cambiado && guardado}>
              <Save /> Guardar
            </Button>
          </div>
        </form>
      </PanelCard>
      <PanelCard
        icon={Eye}
        title="Vista previa"
        subtitle="Cambia mientras escribes"
        accent="petroleo"
      >
        {vistaPrevia}
      </PanelCard>
      <ConfirmModal
        open={confirmando}
        onClose={() => setConfirmando(false)}
        onConfirm={async () => {
          await restablecer();
          setConfirmando(false);
        }}
        loading={ocupado}
        title="¿Restablecer esta sección?"
        message="Se borra lo que guardaste aquí y la web vuelve a los valores iniciales."
        confirmText="Restablecer"
        datos={[[Undo2, 'Vuelve a', 'Los valores iniciales']]}
      />
    </div>
  );
}
