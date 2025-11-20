import React, { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, Plus, Minus, Trash2, ChevronLeft, ChevronRight, Star, MapPin, Phone, Clock, Instagram, Facebook, Send } from 'lucide-react';

// Datos de productos actualizados
const productsData = [
  // HAMBURGUESAS DE CARNE
  {
    id: 1,
    name: 'Hamburguesa Clásica',
    description: 'Jugosa carne de res, lechuga fresca,Papa hilo y nuestra salsas especiales',
    price: 6.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/736x/c3/0a/f6/c30af6ca108245b91e171ab6ce6c50e2.jpg',
    rating: 4.8
  },
  {
    id: 2,
    name: 'Hamburguesa Royal',
    description: 'Jugosa carne de res, Huevo, papa frita, lechuga fresca y nuestra salsas especiales ',
    price: 7.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/736x/f2/18/49/f21849411b88b1901af9bb3f25f2c57c.jpg',
    rating: 4.9
  },
  {
    id: 3,
    name: 'Hamburguesa Royal Cheese',
    description: 'Jugosa carne de res, Huevo,queso, papa frita, lechuga fresca y nuestra salsas especiales ',
    price: 8.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/736x/a6/3f/ca/a63fca36ddc63231e4820d9232f58305.jpg',
    rating: 4.9
  },
  {
    id: 4,
    name: 'Hamburguesa Extrema',
    description: 'Jugosa carne de res, Huevo, queso, tocino, chorizo, jamón, papa frita, lechuga fresca y nuestra salsas especiales ',
    price: 12.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/736x/f9/77/26/f97726ff21ea69c2d411572964ffb44d.jpg',
    rating: 5.0
  },
  {
    id: 5,
    name: 'Hamburguesa Hawaiana',
    description: 'Carne de res, piña, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 8.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/1200x/27/cc/40/27cc40845e97d6d40e6ff8c989c7ff67.jpg',
    rating: 4.7
  },
  {
    id: 6,
    name: 'Hamburguesa Parrillera',
    description: 'Carne de res, chorizo, Tocino, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 9.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/1200x/b1/6d/01/b16d01fd9a63f92cdb50bd9985c3d8ef.jpg',
    rating: 4.8
  },
  {
    id: 7,
    name: 'Choripán',
    description: 'Pan con chorizo, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 5.00,
    category: 'Hamburguesas de Carne',
    image: 'https://i.pinimg.com/736x/1a/1c/aa/1a1caab1562a93abb462bc4ff8ab877f.jpg',
    rating: 4.6
  },
  {
    id: 50,
    name: 'Hamburguesa Doble Takemi',
    description: 'Dos Carnes artesanales, queso, jamón y huevo, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 14.00,
    category: 'Hamburguesas de Carne',
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&h=600&fit=crop',
    rating: 4.6
  },

  // HAMBURGUESAS DE POLLO
  {
    id: 8,
    name: 'Hamburguesa de Pollo',
    description: 'Pollo Desmenuzado, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 7.00,
    category: 'Hamburguesas de Pollo',
    image: 'https://i.pinimg.com/1200x/b4/d5/86/b4d58652491ed5ce879e508c33c10c15.jpg',
    rating: 4.7
  },
  {
    id: 9,
    name: 'Hamburguesa Royal de Pollo',
    description: 'Pollo Desmenuzado,huevo, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 8.00,
    category: 'Hamburguesas de Pollo',
    image: 'https://i.pinimg.com/736x/57/ff/55/57ff5544d9f4f2ee665e2b200c7ea187.jpg',
    rating: 4.8
  },
  {
    id: 10,
    name: 'Burguer Royal Cheese de Pollo',
    description: 'Pollo Desmenuzado,huevo,queso, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 9.00,
    category: 'Hamburguesas de Pollo',
    image: 'https://i.pinimg.com/1200x/a8/58/0a/a8580a315bd5ce41172efaabaae2b72d.jpg',
    rating: 4.8
  },
  {
    id: 11,
    name: 'Burguer Mixta',
    description: 'Combinación de carne de res y Pollo Desmenuzado,huevo, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 9.50,
    category: 'Hamburguesas de Pollo',
    image: 'https://i.pinimg.com/1200x/fd/6f/74/fd6f74322dabe093685f076ffc03bd04.jpg',
    rating: 4.9
  },

  // TAKEMI SALCHIS
  {
    id: 12,
    name: 'Salchipapa Clásica',
    description: 'Papas fritas con hot dog, lechuga fresca y nuestra salsas especiales ',
    price: 7.50,
    category: 'Takemi Salchis',
    image: 'https://i.pinimg.com/1200x/25/59/56/25595667efbaa52a8c44974c2235b813.jpg',
    rating: 4.6
  },
  {
    id: 13,
    name: 'Salchipapa Mixta',
    description: 'Papas fritas con hot dog,chorizo, lechuga fresca y nuestra salsas especiales ',
    price: 9.50,
    category: 'Takemi Salchis',
    image: 'https://i.pinimg.com/1200x/fc/13/98/fc139837b8af08fd7cc05c30c2726012.jpg',
    rating: 4.7
  },
  {
    id: 14,
    name: 'Salchitake',
    description: 'Papa frita con Huevo, queso, tocino, chorizo, papa frita, lechuga fresca y nuestra salsas especiales',
    price: 10.00,
    category: 'Takemi Salchis',
    image: 'https://i.pinimg.com/1200x/ff/5a/ca/ff5acad6c5e21da356251b4ee4c6006b.jpg',
    rating: 4.8
  },
  {
    id: 15,
    name: 'Salchipollo Clásica',
    description: 'Papas fritas con pollo frito, lechuga fresca y nuestra salsas especiales',
    price: 10.00,
    category: 'Takemi Salchis',
    image: 'https://i.pinimg.com/736x/ce/d0/fd/ced0fd7c120bc839f47b89988cef0299.jpg',
    rating: 4.7
  },
  {
    id: 16,
    name: 'Salchipollo Mixta',
    description: 'Papas fritas con pollo frito,hot dog, chorizo, lechuga fresca y nuestra salsas especiales',
    price: 12.00,
    category: 'Takemi Salchis',
    image: 'https://i.pinimg.com/1200x/60/f0/46/60f046a47f3dd1f052072be18ed70258.jpg',
    rating: 4.8
  },

  // TAKEMI BROASTER
  {
    id: 17,
    name: 'Broaster Clásico',
    description: 'Pollo broaster crujiente con papas fritas y ensalada',
    price: 12.00,
    category: 'Takemi Broaster',
    image: 'https://i.pinimg.com/736x/37/5a/2d/375a2d7ea9bce278383efa8c1400a351.jpg',
    rating: 4.8
  },
  {
    id: 18,
    name: 'Broaster Mixto',
    description: 'Pollo broaster con chorizo,hot dog, papas fritas y ensalada',
    price: 15.00,
    category: 'Takemi Broaster',
    image: 'https://i.pinimg.com/1200x/cd/be/a2/cdbea2748e1fa9d2e52674c249c4b0dc.jpg',
    rating: 4.9
  },

  // MONSTERS
  {
    id: 19,
    name: 'Monsters Broaster',
    description: 'Pollo broaster con papas fritas,arroz chaufa y ensalada',
    price: 15.00,
    category: 'Monsters',
    image: 'https://i.pinimg.com/736x/55/fa/9a/55fa9a99ce62d01a15e766405a303075.jpg',
    rating: 4.9
  },
  {
    id: 20,
    name: 'Monsters Pollo',
    description: 'Pollo frito con papas fritas,arroz chaufa y ensalada ',
    price: 13.00,
    category: 'Monsters',
    image: 'https://i.pinimg.com/736x/fb/fa/8c/fbfa8c7fac94e6cb0a3cabfd483c534f.jpg',
    rating: 4.8
  },

  // ALITAS
  {
    id: 21,
    name: 'Alitas BBQ',
    description: 'Alitas de pollo en salsa barbacoa con papas fritas',
    price: 15.00,
    category: 'Alitas',
    image: 'https://i.pinimg.com/1200x/75/6c/01/756c0134b25bad6d4761c8229ef3e72a.jpg',
    rating: 4.7
  },
  {
    id: 22,
    name: 'Alitas Maracuyá',
    description: 'Alitas de pollo en salsa de maracuyá con papas fritas',
    price: 15.00,
    category: 'Alitas',
    image: 'https://i.pinimg.com/736x/a9/b4/fb/a9b4fb03abfb1bba3013613a0e136676.jpg',
    rating: 4.8
  },
  {
    id: 23,
    name: 'Alitas Acevichadas',
    description: 'Alitas de pollo en salsa acevichada con papas fritas',
    price: 15.00,
    category: 'Alitas',
    image: 'https://i.pinimg.com/736x/47/07/ea/4707ea37bc43f68c07f17b09a1f3f03e.jpg',
    rating: 4.9
  },
  {
    id: 24,
    name: 'Alitas Búfalo',
    description: 'Alitas de pollo en salsa búfalo picante con papas fritas',
    price: 15.00,
    category: 'Alitas',
    image: 'https://i.pinimg.com/1200x/83/89/a3/8389a3f9a6f0565d86684b0dc0aaef43.jpg',
    rating: 4.7
  },

  //COMBOS DE ALITAS (NUEVA CATEGORIA)
  {
    id: 50,
    name: 'Dúo de Alitas',
    description: '2 sabores de alitas a elegir + papas fritas + 2 salsas',
    price: 26.00,
    category: 'Combos de Alitas',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&h=400&fit=crop',
    rating: 4.8,
    hasFlavorSelection: true,
    maxFlavors: 2
  },
  {
    id: 51,
    name: 'Tentador 4 Sabores',
    description: '4 sabores diferentes de alitas + papas fritas + 4 salsas',
    price: 50.00,
    category: 'Combos de Alitas',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500&h=400&fit=crop',
    rating: 4.9,
    hasFlavorSelection: true,
    maxFlavors: 4
  },

  // AGREGADOS
  {
    id: 25,
    name: 'Arroz Chaufa',
    description: 'Arroz chaufa chino (pequeño 5 soles / grande 10 soles)',
    price: 5.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/736x/8e/c7/f6/8ec7f63977acadb2f5d7f89dfd3d414c.jpg',
    rating: 4.6
  },
  {
    id: 26,
    name: 'Aguadito',
    description: 'Caldo de pollo con cilantro y vegetales',
    price: 5.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/1200x/51/31/8f/51318fdc55b7893bf46ab4a23139e756.jpg',
    rating: 4.5
  },
  {
    id: 27,
    name: 'Arroz Blanco',
    description: 'Arroz blanco acompañante',
    price: 5.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/1200x/b2/79/c7/b279c7aa7bebf176121e93c304362c1e.jpg',
    rating: 4.3
  },
  {
    id: 28,
    name: 'Chorizo',
    description: 'Chorizo parrillero adicional',
    price: 3.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/736x/a3/08/ab/a308abb7a428b1205070e2c812deaebd.jpg',
    rating: 4.4
  },
  {
    id: 29,
    name: 'Queso',
    description: 'Porción de queso adicional',
    price: 1.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/1200x/e3/73/bf/e373bf8dc5bbd279abb9e49cbb344014.jpg',
    rating: 4.2
  },
  {
    id: 30,
    name: 'Tocino',
    description: 'Tocino adicional',
    price: 3.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/736x/b7/05/30/b705300a3eace526a7d8caecb01dadd8.jpg',
    rating: 4.5
  },
  {
    id: 31,
    name: 'Hot Dog',
    description: 'Hot dog adicional',
    price: 1.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/1200x/ab/49/a7/ab49a74e004b37f4bd326d96a9812d07.jpg',
    rating: 4.3
  },
  {
    id: 32,
    name: 'Huevo',
    description: 'Huevo frito adicional',
    price: 1.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/1200x/d1/c1/9a/d1c19af2c76216e3ac25d857467a7292.jpg',
    rating: 4.2
  },
  {
    id: 33,
    name: 'Papa Frita',
    description: 'Porción de papas fritas',
    price: 5.00,
    category: 'Agregados',
    image: 'https://i.pinimg.com/736x/10/92/1a/10921a61768ca6493a8e273c9e5c4c6d.jpg',
    rating: 4.6
  },

  // BEBIDAS
  {
    id: 34,
    name: 'Gaseosa 1 Litro',
    description: 'Inka Kola o Coca Cola 1L',
    price: 6.00,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/736x/92/f8/45/92f8451be52400fa0d6871843492ff77.jpg',
    rating: 4.4
  },
  {
    id: 35,
    name: 'Gaseosa 2 Litros',
    description: 'Inka Kola o Coca Cola 2L',
    price: 8.00,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/736x/df/c4/ad/dfc4ada4a6f1e4d2b182360d979c991c.jpg',
    rating: 4.5
  },
  {
    id: 36,
    name: 'Gaseosa Gordita 625ml',
    description: 'Gaseosa personal 625ml',
    price: 4.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/736x/df/c4/ad/dfc4ada4a6f1e4d2b182360d979c991c.jpg',
    rating: 4.3
  },
  {
    id: 37,
    name: 'Guaraná 625ml',
    description: 'Guaraná Antarctica 625ml',
    price: 2.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/736x/8a/c7/c2/8ac7c2622f36a78124bc5f1170f6f3d8.jpg',
    rating: 4.4
  },
  {
    id: 48,
    name: 'Inca Kola 500ml',
    description: 'Inca Kola 500ml',
    price: 3.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/1200x/4d/60/66/4d6066225e3b89f4c05e751cfa1710fd.jpg',
    rating: 4.4
  },
  {
    id: 49,
    name: 'Coca Cola 500ml',
    description: 'Coca Cola 500ml',
    price: 3.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/1200x/f0/ae/fc/f0aefcf87f43305208461dbe2b9f3218.jpg',
    rating: 4.4
  },
  {
    id: 38,
    name: 'Guaranita 355ml',
    description: 'Guaranita 355ml',
    price: 2.00,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/736x/77/f2/66/77f2664f73ff36de9b83677802a546cc.jpg',
    rating: 4.2
  },
  {
    id: 39,
    name: 'Agua San Luis 625ml',
    description: 'Agua mineral San Luis',
    price: 2.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/1200x/d1/93/cc/d193ccb2c94ebc14fe281b7789ae21bb.jpg',
    rating: 4.1
  },
  {
    id: 40,
    name: 'Agua Fiel 500ml',
    description: 'Agua mineral Fiel',
    price: 1.50,
    category: 'Bebidas',
    image: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=500&h=400&fit=crop',
    rating: 4.1
  },
  {
    id: 41,
    name: 'Concordia 355ml',
    description: 'Concordia sabor piña o fresa',
    price: 1.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/1200x/db/0c/00/db0c00268e5f30e496c701d5d2be9ba8.jpg',
    rating: 4.3
  },
  {
    id: 42,
    name: 'Sprite 500ml',
    description: 'Sprite refrescante 500ml',
    price: 3.00,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/736x/3e/45/29/3e45295298d90939838e7f2cea1697c6.jpg',
    rating: 4.2
  },
  {
    id: 43,
    name: 'Pepsi 500ml',
    description: 'Pepsi 500ml',
    price: 2.50,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/1200x/55/6e/3b/556e3b09456dc4b87e41ef17a503a7b9.jpg',
    rating: 4.2
  },
  {
    id: 44,
    name: 'Jarra de Chicha',
    description: 'Chicha morada (1L o 1/2 jarra)',
    price: 8.00,
    category: 'Bebidas',
    image: 'https://i.pinimg.com/1200x/8d/13/b9/8d13b9f26c180b616be5e1b6c28bf166.jpg',
    rating: 4.6
  },

  // PROMOCIONES (ahora son productos reales)
  {
    id: 45,
    name: 'Combo Familiar Takemi',
    description: '2 Hamburguesas Royal + Porcion de Papas + 1 Gaseosas Pepsi 1L',
    price: 25.00,
    category: 'Promociones',
    image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=500&h=400&fit=crop',
    rating: 4.9,
    isPromotion: true,
    originalPrice: 30.00,
  },
  {
    id: 46,
    name: 'Miercoles de Alitas ',
    description: 'Lleva tu gaseosa por la compra de alitas, cualquier sabor',
    price: 15.00,
    category: 'Promociones',
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=500&h=400&fit=crop',
    rating: 4.8,
    isPromotion: true,
    originalPrice: 17.00,
  },
  {
    id: 47,
    name: 'Viernes Feliz (1 Hamburguesas + chicha Morada)',
    description: 'En todas las hamburguesas de 6pm a 8pm',
    price: 7.00,
    category: 'Promociones',
    image: 'https://i.pinimg.com/736x/36/53/10/36531047a27ab915a92db40fc7cea709.jpg',
    rating: 4.7,
    isPromotion: true,
  }
];

