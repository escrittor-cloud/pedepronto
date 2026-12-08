// Banco DEMO (localStorage) — usado quando o Firebase ainda não foi configurado.
// Em produção (Firebase configurado) o app usa Firestore com onSnapshot.
// A chave é a mesma em todas as abas do mesmo navegador, por isso o DEMO
// também sincroniza entre PDV / Cozinha / Entregador no mesmo aparelho.
import { seedStore, seedModeloStore } from "./core.js";
const KEY = "pdv_bacon_demo_v1";
export function loadDemo() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignora */ }
  const db = { lojas: [seedStore(), seedModeloStore()], pedidos: [], entregadores: [{ id: "m1", nome: "Motoboy 1", telefone: "(48) 99999-0001", pin: "1234", lojaId: "bacondelivery", saldo: 0, entregasConcluidas: 0 }, { id: "m2", nome: "Motoboy Modelo", telefone: "(48) 99999-0002", pin: "1234", lojaId: "loja_modelo", saldo: 0, entregasConcluidas: 0 }], caixas: [], movimentos: [] };
  localStorage.setItem(KEY, JSON.stringify(db));
  return db;
}
export function saveDemo(db) { localStorage.setItem(KEY, JSON.stringify(db)); }
export function demoLoja(slug) {
  const db = loadDemo();
  return db.lojas.find(l => l.slug === slug || l.id === slug) || db.lojas[0];
}
