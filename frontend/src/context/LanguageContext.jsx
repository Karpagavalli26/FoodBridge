import React, { createContext, useContext, useState } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    navHome: 'Home',
    navAbout: 'About',
    navImpact: 'Impact Hub',
    navContact: 'Contact',
    navLogin: 'Login',
    navRegister: 'Register',
    navDashboard: 'Dashboard',
    navLogout: 'Logout',
    heroTag: 'Reducing Food Waste, Ending Hunger',
    heroTitle: 'Connecting Surplus Food with Communities in Need',
    heroDesc: 'FoodBridge AI uses smart matching algorithms and AI food quality analysis to route fresh, cooked, and packaged foods directly to local NGOs, shelters, and families in need.',
    btnDonate: 'Donate Food',
    btnClaim: 'Claim Food',
    btnLearnMore: 'How It Works',
    statMeals: 'Meals Distributed',
    statWaste: 'Food Saved (kg)',
    statNGOs: 'NGOs Connected',
    statCO2: 'CO2 Mitigated (kg)',
    sdgTitle: 'Aligned with UN Sustainable Development Goals',
    sdg2Title: 'Goal 2: Zero Hunger',
    sdg2Desc: 'End hunger, achieve food security and improved nutrition, and promote sustainable agriculture.',
    sdg12Title: 'Goal 12: Responsible Consumption',
    sdg12Desc: 'Ensure sustainable consumption and production patterns by halving per capita global food waste.',
    aboutProblem: 'The Food Waste Problem',
    aboutProblemDesc: 'Roughly one-third of all food produced globally goes to waste, while over 800 million people suffer from chronic undernourishment. Landfilled food waste generates methane, a highly potent greenhouse gas.',
    aboutSolution: 'The FoodBridge AI Solution',
    aboutSolutionDesc: 'We bridge the gap. By allowing restaurants, hotels, and businesses to list surplus food, our AI evaluates shelf-life and matches them instantly to the nearest food banks using real-time dispatch systems.',
    step1Title: 'List Surplus Food',
    step1Desc: 'Donors upload food descriptions and images. AI classifies items and estimates freshness.',
    step2Title: 'Smart Priority Matching',
    step2Desc: 'An urgency score is generated, instantly alerting local shelters within a 15km range.',
    step3Title: 'Safe Transit & Claim',
    step3Desc: 'Verified NGOs claim items, coordinate transit under food safety guidelines, and log delivery.',
    footerText: 'Bridging communities, protecting the planet.',
    langToggle: 'Español'
  },
  es: {
    navHome: 'Inicio',
    navAbout: 'Acerca de',
    navImpact: 'Impacto',
    navContact: 'Contacto',
    navLogin: 'Iniciar Sesión',
    navRegister: 'Registrarse',
    navDashboard: 'Panel de Control',
    navLogout: 'Cerrar Sesión',
    heroTag: 'Reduciendo el Desperdicio de Alimentos',
    heroTitle: 'Conectando Excedentes de Alimentos con Comunidades',
    heroDesc: 'FoodBridge AI utiliza algoritmos de coincidencia inteligente y análisis de calidad de IA para enviar alimentos frescos, cocinados y envasados directamente a ONG locales, refugios y familias necesitadas.',
    btnDonate: 'Donar Alimentos',
    btnClaim: 'Reclamar Alimentos',
    btnLearnMore: 'Cómo Funciona',
    statMeals: 'Porciones Distribuidas',
    statWaste: 'Alimentos Salvados (kg)',
    statNGOs: 'ONG Conectadas',
    statCO2: 'CO2 Mitigado (kg)',
    sdgTitle: 'Alineado con los Objetivos de Desarrollo Sostenible de la ONU',
    sdg2Title: 'Objetivo 2: Hambre Cero',
    sdg2Desc: 'Poner fin al hambre, lograr la seguridad alimentaria, mejorar la nutrición y promover la agricultura sostenible.',
    sdg12Title: 'Objetivo 12: Consumo Responsable',
    sdg12Desc: 'Garantizar modalidades de consumo y producción sostenibles reduciendo a la mitad el desperdicio de alimentos.',
    aboutProblem: 'El Problema del Desperdicio',
    aboutProblemDesc: 'Aproximadamente un tercio de todos los alimentos producidos a nivel mundial se desperdicia, mientras que más de 800 millones de personas sufren de desnutrición crónica.',
    aboutSolution: 'La Solución de FoodBridge AI',
    aboutSolutionDesc: 'Cerramos la brecha. Al permitir que restaurantes y hoteles listen sus excedentes de alimentos, nuestra IA evalúa la vida útil y los conecta instantáneamente con los bancos de alimentos más cercanos.',
    step1Title: 'Registrar Excedente',
    step1Desc: 'Los donantes suben detalles y fotos del alimento. La IA clasifica y estima la frescura.',
    step2Title: 'Coincidencia Inteligente',
    step2Desc: 'Se calcula una puntuación de urgencia, alertando a los refugios en un rango de 15 km.',
    step3Title: 'Tránsito Seguro',
    step3Desc: 'ONG verificadas reclaman el lote, coordinan el traslado bajo normas de seguridad y confirman entrega.',
    footerText: 'Conectando comunidades, protegiendo el planeta.',
    langToggle: 'English'
  }
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('lang') || 'en';
  });

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'es' : 'en'));
  };

  const t = (key) => {
    return translations[lang][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
