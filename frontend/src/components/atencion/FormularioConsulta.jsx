import { useState } from 'react';
import { AtSign, Send, UserRound } from 'lucide-react';
import { MOTIVOS, motivoPorId } from '../../datos/consultas.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { enviarConsultaApi } from '../../features/atencion/atencionApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { nombrePersona } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { ConsultaEnviada } from './ConsultaEnviada.jsx';

const MINIMO = 10;
const CONTACTO_VALIDO = /^(\+?[\d\s-]{7,20}|[^\s@]+@[^\s@]+\.[^\s@]{2,})$/;

function revisar({ nombre, contacto, mensaje }) {
  return {
    nombre: nombre.trim().length > 1 ? '' : 'Escribe tu nombre.',
    contacto: CONTACTO_VALIDO.test(contacto.trim()) ? '' : 'Escribe un correo o un celular válido.',
    mensaje: mensaje.trim().length >= MINIMO ? '' : `Escribe al menos ${MINIMO} letras.`,
  };
}

/** Escribe y guarda una consulta. Al terminar muestra la confirmación en el mismo lugar. */
export function FormularioConsulta({ motivoInicial = 'pago' }) {
  const { usuario } = useAuth();
  const vacia = {
    motivo: motivoInicial,
    nombre: usuario ? nombrePersona(usuario) : '',
    contacto: usuario?.email ?? '',
    mensaje: '',
    sitioWeb: '',
  };
  const [datos, setDatos] = useState(vacia);
  const [revisado, setRevisado] = useState(false);
  const [enviada, setEnviada] = useState(null);
  const [ocupado, ejecutar] = useAccion([['mis-consultas'], ['admin-consultas'], ['contador', 'consultas']]);
  const errores = revisado ? revisar(datos) : {};
  const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

  async function enviar(e) {
    e.preventDefault();
    setRevisado(true);
    if (Object.values(revisar(datos)).some(Boolean)) return;
    const respuesta = await ejecutar(() => enviarConsultaApi(datos), {
      error: 'No se envió tu consulta',
    });
    if (respuesta) setEnviada({ ...datos, numero: respuesta.consulta?.consultaId });
  }

  if (enviada) {
    return (
      <ConsultaEnviada
        consulta={enviada}
        onOtra={() => {
          setDatos(vacia);
          setRevisado(false);
          setEnviada(null);
        }}
      />
    );
  }

  return (
    <form noValidate onSubmit={enviar} className="relative space-y-4">
      <fieldset>
        <legend className="text-[13px] font-bold text-tinta/85">Motivo</legend>
        <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {MOTIVOS.map(({ id, texto, icono: Icono }) => (
            <label
              key={id}
              className="group flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-tinta/15 px-1 py-2.5 text-center text-xs font-extrabold transition duration-300 hover:-translate-y-0.5 has-checked:border-(--acento) has-checked:bg-(--acento) has-checked:text-(--sobre-acento) has-checked:shadow-lg has-focus-visible:ring-4 has-focus-visible:ring-(--acento)/30"
            >
              <input
                type="radio"
                name="motivo"
                value={id}
                checked={id === datos.motivo}
                onChange={cambiar}
                className="sr-only"
              />
              <Icono className="size-5 transition group-hover:scale-110" aria-hidden="true" />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="nombre"
          label="Tu nombre"
          icon={UserRound}
          autoComplete="name"
          maxLength={120}
          required
          value={datos.nombre}
          onChange={cambiar}
          error={errores.nombre}
        />
        <Input
          name="contacto"
          label="Celular o correo"
          icon={AtSign}
          maxLength={120}
          placeholder="Para responderte"
          required
          value={datos.contacto}
          onChange={cambiar}
          error={errores.contacto}
        />
      </div>
      <Textarea
        name="mensaje"
        label="Mensaje"
        rows={4}
        maxLength={2000}
        required
        placeholder={motivoPorId(datos.motivo).ejemplo}
        value={datos.mensaje}
        onChange={cambiar}
        error={errores.mensaje}
      />
      {/* Trampa para robots: una persona no ve este campo. */}
      <input
        name="sitioWeb"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={datos.sitioWeb}
        onChange={cambiar}
        className="absolute -left-[200vw] size-px opacity-0"
      />
      <Button type="submit" size="lg" className="w-full" loading={ocupado}>
        <Send /> Enviar consulta
      </Button>
    </form>
  );
}
