import { apiClient } from '../../api/client.js';

const datos = async (peticion) => (await peticion).data;

export const getFavoritas = () => datos(apiClient.get('/favoritos'));
export const guardarFavorita = (rifaId) => datos(apiClient.put(`/favoritos/${rifaId}`));
export const quitarFavorita = (rifaId) => datos(apiClient.delete(`/favoritos/${rifaId}`));

export const getApoyosPublicos = (params) => datos(apiClient.get('/apoyos/publicos', { params }));
export const getMisApoyos = () => datos(apiClient.get('/apoyos/mios'));
export const enviarApoyo = (apoyo) => datos(apiClient.post('/apoyos', apoyo));
export const getApoyosAdmin = (params) => datos(apiClient.get('/apoyos', { params }));
export const moderarApoyo = (id, estado) =>
  datos(apiClient.patch(`/apoyos/${id}/estado`, { estado }));

export const getMisLogros = () => datos(apiClient.get('/logros/mios'));
