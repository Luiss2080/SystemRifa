import { apiClient } from '../../api/client.js';

// Consultas
export async function enviarConsultaApi(payload) {
  const { data } = await apiClient.post('/consultas', payload);
  return data;
}

export async function getMisConsultasApi(params) {
  const { data } = await apiClient.get('/consultas/mias', { params });
  return data;
}

export async function getConsultasApi(params) {
  const { data } = await apiClient.get('/consultas', { params });
  return data;
}

export async function getResumenConsultasApi() {
  const { data } = await apiClient.get('/consultas/resumen');
  return data;
}

export async function atenderConsultaApi(id, payload) {
  const { data } = await apiClient.patch(`/consultas/${id}`, payload);
  return data;
}

// Ajustes del sitio
export async function getAjustesApi() {
  const { data } = await apiClient.get('/ajustes');
  return data;
}

export async function getCobroApi() {
  const { data } = await apiClient.get('/ajustes/cobro');
  return data;
}

export async function getTodosAjustesApi() {
  const { data } = await apiClient.get('/ajustes/todos');
  return data;
}

export async function guardarAjusteApi(clave, valor) {
  const { data } = await apiClient.put(`/ajustes/${clave}`, valor);
  return data;
}

export async function restablecerAjusteApi(clave) {
  const { data } = await apiClient.delete(`/ajustes/${clave}`);
  return data;
}
