// ============================================================================
// firebase-config.js — PREENCHA COM OS DADOS DO SEU PROJETO FIREBASE
// NENHUMA chave real deve ser commitada neste arquivo em um repositório público.
// Passo a passo completo em README-DEPLOY.md
// ============================================================================
// 1. Crie um projeto em https://console.firebase.google.com
// 2. Ative Firestore Database (modo de produção, com regras — ver README)
// 3. Em Configurações do projeto > Seus apps > Web, copie o firebaseConfig
// 4. Cole os valores abaixo, substituindo os PLACEHOLDERS.
// Enquanto os valores abaixo forem PLACEHOLDER, o app abre em modo DEMO
// (dados só no navegador, com aviso visível) e não quebra.
export const firebaseConfig = {
  apiKey: "SUA_API_KEY_AQUI",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJETO",
  storageBucket: "SEU_PROJETO.firebasestorage.app",
  messagingSenderId: "SEU_SENDER_ID_AQUI",
  appId: "SEU_APP_ID_AQUI",
  measurementId: "SEU_MEASUREMENT_ID_AQUI"
};
export const isFirebaseConfigured = () => {
  return Boolean(firebaseConfig.apiKey && !String(firebaseConfig.apiKey).includes("SUA_") && firebaseConfig.projectId && !String(firebaseConfig.projectId).includes("SEU_"));
};
