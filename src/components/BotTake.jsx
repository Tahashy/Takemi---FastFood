import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Send, Sparkles, ShoppingBag, Utensils, Clock, MapPin, 
  HelpCircle, RefreshCw, ChevronRight, Check, ArrowRight, 
  Phone, Users, User, Flame, Plus, Trash2, GlassWater, Beef
} from 'lucide-react';
import { verificarHorarioAtencion } from '../services/horarioService';

/**
 * Renderizador de texto limpio: transforma negritas y destacados sin que nunca
 * se muestren asteriscos crudos (** o *).
 */
function FormattedMessageText({ text }) {
  if (!text) return null;

  const lines = text.split('\n');

  return (
    <div className="space-y-1">
      {lines.map((line, lIdx) => {
        if (!line.trim()) return <div key={lIdx} className="h-1.5" />;

        const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);

        return (
          <div key={lIdx} className="leading-relaxed">
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={pIdx} className="text-amber-300 font-bold">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              if (part.startsWith('*') && part.endsWith('*')) {
                return (
                  <span key={pIdx} className="text-amber-200/90 font-medium italic">
                    {part.slice(1, -1)}
                  </span>
                );
              }
              const cleanPart = part.replace(/\*/g, '');
              return <span key={pIdx}>{cleanPart}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
}

// Helper para extraer el precio mínimo real (especialmente para platos con precio base 0)
export const obtenerPrecioMinimo = (product) => {
  if (!product) return 0;
  const base = parseFloat(product.price || 0);
  if (base > 0) return base;
  if (Array.isArray(product.agregados) && product.agregados.length > 0) {
    const precios = [];
    product.agregados.forEach(a => {
      if (a.tipo === 'grupo' && Array.isArray(a.opciones)) {
        a.opciones.forEach(o => {
          const p = parseFloat(o.precio || 0);
          if (p > 0) precios.push(p);
        });
      } else {
        const p = parseFloat(a.precio || 0);
        if (p > 0) precios.push(p);
      }
    });
    if (precios.length > 0) {
      return Math.min(...precios);
    }
  }
  return 0;
};

// Helper para extraer opciones de porción / tamaño de un plato
export const obtenerOpcionesPorcion = (product) => {
  if (!product || !Array.isArray(product.agregados) || product.agregados.length === 0) {
    return [];
  }
  const opciones = [];
  product.agregados.forEach(a => {
    if (a.tipo === 'grupo' && Array.isArray(a.opciones)) {
      a.opciones.forEach(o => {
        const p = parseFloat(o.precio || 0);
        if (p > 0) {
          opciones.push({
            nombre: o.nombre,
            precio: p,
            grupo_id: a.id,
            grupo_nombre: a.nombre
          });
        }
      });
    } else {
      const p = parseFloat(a.precio || 0);
      if (p > 0 || parseFloat(product.price || 0) <= 0) {
        opciones.push({
          nombre: a.nombre,
          precio: p
        });
      }
    }
  });
  return opciones;
};

export default function BotTake({ 
  products = [], 
  addToCart, 
  cart = [], 
  onOpenCart, 
  onOpenCheckout,
  onPersonalizar
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [addedAnimation, setAddedAnimation] = useState(null);
  const messagesEndRef = useRef(null);

  // Total y conteo en vivo del carrito (considera tanto unitPrice como price)
  const cartTotal = cart.reduce((sum, item) => sum + (((item.unitPrice !== undefined ? item.unitPrice : item.price) || 0) * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Mensaje inicial de bienvenida con enfoque de Mesero Virtual
  const initialMessages = [
    {
      id: 1,
      sender: 'bot',
      text: '¡Kon\'nichiwa! 🥷🔥 Soy **Bot Take**, tu mesero ninja personal en **Takemi FastFood**.',
      time: 'Ahora'
    },
    {
      id: 2,
      sender: 'bot',
      text: '¡Conozco toda nuestra carta al derecho y al revés! Te armaré un pedido completo (plato fuerte + bebida grande + salsas) y lo iré poniendo en tu carrito. ¿Qué se te antoja primero?',
      mainMenuPills: true,
      time: 'Ahora'
    }
  ];

  const [messages, setMessages] = useState(initialMessages);

  // Saludo proactivo flotante a los 2.5s
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasInteracted && !isOpen) {
        setShowGreeting(true);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [hasInteracted, isOpen]);

  // Scroll automático
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  const handleOpenBot = () => {
    setIsOpen(true);
    setShowGreeting(false);
    setHasInteracted(true);
  };

  const handleCloseBot = () => {
    setIsOpen(false);
  };

  const addBotMessage = (text, extraProps = {}) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now(),
          sender: 'bot',
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          ...extraProps
        }
      ]);
    }, 380);
  };

  // Selección directa de porción (Papa Frita, Takemeshi, Dumplings, etc.)
  const handleSelectPortion = (product, option) => {
    if (!product || !option) return;
    const precioFinal = parseFloat(option.precio || 0);

    if (addToCart) {
      addToCart(product, {
        unitPrice: precioFinal,
        price: precioFinal,
        agregados: [{
          nombre: option.nombre,
          precio: precioFinal,
          cantidad: 1,
          grupo_id: option.grupo_id || null,
          grupo_nombre: option.grupo_nombre || null
        }],
        notes: option.nombre,
        quantity: 1
      });
    }

    setAddedAnimation(`${product.name} (${option.nombre})`);
    setTimeout(() => setAddedAnimation(null), 2500);

    addBotMessage(
      `✅ ¡Excelente elección! Sumé **${product.name} (${option.nombre})** por **S/. ${precioFinal.toFixed(2)}** a tu carrito.\n\n¿Con qué bebida grande o piqueo lo acompañamos?`,
      {
        showBigDrinks: true,
        showCartSummary: true
      }
    );
  };

  // Función principal: agregar producto al carrito y continuar el flujo de venta guiada
  const handleBotAddToCart = (product, customNote = '') => {
    if (!product) return;

    const precioBase = parseFloat(product.price || 0);
    const opcionesPorcion = obtenerOpcionesPorcion(product);

    // Si el plato tiene precio base 0 (como Papa Frita o Takemeshi), es obligatorio elegir porción
    if (precioBase <= 0 && opcionesPorcion.length > 0) {
      addBotMessage(
        `¿Qué porción o tamaño deseas para tu **${product.name}**?`,
        {
          portionPicker: {
            product: product,
            options: opcionesPorcion
          }
        }
      );
      return;
    }

    // Si es un plato con variantes de unidades o porciones (como Dumplings de 5 vs 10 unidades)
    const esVariantePorcion = opcionesPorcion.length > 0 && opcionesPorcion.some(o => 
      o.nombre.toLowerCase().includes('unidad') || 
      o.nombre.toLowerCase().includes('porcion') ||
      o.nombre.toLowerCase().includes('porción') ||
      o.nombre.toLowerCase().includes('media')
    );

    if (esVariantePorcion) {
      addBotMessage(
        `¿Qué porción o cantidad deseas para tu **${product.name}**?`,
        {
          portionPicker: {
            product: product,
            options: opcionesPorcion
          }
        }
      );
      return;
    }

    if (addToCart) {
      if (customNote) {
        addToCart(product, {
          unitPrice: precioBase,
          price: precioBase,
          notes: customNote,
          quantity: 1
        });
      } else {
        addToCart(product, {
          unitPrice: precioBase,
          price: precioBase,
          quantity: 1
        });
      }
    }

    setAddedAnimation(product.name);
    setTimeout(() => setAddedAnimation(null), 2500);

    const isAlitas = product.name.toLowerCase().includes('duo') || 
                     product.name.toLowerCase().includes('legend') || 
                     product.name.toLowerCase().includes('power') || 
                     product.name.toLowerCase().includes('fusion') || 
                     product.name.toLowerCase().includes('alita');

    const isBurger = product.name.toLowerCase().includes('samurai') || 
                     product.name.toLowerCase().includes('sumo') || 
                     product.name.toLowerCase().includes('miso') || 
                     product.name.toLowerCase().includes('katsu') || 
                     product.name.toLowerCase().includes('clasica') ||
                     product.category?.toLowerCase().includes('hamburguesa');

    const isTrago = product.category?.toLowerCase().includes('trago') ||
                    product.category?.toLowerCase().includes('smothie') ||
                    product.name.toLowerCase().includes('piña colada') ||
                    product.name.toLowerCase().includes('chilcano') ||
                    product.name.toLowerCase().includes('daikiri') ||
                    product.name.toLowerCase().includes('sakura') ||
                    product.name.toLowerCase().includes('ichigo') ||
                    product.name.toLowerCase().includes('tropical');

    const isDrink = !isTrago && (
                    product.category?.toLowerCase().includes('bebida') ||
                    product.name.toLowerCase().includes('gaseosa') ||
                    product.name.toLowerCase().includes('jarra') ||
                    product.name.toLowerCase().includes('pepsi') ||
                    product.name.toLowerCase().includes('chicha')
    );

    if (isAlitas && (product.name.toLowerCase().includes('duo') || product.name.toLowerCase().includes('legend') || product.name.toLowerCase().includes('fusion'))) {
      addBotMessage(
        `✅ ¡Servido! Ya puse **${product.name}** (S/. ${precioBase.toFixed(2)}) en tu carrito.\n\n¿Qué 2 o 3 sabores de salsa artesanal te gustaría elegir para acompañarlas?`,
        {
          wingsFlavorPicker: true,
          productName: product.name,
          showCartSummary: true
        }
      );
    } else if (isBurger) {
      addBotMessage(
        `✅ ¡Excelente elección! Ya puse la **${product.name}** (S/. ${precioBase.toFixed(2)}) con sus papas fritas en tu carrito.\n\nAhora para que pase rico: ¿con qué bebida o trago la acompañamos?`,
        {
          showBigDrinks: true,
          quickOptions: [
            { label: '🍹 Ver Tragos y Smoothies (S/ 12)', action: 'show_tragos' },
            { label: '🥤 Bebidas Grandes / Jarras', action: 'show_big_drinks' }
          ],
          showCartSummary: true
        }
      );
    } else if (isTrago) {
      addBotMessage(
        `🍹 ¡Salud! Sumé tu **${product.name}** (S/. ${precioBase.toFixed(2)}) bien heladito a tu orden.\n\n¿Te gustaría acompañarlo con unas alitas fusión, una hamburguesa artesanal o piqueos al centro?`,
        {
          quickOptions: [
            { label: '🍗 Ver Alitas Fusión', action: 'show_wings' },
            { label: '🍔 Ver Hamburguesas', action: 'show_burgers' },
            { label: '🥢 Piqueos (Dumplings / Chaufa)', action: 'show_piqueos' },
            { label: '🚀 Finalizar Pedido', action: 'open_checkout' }
          ],
          showCartSummary: true
        }
      );
    } else if (isDrink) {
      addBotMessage(
        `🥤 ¡Perfecto! Sumé **${product.name}** (S/. ${precioBase.toFixed(2)}) bien heladita a tu pedido.\n\nTu pedido va quedando completito. ¿Deseas agregar algún piqueo al centro (Dumplings, Arroz Chaufa Takemeshi, Papas Fritas) o lo finalizamos ya?`,
        {
          showPiqueos: true,
          showCartSummary: true
        }
      );
    } else {
      addBotMessage(
        `✅ ¡Listo! **${product.name}** (S/. ${precioBase.toFixed(2)}) agregado a tu pedido.\n\n¿Te gustaría sumarle una bebida grande o familiar para compartir?`,
        {
          showBigDrinks: true,
          showCartSummary: true
        }
      );
    }
  };

  // Manejo de acciones y categorías especializadas
  const handleAction = (actionKey) => {
    setHasInteracted(true);

    switch (actionKey) {
      // 🍹 TRAGOS Y SMOOTHIES FUSIÓN
      case 'show_tragos': {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '🍹 Muéstrame los Tragos y Smoothies', time: 'Ahora' }]);

        const pinaColada = products.find(p => p.name.toLowerCase().includes('piña colada'));
        const chilcano = products.find(p => p.name.toLowerCase().includes('chilcano'));
        const daikiri = products.find(p => p.name.toLowerCase().includes('daikiri'));
        const sakura = products.find(p => p.name.toLowerCase().includes('sakura'));
        const tropical = products.find(p => p.name.toLowerCase().includes('tropical'));
        const maracuyaSm = products.find(p => p.name.toLowerCase() === 'maracuya' || (p.category?.toLowerCase().includes('smothie') && p.name.toLowerCase().includes('maracuya')));
        const ichigo = products.find(p => p.name.toLowerCase().includes('ichigo'));

        const tragosList = [pinaColada, chilcano, daikiri, sakura, tropical, maracuyaSm, ichigo].filter(Boolean);

        addBotMessage(
          '¡Nuestros Tragos de Autor y Smoothies Fusión son preparados al momento con fruta fresca y bien heladitos!\n\n• **Piña Colada (S/. 12.00):** Cremosa, refrescante y tropical.\n• **Chilcano de Maracuyá (S/. 12.00):** Pisco con maracuyá y ginger ale bien burbujeante.\n• **Daikiri (S/. 12.00):** Coctel caribeño con toque cítrico frutal.\n• **Sakura Berry (S/. 12.00):** Smoothie fusión frutos rojos y flor de cerezo.\n• **Tropical / Ichigo (S/. 12.00):** Deliciosa combinación de fresas y frutas.\n\nToca "+ Poner" para sumarlo a tu pedido:',
          {
            productCards: tragosList,
            quickOptions: [
              { label: '🍗 Ver Alitas', action: 'show_wings' },
              { label: '🍔 Ver Hamburguesas', action: 'show_burgers' },
              { label: '🚀 Finalizar Pedido', action: 'open_checkout' }
            ]
          }
        );
        break;
      }
      // 🍔 HAMBURGUESAS ARTESANALES COMPLETAS
      case 'show_burgers': {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '🍔 Muéstrame las Hamburguesas', time: 'Ahora' }]);
        
        // Extraer todas las hamburguesas reales de Supabase
        const clasica = products.find(p => p.name.toLowerCase().includes('clasica'));
        const miso = products.find(p => p.name.toLowerCase() === 'miso' || p.name.toLowerCase().includes('miso'));
        const katsu = products.find(p => p.name.toLowerCase().includes('katsu'));
        const samurai = products.find(p => p.name.toLowerCase().includes('samurai'));
        const sumo = products.find(p => p.name.toLowerCase().includes('sumo'));

        const burgersList = [samurai, sumo, miso, katsu, clasica].filter(Boolean);

        addBotMessage(
          '¡Nuestras hamburguesas son 100% artesanales, vienen con papas fritas crocantes y salsas de la casa!\n\n• **Samurai (S/. 12.00):** Doble Cheddar + Huevo + Aros de cebolla crocantes.\n• **Sumo (S/. 15.00):** Doble carne artesanal + Doble queso + Aros de cebolla.\n• **Miso (S/. 10.00):** Carne, huevo y cebolla caramelizada suavecita.\n• **Pollo Katsu (S/. 11.00):** Pechuga al panko crujiente estilo japonés.\n• **Takemi Clásica (S/. 8.00):** Carne artesanal jugosa y papas.\n\nElige la que más se te antoje y la pongo en tu pedido:',
          {
            productCards: burgersList,
            quickOptions: [
              { label: '🍹 Ver Tragos y Smoothies (S/ 12)', action: 'show_tragos' },
              { label: '🥤 Ver Bebidas Grandes para la mesa', action: 'show_big_drinks' },
              { label: '🍗 Ver Alitas', action: 'show_wings' }
            ]
          }
        );
        break;
      }

      // 🥤 BEBIDAS GRANDES Y FAMILIARES
      case 'show_big_drinks': {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '🥤 Recomiéndame Bebidas Grandes / Jarras', time: 'Ahora' }]);

        // Extraer bebidas grandes de Supabase
        const gaseosa2L = products.find(p => p.name.toLowerCase().includes('2 l') || p.name.toLowerCase().includes('2l'));
        const jarras = products.find(p => p.name.toLowerCase().includes('jarra'));
        const pepsi15 = products.find(p => p.name.toLowerCase().includes('pepsi 1.5') || p.name.toLowerCase().includes('1.5'));
        const gaseosa1L = products.find(p => p.name.toLowerCase().includes('1l') && !p.name.toLowerCase().includes('2'));
        const vasoMaracuya = products.find(p => p.name.toLowerCase().includes('vaso maracuya'));

        const bigDrinks = [gaseosa2L, jarras, pepsi15, gaseosa1L, vasoMaracuya].filter(Boolean);

        addBotMessage(
          '¡Para disfrutar en la mesa o compartir en familia tenemos las mejores bebidas heladas grandes!\n\n• **Gaseosa 2 Litros (S/. 8.00):** Inka Kola o Coca Cola familiar.\n• **Jarras de Chicha / Maracuyá (S/. 10.00):** Jarra grande refrescante recién preparada.\n• **Pepsi 1.5L (S/. 6.00):** Tamaño ideal para 2 a 3 personas.\n• **Gaseosa 1 Litro (S/. 6.00):** Inka Kola o Coca Cola.\n\nToca "+ Poner" para sumarla a tu pedido:',
          {
            productCards: bigDrinks,
            quickOptions: [
              { label: '🍔 Ver Hamburguesas', action: 'show_burgers' },
              { label: '🍗 Ver Alitas y Combos', action: 'show_wings' },
              { label: '🚀 Finalizar Pedido', action: 'open_checkout' }
            ]
          }
        );
        break;
      }

      // 🍗 ALITAS Y COMBOS
      case 'show_wings': {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '🍗 Ver Alitas y Combos Estrella', time: 'Ahora' }]);

        const duo = products.find(p => p.name.toLowerCase().includes('duo'));
        const power = products.find(p => p.name.toLowerCase().includes('power'));
        const legend = products.find(p => p.name.toLowerCase().includes('legend'));
        const fusion = products.find(p => p.name.toLowerCase().includes('fusion'));
        const combo = products.find(p => p.name.toLowerCase() === 'combo takemi');

        const wingsList = [duo, power, legend, fusion, combo].filter(Boolean);

        addBotMessage(
          '¡Nuestras alitas son las reinas de la casa! Vienen con papas fritas y salsas artesanales a elección:\n\n• **Takemi Duo (S/. 29.00):** 2 sabores de alitas + papas + salsas.\n• **TAKEMI POWER (S/. 50.00):** 15 alitas + Takemeshi + Jarra de chicha incluida.\n• **Takemi Legend (S/. 58.00):** 4 sabores de alitas + papas + 4 salsas.\n• **Fusion (S/. 45.00):** 15 alitas con 3 sabores a elección.\n• **Combo Takemi (S/. 19.00):** 5 alitas + Takemeshi + ensalada + gaseosa.',
          {
            wingsFlavorsList: true,
            productCards: wingsList,
            quickOptions: [
              { label: '🍹 Tragos y Smoothies Fusión', action: 'show_tragos' },
              { label: '🥤 Bebidas Grandes', action: 'show_big_drinks' },
              { label: '🍔 Ver Hamburguesas', action: 'show_burgers' }
            ]
          }
        );
        break;
      }

      // 🥢 PIQUEOS Y ESPECIALES
      case 'show_piqueos': {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '🥢 Piqueos y Especiales Fusión', time: 'Ahora' }]);

        const dumpling = products.find(p => p.name.toLowerCase().includes('dumpling'));
        const takemeshi = products.find(p => p.name.toLowerCase().includes('takemeshi'));
        const papaFrita = products.find(p => p.name.toLowerCase() === 'papa frita' || p.name.toLowerCase().includes('papa frita'));
        const kajatsuPollo = products.find(p => p.name.toLowerCase().includes('kajatsu de pollo'));
        const kajatsuChancho = products.find(p => p.name.toLowerCase().includes('kajatsu de chancho'));

        addBotMessage(
          '¡Para acompañar al centro de la mesa o un antojo oriental fusión!\n\n• **Takemeshi:** Delicioso arroz chaufa fusión (Media porción S/. 8 / Porción S/. 14).\n• **Papas Fritas:** Crocantes doradas (Pequeña S/. 8 / Grande S/. 14).\n• **Dumplings:** Empanaditas japonesas al vapor o fritas.\n\nElige el tamaño o porción que más te guste:',
          {
            productCards: [takemeshi, papaFrita, dumpling, kajatsuPollo, kajatsuChancho].filter(Boolean),
            quickOptions: [
              { label: '🚀 Finalizar Pedido', action: 'open_checkout' },
              { label: '🥤 Bebidas Grandes', action: 'show_big_drinks' }
            ]
          }
        );
        break;
      }

      // 🛵 GUÍA DE PEDIDO
      case 'how_to_order': {
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '🛵 ¿Cómo se hace el pedido?', time: 'Ahora' }]);
        addBotMessage('', { infoGuide: 'how_to_order' });
        break;
      }

      // 📍 UBICACIÓN Y HORARIOS
      case 'location': {
        const hStatus = verificarHorarioAtencion();
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: '📍 Horario y Ubicación', time: 'Ahora' }]);
        const extraDesc = hStatus.estaAbierto 
          ? '¡Estamos **abiertos ahora mismo** y recibiendo pedidos directos al POS!'
          : `**Aviso importante:** ${hStatus.mensaje}`;
        addBotMessage(`Aquí tienes toda nuestra información oficial:\n\n${extraDesc}`, { infoGuide: 'location' });
        break;
      }

      case 'open_checkout': {
        if (onOpenCheckout) onOpenCheckout();
        setIsOpen(false);
        break;
      }

      case 'open_cart': {
        if (onOpenCart) onOpenCart();
        setIsOpen(false);
        break;
      }

      default:
        break;
    }
  };

  // Motor de Búsqueda Inteligente (NLP / Búsqueda en los 42 platos de la carta)
  const handleSendMessage = (e) => {
    e.preventDefault();
    const query = inputValue.trim();
    if (!query) return;

    setHasInteracted(true);
    setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: query, time: 'Ahora' }]);
    setInputValue('');

    const q = query.toLowerCase();

    // 1. Detección de Tragos, Cocteles y Smoothies
    if (
      q.includes('trago') || q.includes('tragos') || 
      q.includes('coctel') || q.includes('cocteles') || q.includes('cocktail') || 
      q.includes('piña colada') || q.includes('chilcano') || q.includes('daikiri') || 
      q.includes('smoothie') || q.includes('smothie') || q.includes('sakura') || 
      q.includes('ichigo') || q.includes('tropical') || q.includes('pisco') || q.includes('sour')
    ) {
      handleAction('show_tragos');
      return;
    }

    // 2. Detección de Bebidas Grandes y Jarras
    if (q.includes('grande') || q.includes('familiar') || q.includes('2l') || q.includes('2 litros') || q.includes('1.5') || q.includes('jarra') || q.includes('chicha') || q.includes('litro')) {
      handleAction('show_big_drinks');
      return;
    }

    // 3. Detección de Hamburguesas
    if (q.includes('hamburguesa') || q.includes('samurai') || q.includes('sumo') || q.includes('miso') || q.includes('katsu') || q.includes('carne') || q.includes('burguer')) {
      handleAction('show_burgers');
      return;
    }

    // 4. Detección de Alitas y Combos
    if (q.includes('alita') || q.includes('duo') || q.includes('legend') || q.includes('power') || q.includes('fusion') || q.includes('combo') || q.includes('salsa') || q.includes('acevichada') || q.includes('bbq') || q.includes('bufalo') || q.includes('krispi')) {
      handleAction('show_wings');
      return;
    }

    // 5. Detección de Bebidas generales
    if (q.includes('bebida') || q.includes('gaseosa') || q.includes('agua') || q.includes('refresco')) {
      handleAction('show_big_drinks');
      return;
    }

    // 6. Ubicación y Horarios
    if (q.includes('donde') || q.includes('direccion') || q.includes('ubicacion') || q.includes('horario') || q.includes('hora') || q.includes('abierto') || q.includes('abren') || q.includes('cerrado') || q.includes('cierran') || q.includes('telefono')) {
      handleAction('location');
      return;
    }

    // 7. Pedido y Checkout
    if (q.includes('pedir') || q.includes('cuenta') || q.includes('pagar') || q.includes('delivery') || q.includes('mesa') || q.includes('finalizar') || q.includes('listo')) {
      const hStatus = verificarHorarioAtencion();
      if (!hStatus.estaAbierto) {
        addBotMessage(
          `🔴 **Nuestra cocina se encuentra fuera de horario de pedidos.**\n\n${hStatus.mensaje}\n\nPuedes tener listo tu pedido en el carrito o escribirnos a nuestro WhatsApp (+51 920 214 837) para cualquier consulta previa.`,
          {
            quickOptions: [
              { label: '📍 Ver Horario Oficial', action: 'location' },
              { label: '🛒 Ver mi Carrito', action: 'open_cart' }
            ]
          }
        );
        return;
      }

      if (cartCount > 0) {
        addBotMessage(
          `¡Perfecto! Tienes ${cartCount} platos listos en tu carrito por un total de S/. ${cartTotal.toFixed(2)}. Toca el botón verde abajo para elegir tu Mesa o ingresar tus datos de Delivery:`,
          { showCartSummary: true }
        );
      } else {
        handleAction('how_to_order');
      }
      return;
    }

    // 7. Búsqueda exacta en catálogo completo
    const matches = products.filter(p => 
      p.name.toLowerCase().includes(q) || 
      (p.description && p.description.toLowerCase().includes(q))
    ).slice(0, 4);

    if (matches.length > 0) {
      addBotMessage(
        `¡Encontré estas opciones para "${query}" en nuestra carta! Toca "+ Poner" para sumarlas a tu pedido:`,
        {
          productCards: matches,
          quickOptions: [
            { label: '🥤 Sumar Bebida Grande (2L / Jarra)', action: 'show_big_drinks' },
            { label: '🚀 Finalizar Pedido', action: 'open_checkout' }
          ]
        }
      );
    } else {
      addBotMessage(
        `No encontré un plato con el nombre "${query}", pero mira las 3 categorías principales de Takemi:`,
        {
          mainMenuPills: true
        }
      );
    }
  };

  const resetChat = () => {
    setMessages(initialMessages);
  };

  return (
    <>
      {/* Toast animado al agregar plato */}
      {addedAnimation && (
        <div className="fixed top-20 right-4 sm:right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-2 border border-emerald-400 animate-in fade-in slide-in-from-top-4 duration-300">
          <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
          <span className="font-ninja text-xs sm:text-sm">¡{addedAnimation} puesto en el carrito! 🛒</span>
        </div>
      )}

      {/* Globito de Saludo Proactivo Flotante */}
      {showGreeting && !isOpen && (
        <div 
          onClick={handleOpenBot}
          className="fixed bottom-24 right-4 sm:right-6 z-40 max-w-[290px] sm:max-w-xs bg-zinc-950 text-white p-3.5 rounded-2xl shadow-2xl border border-amber-400/50 backdrop-blur-md cursor-pointer transform hover:scale-105 transition-all duration-300 animate-in fade-in slide-in-from-bottom-3"
        >
          <div className="flex items-start gap-2.5">
            <div className="relative flex-shrink-0">
              <img 
                src="/bot-take.png" 
                alt="Bot Take"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/logo.png'; }}
                className="w-10 h-10 rounded-xl object-contain bg-amber-400 p-0.5 border border-amber-300 shadow-md"
              />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-950 animate-pulse"></span>
            </div>
            <div className="flex-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-ninja text-amber-400 font-bold tracking-wider">BOT TAKE 🥷</span>
                <button 
                  onClick={(e) => { e.stopPropagation(); setShowGreeting(false); }}
                  className="text-zinc-400 hover:text-white p-0.5 rounded"
                >
                  <X size={13} />
                </button>
              </div>
              <p className="text-zinc-200 mt-1 leading-relaxed">
                ¡Hola! Bienvenido a Takemi 🔥 Te ayudo a armar tu pedido con alitas, hamburguesas y bebidas grandes.
              </p>
            </div>
          </div>
          <div className="absolute -bottom-2 right-6 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-zinc-950"></div>
        </div>
      )}

      {/* Botón Flotante Principal de BOT TAKE */}
      <div className="fixed bottom-5 right-4 sm:right-6 z-40">
        <button
          onClick={() => (isOpen ? handleCloseBot() : handleOpenBot())}
          className="group relative flex items-center gap-2.5 bg-gradient-to-r from-zinc-950 via-zinc-900 to-black text-white p-1.5 sm:p-2 pr-4 rounded-full shadow-2xl border-2 border-amber-400 hover:border-red-500 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-amber-500/20"
          title="Habla con Bot Take - Mesero Virtual"
          aria-label="Abrir asistente Bot Take"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-red-600 via-amber-500 to-yellow-400 rounded-full blur-sm opacity-50 group-hover:opacity-100 transition duration-300"></div>

          <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-amber-400 p-0.5 border border-amber-200 flex-shrink-0 shadow-inner flex items-center justify-center">
            <img 
              src="/bot-take.png" 
              alt="Bot Take"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/logo.png'; }}
              className="w-full h-full object-contain group-hover:scale-110 transition-transform"
            />
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-zinc-900"></span>
          </div>

          <div className="relative text-left hidden xs:block pr-1">
            <div className="flex items-center gap-1">
              <span className="font-ninja text-xs sm:text-sm text-white tracking-wider leading-none">
                BOT TAKE
              </span>
              <span className="text-[10px]">🥷</span>
            </div>
            <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1 mt-0.5">
              <Sparkles size={10} className="text-amber-400 animate-spin" style={{ animationDuration: '3s' }} />
              Mesero Virtual
            </span>
          </div>
        </button>
      </div>

      {/* Ventana de Chat de BOT TAKE */}
      {isOpen && (
        <div className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[420px] h-[600px] max-h-[88vh] bg-zinc-950 text-white rounded-3xl shadow-2xl border border-zinc-800 z-50 flex flex-col overflow-hidden backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200">
          
          {/* Header Ninja Profesional */}
          <div className="relative bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 p-3.5 sm:p-4 border-b border-zinc-800 flex items-center justify-between">
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-amber-400"></div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <img 
                  src="/bot-take.png" 
                  alt="Bot Take"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/logo.png'; }}
                  className="w-10 h-10 rounded-2xl object-contain bg-amber-400 p-0.5 border border-amber-300 shadow-md"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-zinc-950"></span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-ninja text-base text-white tracking-wider">BOT TAKE</h3>
                  <span className="bg-gradient-to-r from-red-600 to-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase">
                    Mesero Ninja
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  Arma tu pedido completo • Takemi
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={resetChat}
                title="Reiniciar pedido guiado"
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              >
                <RefreshCw size={15} />
              </button>
              <button
                onClick={handleCloseBot}
                className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Mini-Ticket en Vivo del Carrito en el Top si ya hay productos */}
          {cartCount > 0 && (
            <div className="bg-gradient-to-r from-zinc-900 to-zinc-950 px-4 py-2 border-b border-amber-500/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="bg-amber-400/20 text-amber-300 p-1 rounded-lg">
                  <ShoppingBag size={14} />
                </div>
                <div>
                  <span className="text-zinc-300 font-medium">Llevas {cartCount} {cartCount === 1 ? 'plato' : 'platos'}:</span>
                  <span className="font-ninja text-amber-400 font-bold ml-1.5">S/. {cartTotal.toFixed(2)}</span>
                </div>
              </div>
              {(() => {
                const hStatus = verificarHorarioAtencion();
                return (
                  <button
                    onClick={() => handleAction('open_checkout')}
                    className={`px-3 py-1.5 rounded-xl font-ninja text-xs tracking-wider transition shadow-md active:scale-95 ${
                      !hStatus.estaAbierto
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white hover:scale-105'
                    }`}
                  >
                    {!hStatus.estaAbierto ? '🕒 Ver Horario' : '🚀 Pedir Ya'}
                  </button>
                );
              })()}
            </div>
          )}

          {/* Área de Mensajes */}
          <div className="flex-1 p-3.5 sm:p-4 overflow-y-auto space-y-3.5 bg-zinc-900/40 text-sm">
            {messages.map((msg) => (
              <div 
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div 
                  className={`max-w-[94%] p-3.5 rounded-2xl leading-relaxed ${
                    msg.sender === 'user' 
                      ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white rounded-tr-none shadow-md' 
                      : 'bg-zinc-800/90 text-zinc-100 rounded-tl-none border border-zinc-700/60 shadow-lg'
                  }`}
                >
                  {/* Texto limpio sin asteriscos */}
                  {msg.text && <FormattedMessageText text={msg.text} />}

                  {/* Menú Principal de Inicio con Botones Visuales Grandes */}
                  {msg.mainMenuPills && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 grid grid-cols-1 gap-2">
                      <button
                        onClick={() => handleAction('show_wings')}
                        className="bg-gradient-to-r from-zinc-900 to-zinc-800 hover:from-zinc-800 hover:to-zinc-700 border border-amber-400/50 p-2.5 rounded-xl text-left flex items-center justify-between transition group shadow-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">🍗</span>
                          <div>
                            <span className="text-xs font-bold text-white block">Combos de Alitas Fusión</span>
                            <span className="text-[11px] text-amber-300">Takemi Duo (S/ 29), Power (S/ 50), Legend (S/ 58)</span>
                          </div>
                        </div>
                        <ChevronRight size={15} className="text-amber-400" />
                      </button>

                      <button
                        onClick={() => handleAction('show_burgers')}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-400/50 p-2.5 rounded-xl text-left flex items-center justify-between transition group"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">🍔</span>
                          <div>
                            <span className="text-xs font-bold text-white block">Hamburguesas Artesanales</span>
                            <span className="text-[11px] text-zinc-400">Samurai (S/ 12), Sumo Doble (S/ 15), Miso, Clásica</span>
                          </div>
                        </div>
                        <ChevronRight size={15} className="text-zinc-400 group-hover:text-amber-300 transition" />
                      </button>

                      <button
                        onClick={() => handleAction('show_tragos')}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-pink-500/50 p-2.5 rounded-xl text-left flex items-center justify-between transition group"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">🍹</span>
                          <div>
                            <span className="text-xs font-bold text-white block">Tragos y Smoothies Fusión</span>
                            <span className="text-[11px] text-pink-300">Piña Colada, Chilcano, Daikiri, Sakura Berry (S/ 12)</span>
                          </div>
                        </div>
                        <ChevronRight size={15} className="text-zinc-400 group-hover:text-pink-400 transition" />
                      </button>

                      <button
                        onClick={() => handleAction('show_big_drinks')}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-400/50 p-2.5 rounded-xl text-left flex items-center justify-between transition group"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">🥤</span>
                          <div>
                            <span className="text-xs font-bold text-white block">Bebidas Grandes y Jarras</span>
                            <span className="text-[11px] text-emerald-400">Gaseosa 2L (S/ 8), Jarra Chicha (S/ 10), Pepsi 1.5L</span>
                          </div>
                        </div>
                        <ChevronRight size={15} className="text-zinc-400 group-hover:text-amber-300 transition" />
                      </button>

                      <button
                        onClick={() => handleAction('show_piqueos')}
                        className="bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800 p-2 rounded-xl text-left flex items-center justify-between transition text-zinc-300 hover:text-white"
                      >
                        <div className="flex items-center gap-2">
                          <span>🥢</span>
                          <span className="text-xs">Piqueos Fusión (Dumplings, Takemeshi, Kajatsu)</span>
                        </div>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  )}

                  {/* Lista de Sabores de Alitas */}
                  {msg.wingsFlavorsList && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 grid grid-cols-2 gap-1.5 text-xs">
                      <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-700/50">
                        <span className="text-amber-300 font-bold block">🍋 Acevichada</span>
                        <span className="text-[10px] text-zinc-400">Nikkei cítrica y fresca</span>
                      </div>
                      <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-700/50">
                        <span className="text-amber-300 font-bold block">🍯 BBQ Artesanal</span>
                        <span className="text-[10px] text-zinc-400">Dulce y bien ahumada</span>
                      </div>
                      <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-700/50">
                        <span className="text-red-400 font-bold block">🌶️ Búfalo Picante</span>
                        <span className="text-[10px] text-zinc-400">Picante e intensa</span>
                      </div>
                      <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-700/50">
                        <span className="text-amber-300 font-bold block">🥢 Japonesa</span>
                        <span className="text-[10px] text-zinc-400">Teriyaki con ajonjolí</span>
                      </div>
                      <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-700/50">
                        <span className="text-yellow-400 font-bold block">🌟 Maracuyá</span>
                        <span className="text-[10px] text-zinc-400">Glaseado agridulce</span>
                      </div>
                      <div className="bg-zinc-900/80 p-2 rounded-lg border border-zinc-700/50">
                        <span className="text-amber-300 font-bold block">🍗 Krispi</span>
                        <span className="text-[10px] text-zinc-400">Extra crocante dorada</span>
                      </div>
                    </div>
                  )}

                  {/* Selector Interactivo de Sabores al agregar Alitas */}
                  {msg.wingsFlavorPicker && (
                    <div className="mt-3 pt-2 border-t border-zinc-700/50 space-y-2">
                      <span className="text-[11px] text-zinc-300 font-bold block">
                        👉 Toca para elegir tus 2 salsas favoritas:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {['🍋 Acevichada', '🍯 BBQ', '🌶️ Búfalo', '🥢 Japonesa', '🌟 Maracuyá', '🍗 Krispi'].map((sabor, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              addBotMessage(`¡Excelente! Salsa **${sabor}** anotada para tus alitas 👌\n\nAhora, ¿con qué bebida grande para la mesa acompañamos el plato?`, {
                                showBigDrinks: true,
                                showCartSummary: true
                              });
                            }}
                            className="bg-zinc-900 hover:bg-amber-500 hover:text-black border border-amber-400/40 text-amber-200 text-[11px] font-semibold px-2.5 py-1 rounded-full transition shadow-sm"
                          >
                            {sabor}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Selector Interactivo de Porciones (Papa Frita, Takemeshi, Dumplings, etc.) */}
                  {msg.portionPicker && msg.portionPicker.options?.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 space-y-2">
                      <span className="text-xs text-amber-300 font-bold block">
                        👉 Selecciona la porción para tu {msg.portionPicker.product?.name}:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.portionPicker.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            onClick={() => handleSelectPortion(msg.portionPicker.product, opt)}
                            className="bg-zinc-900 hover:bg-amber-500 hover:text-black border border-amber-400/50 text-amber-200 p-2.5 rounded-xl font-ninja text-xs flex items-center justify-between transition shadow-md group"
                          >
                            <span className="font-bold">{opt.nombre}</span>
                            <span className="bg-amber-400/20 group-hover:bg-black/20 text-white group-hover:text-black px-2 py-0.5 rounded text-[11px] font-bold">
                              S/. {parseFloat(opt.precio || 0).toFixed(2)}
                            </span>
                          </button>
                        ))}
                      </div>
                      {onPersonalizar && (
                        <button
                          onClick={() => onPersonalizar(msg.portionPicker.product)}
                          className="text-[11px] text-zinc-400 hover:text-amber-300 underline block pt-1"
                        >
                          ⚙️ O abrir personalizador completo
                        </button>
                      )}
                    </div>
                  )}

                  {/* Sugerencia Directa de Bebidas Grandes y Familiares */}
                  {msg.showBigDrinks && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 space-y-2">
                      <span className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
                        <GlassWater size={14} /> Bebidas Grandes y Familiares para la mesa:
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {products.filter(p => 
                          p.name.toLowerCase().includes('2 l') || 
                          p.name.toLowerCase().includes('2l') || 
                          p.name.toLowerCase().includes('jarra') || 
                          p.name.toLowerCase().includes('pepsi 1.5') ||
                          p.name.toLowerCase().includes('1l')
                        ).slice(0, 3).map(drink => (
                          <div 
                            key={drink.id}
                            className="bg-zinc-900 p-2 rounded-xl border border-zinc-700/80 flex items-center justify-between gap-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img src={drink.image} alt={drink.name} className="w-10 h-10 rounded-lg object-cover bg-zinc-800" />
                              <div className="min-w-0">
                                <span className="text-xs font-bold text-white block truncate">{drink.name}</span>
                                <span className="text-[11px] text-emerald-400 font-bold">S/. {drink.price.toFixed(2)}</span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleBotAddToCart(drink)}
                              className="bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-ninja tracking-wider flex items-center gap-1 shadow flex-shrink-0"
                            >
                              <Plus size={12} />
                              <span>Sumar</span>
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            addBotMessage('¡De acuerdo! Tu pedido ya tiene lo principal. Puedes confirmarlo cuando gustes:', {
                              showCartSummary: true
                            });
                          }}
                          className="bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-white text-[11px] py-1.5 px-3 rounded-lg border border-zinc-800 text-center transition"
                        >
                          👌 No deseo bebida grande, así está bien
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Sugerencia de Piqueos */}
                  {msg.showPiqueos && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 space-y-2">
                      <span className="text-xs text-amber-300 font-bold flex items-center gap-1.5">
                        🥢 Piqueos para picar al centro:
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {products.filter(p => 
                          p.name.toLowerCase().includes('dumpling') || 
                          p.name.toLowerCase().includes('takemeshi') || 
                          p.name.toLowerCase() === 'papa frita' || 
                          p.name.toLowerCase().includes('papa frita')
                        ).slice(0, 3).map(piqueo => {
                          const minP = obtenerPrecioMinimo(piqueo);
                          const tienePrecioCero = parseFloat(piqueo.price || 0) <= 0;

                          return (
                            <div 
                              key={piqueo.id}
                              className="bg-zinc-900 p-2 rounded-xl border border-zinc-700/80 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <img src={piqueo.image} alt={piqueo.name} className="w-10 h-10 rounded-lg object-cover bg-zinc-800" />
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-white block truncate">{piqueo.name}</span>
                                  {tienePrecioCero ? (
                                    <span className="text-[11px] text-amber-400 font-bold">Desde S/. {minP.toFixed(2)}</span>
                                  ) : (
                                    <span className="text-[11px] text-amber-400 font-bold">S/. {parseFloat(piqueo.price).toFixed(2)}</span>
                                  )}
                                </div>
                              </div>
                              <button
                                onClick={() => handleBotAddToCart(piqueo)}
                                className="bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white px-2.5 py-1.5 rounded-lg text-[11px] font-ninja tracking-wider flex items-center gap-1 shadow flex-shrink-0"
                              >
                                <Plus size={12} />
                                <span>{tienePrecioCero ? 'Porción' : 'Poner'}</span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Tarjetas Visuales de Productos recomendados con botón de agregar directo */}
                  {msg.productCards && msg.productCards.length > 0 && (
                    <div className="mt-3 space-y-2.5 pt-2 border-t border-zinc-700/50">
                      {msg.productCards.map((product) => {
                        const precioMin = obtenerPrecioMinimo(product);
                        const tienePrecioCero = parseFloat(product.price || 0) <= 0;

                        return (
                          <div 
                            key={product.id}
                            className="bg-zinc-900/90 rounded-2xl p-2.5 flex items-center gap-3 border border-zinc-700/80 hover:border-amber-400/60 transition shadow-md"
                          >
                            <img 
                              src={product.image} 
                              alt={product.name}
                              className="w-14 h-14 rounded-xl object-cover flex-shrink-0 bg-zinc-800 shadow"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-ninja text-xs sm:text-sm text-white truncate tracking-wide">
                                {product.name}
                              </h4>
                              <p className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5">
                                {product.description}
                              </p>
                              {tienePrecioCero ? (
                                <p className="font-ninja text-xs text-amber-400 mt-1 font-bold">
                                  <span className="text-[9px] uppercase font-normal text-zinc-400 mr-1">Desde</span>
                                  S/. {precioMin.toFixed(2)}
                                </p>
                              ) : (
                                <p className="font-ninja text-sm text-amber-400 mt-1 font-bold">
                                  S/. {parseFloat(product.price).toFixed(2)}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => handleBotAddToCart(product)}
                              className="bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white px-3 py-2 rounded-xl text-xs font-ninja tracking-wider flex items-center gap-1 shadow-md hover:scale-105 active:scale-95 transition flex-shrink-0"
                            >
                              <Plus size={13} />
                              <span>{tienePrecioCero ? 'Porción' : 'Poner'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Tarjetas Visuales de Información (Ubicación / ¿Cómo pedir?) */}
                  {msg.infoGuide === 'location' && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 space-y-2 text-xs">
                      <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-700/60 flex items-start gap-2.5">
                        <MapPin size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-white block">Dirección Oficial</span>
                          <span className="text-zinc-300">Calle Sapiola 1776, La Esperanza (Trujillo)</span>
                        </div>
                      </div>

                      <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-700/60 flex items-start gap-2.5">
                        <Clock size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-white block">Horario de Atención</span>
                          <span className="text-zinc-300 block">Miércoles a Domingo de 6:30 PM a 12:00 AM (Medianoche)</span>
                          {(() => {
                            const hStatus = verificarHorarioAtencion();
                            return hStatus.estaAbierto ? (
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md mt-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                ¡Abierto ahora! Tomando pedidos
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md mt-1.5">
                                🔴 Cerrado ahora • Abre 6:30 PM
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-700/60 flex items-start gap-2.5">
                        <Phone size={18} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-white block">WhatsApp y Llamadas</span>
                          <a 
                            href="https://wa.me/51920214837" 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-emerald-400 hover:underline font-bold"
                          >
                            +51 920 214 837
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {msg.infoGuide === 'how_to_order' && (
                    <div className="mt-3 pt-2.5 border-t border-zinc-700/50 space-y-2 text-xs">
                      <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-700/60">
                        <span className="font-bold text-amber-400 block mb-1">1. Arma tu plato con Bot Take</span>
                        <span className="text-zinc-300">Toca "+ Poner" en tus platos y bebidas grandes favoritas.</span>
                      </div>
                      <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-700/60">
                        <span className="font-bold text-amber-400 block mb-1">2. Modalidad flexible</span>
                        <span className="text-zinc-300">Elige En Mesa (seleccionas tu mesa en vivo), Para Llevar o Delivery.</span>
                      </div>
                      <div className="bg-zinc-900 p-2.5 rounded-xl border border-zinc-700/60">
                        <span className="font-bold text-amber-400 block mb-1">3. Directo al POS de Cocina</span>
                        <span className="text-zinc-300">Tu pedido suena en la cocina al instante. Pagas al recibir en efectivo, Yape o Plin.</span>
                      </div>
                    </div>
                  )}

                  {/* Resumen del Ticket con Botón de Confirmación Directa */}
                  {msg.showCartSummary && cartCount > 0 && (
                    <div className="mt-3 p-3 bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 rounded-2xl border border-emerald-500/40 shadow-inner">
                      <div className="flex items-center justify-between text-xs mb-2 pb-2 border-b border-zinc-800">
                        <span className="text-zinc-400 font-bold uppercase tracking-wider">Tu Pedido Actual</span>
                        <span className="font-ninja text-emerald-400 text-sm font-bold">
                          Total: S/. {cartTotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="space-y-1.5 mb-3">
                        {cart.map((item, idx) => {
                          const itemPrice = (item.unitPrice !== undefined ? item.unitPrice : item.price) || 0;
                          return (
                            <div key={idx} className="flex justify-between text-xs text-zinc-300">
                              <div>
                                <span>{item.quantity}x {item.name}</span>
                                {item.agregados && item.agregados.length > 0 && (
                                  <span className="text-[10px] text-amber-300/80 block">
                                    {item.agregados.map(a => a.nombre).join(', ')}
                                  </span>
                                )}
                              </div>
                              <span className="font-mono text-zinc-400">S/. {(itemPrice * item.quantity).toFixed(2)}</span>
                            </div>
                          );
                        })}
                      </div>
                      {(() => {
                        const hStatus = verificarHorarioAtencion();
                        return (
                          <button
                            onClick={() => handleAction('open_checkout')}
                            className={`w-full py-2.5 px-4 rounded-xl font-ninja text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg transition ${
                              !hStatus.estaAbierto
                                ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/40'
                                : 'bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-emerald-900/40 hover:scale-102'
                            }`}
                          >
                            {!hStatus.estaAbierto ? (
                              <>
                                <Clock size={16} />
                                <span>Ver Horario y Pedido</span>
                              </>
                            ) : (
                              <span>🚀 Finalizar Pedido (Mesa / Delivery)</span>
                            )}
                          </button>
                        );
                      })()}
                    </div>
                  )}

                  {/* Botones de Opciones Rápidas */}
                  {msg.quickOptions && msg.quickOptions.length > 0 && (
                    <div className="mt-3 pt-2 border-t border-zinc-700/50 flex flex-wrap gap-1.5">
                      {msg.quickOptions.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => handleAction(opt.action)}
                          className="bg-zinc-900 hover:bg-zinc-700 text-amber-300 hover:text-white border border-amber-500/30 hover:border-amber-400 text-[11px] font-medium px-2.5 py-1 rounded-full transition flex items-center gap-1 shadow-sm"
                        >
                          <span>{opt.label}</span>
                          <ArrowRight size={10} className="opacity-70" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-zinc-500 mt-1 px-1">{msg.time}</span>
              </div>
            ))}

            {/* Animación "Escribiendo..." */}
            {isTyping && (
              <div className="flex items-center gap-2 text-zinc-400 bg-zinc-800/80 px-3 py-2 rounded-2xl w-fit text-xs border border-zinc-700">
                <span className="font-ninja text-amber-400">Bot Take</span>
                <span className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Barra de Categorías Rápidas Fija */}
          <div className="bg-zinc-950 px-3 py-2 border-t border-zinc-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => handleAction('show_wings')}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-amber-400 text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap flex items-center gap-1 border border-zinc-800"
            >
              🍗 Alitas y Combos
            </button>
            <button
              onClick={() => handleAction('show_burgers')}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-amber-400 text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap flex items-center gap-1 border border-zinc-800"
            >
              🍔 Hamburguesas
            </button>
            <button
              onClick={() => handleAction('show_big_drinks')}
              className="bg-zinc-900 hover:bg-zinc-800 text-emerald-400 hover:text-emerald-300 text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap flex items-center gap-1 border border-emerald-900/60 font-semibold"
            >
              🥤 Bebidas Grandes
            </button>
            <button
              onClick={() => handleAction('show_piqueos')}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-amber-400 text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap flex items-center gap-1 border border-zinc-800"
            >
              🥢 Piqueos
            </button>
            <button
              onClick={() => handleAction('how_to_order')}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-amber-400 text-[11px] px-2.5 py-1 rounded-lg whitespace-nowrap flex items-center gap-1 border border-zinc-800"
            >
              🛵 Pedir
            </button>
          </div>

          {/* Formulario de Pregunta / Búsqueda */}
          <form 
            onSubmit={handleSendMessage}
            className="p-3 bg-zinc-950 border-t border-zinc-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Pide ej. gaseosa 2L, samurai, alitas dúo, sumo..."
              className="flex-1 bg-zinc-900 text-white placeholder-zinc-500 text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-zinc-700/80 outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="bg-gradient-to-r from-red-600 to-amber-500 disabled:opacity-40 hover:from-red-500 hover:to-amber-400 text-white p-2.5 rounded-xl transition shadow-md active:scale-95 flex-shrink-0"
              title="Enviar mensaje"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
