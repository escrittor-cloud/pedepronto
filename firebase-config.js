// PedePronto — cole este conteúdo inteiro no arquivo firebase-config.js
// do repositório pedepronto (GitHub), substituindo só apiKey, messagingSenderId e appId
// pelos valores da tela "Seus apps > Web" do projeto pedeprontopdv.
// measurementId é opcional: pode apagar a linha se não aparecer.
export const firebaseConfig = {
  apiKey: "AIzaSyDTafUXy-kjtbSv7merG74bBQSazPb-z_g",
  authDomain: "pedeprontopdv.firebaseapp.com",
  projectId: "pedeprontopdv",
  storageBucket: "pedeprontopdv.firebasestorage.app",
  messagingSenderId: "1023940778703",
  appId: "1:1023940778703:web:cdcbde9b3782530badf5ba",
  measurementId: "G-M230S02QFT"
};
export const isFirebaseConfigured = () => {
  return Boolean(firebaseConfig.apiKey && !String(firebaseConfig.apiKey).includes("COLE_") && firebaseConfig.projectId && !String(firebaseConfig.projectId).includes("SEU_"));
};
