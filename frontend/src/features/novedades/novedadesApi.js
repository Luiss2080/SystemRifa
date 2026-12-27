import { apiClient } from '../../api/client.js';

const datos = async (peticion) => (await peticion).data;

export const getNovedades = (params) => datos(apiClient.get('/novedades', { params }));
export const getNovedad = (id) => datos(apiClient.get(`/novedades/${id}`));

/** Dirección de la foto de una novedad publicada. */
export const urlFoto = (id) => `${apiClient.defaults.baseURL}/novedades/${id}/imagen`;

export const getNovedadesGestion = (params) => datos(apiClient.get('/novedades/gestion', { params }));
/** Incluye la foto, también si la novedad está oculta. */
export const getNovedadGestion = (id) => datos(apiClient.get(`/novedades/gestion/${id}`));
export const crearNovedad = (cuerpo) => datos(apiClient.post('/novedades', cuerpo));
export const actualizarNovedad = (id, cuerpo) => datos(apiClient.patch(`/novedades/${id}`, cuerpo));
export const eliminarNovedad = (id) => datos(apiClient.delete(`/novedades/${id}`));