// Datos del carrusel actualizados
const carouselSlides = [
  {
    id: 1,
    title: 'Hamburguesa Doble Takemi',
    description: ' Dos Carnes artesanales, queso, jamón y huevo - ¡Una experiencia única!',
    price: 14.00,
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&h=600&fit=crop',
    buttonText: '¡Ordenar Ahora!'
  },
  {
    id: 2,
    title: 'Monsters Broaster',
    description: 'Pollo broaster con arroz chaufa para disfrutar Felizmente !!',
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&h=600&fit=crop',
    buttonText: '¡Ordenar Ahora!'
  },
  {
    id: 3,
    title: 'Alitas Acevichadas',
    description: 'Alitas de pollo en nuestra exclusiva salsa acevichada con papas fritas',
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=800&h=600&fit=crop',
    buttonText: '¡Ordenar Ahora!'
  },
  {
    id: 4,
    title: 'Combo Familiar Takemi',
    description: '2 Hamburguesas Royal + Porcion de Papas + 1 Gaseosas Pepsi 1L. ¡Perfecto para compartir!',
    price: 25.00,
    image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=500&h=400&fit=crop',
    buttonText: '¡Ordenar Ahora!'
  }
];

function App() {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const categories = ['Todos', 'Hamburguesas de Carne', 'Hamburguesas de Pollo', 'Takemi Salchis', 'Takemi Broaster', 'Monsters', 'Alitas','Combos de Alitas', 'Agregados', 'Bebidas', 'Promociones'];

  // Auto-avance del carrusel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Funciones del carrito
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      setCart(cart.map(item =>
        item.id === id ? { ...item, quantity } : item
      ));
    }
  };

  const getCartCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTotal = () => {
    // Sin IGV - solo el subtotal
    return calculateSubtotal();
  };

  const sendWhatsAppOrder = () => {
    const message = `¡Hola! Quiero hacer un pedido:\n\n${cart.map(item => 
      `${item.quantity}x ${item.name} - S/. ${(item.price * item.quantity).toFixed(2)}`
    ).join('\n')}\n\nTotal: S/. ${calculateTotal().toFixed(2)}`;
    
    // Abrir WhatsApp en una nueva pestaña
    window.open(`https://wa.me/51920214837?text=${encodeURIComponent(message)}`, '_blank');

    // Limpiar carrito y cerrar el panel de carrito para permitir un nuevo pedido
    setCart([]);
    setIsCartOpen(false);
  };

  // Filtrar productos
  const filteredProducts = selectedCategory === 'Todos' 
    ? productsData 
    : productsData.filter(p => p.category === selectedCategory);

  // Navegación del carrusel
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + carouselSlides.length) % carouselSlides.length);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              {/* Logo SVG (inline) - reemplazable por /public/logo.png si prefieres imagen */}
              <div className="flex items-center mr-3">
                <svg width="44" height="44" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="rounded-full bg-white/20 p-1">
                  <circle cx="12" cy="12" r="10" fill="#FF4D4F" />
                  <path d="M7 12c1.5-2 4-3 6-3v6" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="16.5" cy="7.5" r="1.5" fill="#fff" />
                </svg>
              </div>
              <h1 className="font-pacifico text-3xl text-red-600">Takemi Fast & Food</h1>
            </div>

            <div className="hidden md:flex space-x-8">
              <a href="#inicio" className="text-gray-700 hover:text-red-600 transition">Inicio</a>
              <a href="#menu" className="text-gray-700 hover:text-red-600 transition">Menú</a>
              <a href="#promociones" className="text-gray-700 hover:text-red-600 transition">Promociones</a>
              <a href="#contacto" className="text-gray-700 hover:text-red-600 transition">Contacto</a>
            </div>

            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-gray-700 hover:text-red-600 transition"
              >
                <ShoppingCart size={24} />
                {getCartCount() > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-bounce">
                    {getCartCount()}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-gray-700"
              >
                <Menu size={24} />
              </button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div className="md:hidden pb-4">
              <a href="#inicio" className="block py-2 text-gray-700 hover:text-red-600">Inicio</a>
              <a href="#menu" className="block py-2 text-gray-700 hover:text-red-600">Menú</a>
              <a href="#promociones" className="block py-2 text-gray-700 hover:text-red-600">Promociones</a>
              <a href="#contacto" className="block py-2 text-gray-700 hover:text-red-600">Contacto</a>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Carousel */}
      <section id="inicio" className="relative h-[500px] md:h-[600px] overflow-hidden bg-gradient-to-r from-red-500 via-orange-500 to-yellow-400">
        {carouselSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col md:flex-row items-center justify-between">
              <div className="text-white space-y-4 md:w-1/2 text-center md:text-left z-10">
                <h2 className="text-4xl md:text-6xl font-bold">{slide.title}</h2>
                <p className="text-lg md:text-xl">{slide.description}</p>
                <p className="text-5xl md:text-6xl font-bold">S/. {slide.price}</p>
                <button
                  onClick={() => {
                    const product = productsData.find(p => p.name === slide.title);
                    if (product) addToCart(product);
                  }}
                  className="bg-white text-red-600 px-8 py-3 rounded-full font-bold text-lg hover:bg-gray-100 transition transform hover:scale-105"
                >
                  {slide.buttonText}
                </button>
              </div>
              <div className="md:w-1/2 flex justify-center mt-8 md:mt-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="rounded-3xl shadow-2xl w-full max-w-md object-cover"
                />
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white transition"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white transition"
        >
          <ChevronRight size={24} />
        </button>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
          {carouselSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`w-3 h-3 rounded-full transition ${
                index === currentSlide ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Menu Section */}
      <section id="menu" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">
            <span className="text-red-600">Menú</span> Takemi
          </h2>
          <p className="text-gray-600 text-lg">
            Descubre nuestros deliciosos platos preparados con los mejores ingredientes.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-2 rounded-full font-medium transition ${
                selectedCategory === category
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition transform hover:scale-105"
            >
              <div className="relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                {product.isPromotion && (
                  <div className="absolute top-2 left-2 bg-green-500 text-white px-3 py-1 rounded-full font-bold text-sm">
                    {product.discount}
                  </div>
                )}
                <div className="absolute top-2 right-2 bg-yellow-400 text-gray-900 px-2 py-1 rounded-full flex items-center space-x-1">
                  <Star size={16} fill="currentColor" />
                  <span className="font-bold">{product.rating}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{product.description}</p>
                {product.isPromotion ? (
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-gray-400 line-through text-sm">S/. {product.originalPrice}</span>
                    <span className="text-green-600 font-bold text-sm">¡Oferta!</span>
                  </div>
                ) : null}
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-red-600">S/. {product.price}</span>
                  <button
                    onClick={() => addToCart(product)}
                    className="bg-gradient-to-r from-red-600 to-orange-600 text-white px-4 py-2 rounded-lg hover:from-red-700 hover:to-orange-700 transition flex items-center space-x-2"
                  >
                    <Plus size={20} />
                    <span>Agregar</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Promotions Section */}
      <section id="promociones" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">
            Promociones <span className="text-red-600">Especiales</span>
          </h2>
          <p className="text-gray-600 text-lg">
            ¡Aprovecha nuestras increíbles Promociones en dias Especiales!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {productsData.filter(product => product.isPromotion).map(promo => (
            <div
              key={promo.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition transform hover:scale-105"
            >
              <div className="relative">
                <img
                  src={promo.image}
                  alt={promo.title}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-4 left-4 bg-green-500 text-white px-4 py-2 rounded-full font-bold text-lg">
                  {promo.discount}
                </div>
              </div>
              <div className="p-6">
                <h3 className="font-bold text-2xl mb-2">{promo.name}</h3>
                <p className="text-gray-600 mb-4">{promo.description}</p>
                <div className="flex items-center space-x-3 mb-4">
                  <span className="text-gray-400 line-through text-lg">S/. {promo.originalPrice}</span>
                  <span className="text-red-600 font-bold text-3xl">S/. {promo.price}</span>
                </div>
                <button 
                  onClick={() => addToCart(promo)}
                  className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white py-3 rounded-lg font-bold hover:from-red-700 hover:to-orange-700 transition"
                >
                  ¡Agregar al Pedido!
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-pacifico text-2xl text-red-500 mb-4">Takemi Fast & Food</h3>
            <p className="text-gray-400 mb-4">
              La mejor comida rápida de La Esperanza. Sabores auténticos, ingredientes frescos y servicio excepcional.
            </p>
            <div className="flex space-x-3">
              <a href="https://www.instagram.com/takemi_fastfood?igsh=b3B1d3NudTBybGc%3D&utm_source=qr" target="_blank" rel="noreferrer" className="bg-gradient-to-br from-purple-600 to-pink-500 p-2 rounded-full hover:opacity-80 transition">
                <Instagram size={20} />
              </a>
              <a href="https://www.facebook.com/share/1BQZeYNf4h/?mibextid=wwXIfr" target="_blank" rel="noreferrer" className="bg-blue-600 p-2 rounded-full hover:opacity-80 transition">
                <Facebook size={20} />
              </a>
              <a href="https://www.tiktok.com/@takemifastfood?_r=1&_t=ZS-91VjOdiO35b" target="_blank" rel="noreferrer" className="bg-black p-2 rounded-full hover:opacity-80 transition flex items-center justify-center">
                <span className="text-white font-bold text-sm">TikTok</span>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">Contacto</h4>
            <div className="space-y-3 text-gray-400">
              <div className="flex items-center space-x-2">
                <MapPin size={20} />
                <span>Av. Jose Marti 2439, La Esperanza</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone size={20} />
                <span>+51 920 214 837</span>
              </div>
            </div>
            <button
              onClick={sendWhatsAppOrder}
              className="mt-4 bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition flex items-center space-x-2"
            >
              <Send size={20} />
              <span>WhatsApp</span>
            </button>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">Horarios</h4>
            <div className="space-y-2 text-gray-400">
              <div className="flex items-center space-x-2">
                <Clock size={20} />
                <span>Miércoles - Viernes</span>
              </div>
              <p className="ml-7">6:30 PM - 11:30 PM</p>
              <div className="flex items-center space-x-2">
                <Clock size={20} />
                <span>Sábados - Domingos</span>
              </div>
              <p className="ml-7">6:30 PM - 12:00 AM</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">Enlaces Rápidos</h4>
            <div className="space-y-2 text-gray-400">
              <a href="#inicio" className="block hover:text-red-500 transition">Inicio</a>
              <a href="#menu" className="block hover:text-red-500 transition">Menú</a>
              <a href="#promociones" className="block hover:text-red-500 transition">Promociones</a>
              <a href="#contacto" className="block hover:text-red-500 transition">Contacto</a>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© 2025 Takemi Fast & Food. Todos los derechos reservados.</p>
        </div>
      </footer>

      {/* Cart Sidebar */}
      {isCartOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-50"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="fixed right-0 top-0 h-full w-full md:w-96 bg-white z-50 shadow-2xl overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Tu Pedido</h2>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                >
                  <X size={24} />
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">Tu carrito está vacío</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6">
                    {cart.map(item => (
                      <div key={item.id} className="flex space-x-4 bg-gray-50 p-4 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3 className="font-bold">{item.name}</h3>
                          <p className="text-red-600 font-bold">S/. {item.price}</p>
                          {item.isPromotion && (
                            <p className="text-green-600 text-sm font-bold">¡Oferta especial!</p>
                          )}
                          <div className="flex items-center space-x-2 mt-2">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="bg-gray-200 p-1 rounded hover:bg-gray-300"
                            >
                              <Minus size={16} />
                            </button>
                            <span className="font-bold">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="bg-gray-200 p-1 rounded hover:bg-gray-300"
                            >
                              <Plus size={16} />
                            </button>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="ml-auto text-red-600 hover:text-red-800"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between text-xl font-bold">
                      <span>Total:</span>
                      <span className="text-red-600">S/. {calculateTotal().toFixed(2)}</span>
                    </div>
                    <p className="text-gray-500 text-sm">* Precios incluyen todos los impuestos</p>
                  </div>

                  <button
                    onClick={sendWhatsAppOrder}
                    className="w-full mt-6 bg-green-500 text-white py-4 rounded-lg font-bold hover:bg-green-600 transition flex items-center justify-center space-x-2"
                  >
                    <Send size={20} />
                    <span>Ordenar por WhatsApp</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default App;