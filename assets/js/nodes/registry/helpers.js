import { uid } from '../../utils/id.js';

export const lines = (value = '') =>
  String(value).split('\n').map((line) => line.trim()).filter(Boolean);

export const cut = (value = '', length = 70) => {
  const text = String(value ?? '');
  return text.length > length ? `${text.slice(0, length)}…` : text;
};

export const makeCondition = () => ({
  id: uid('cond'),
  etiqueta: '',
  operador: 'empty',
  valor: '',
});
