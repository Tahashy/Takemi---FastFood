import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShoppingCart, Menu, X, Plus, Minus, Trash2, ChevronLeft, ChevronRight, 
  Star, MapPin, Phone, Clock, Instagram, Facebook, Send, CheckCircle2, 
  SlidersHorizontal, Sparkles, RefreshCw, Search, UtensilsCrossed 
} from 'lucide-react';
import CheckoutModal from './components/CheckoutModal';
import ModalPersonalizarProducto from './components/ModalPersonalizarProducto';
import BotTake from './components/BotTake';
import { obtenerMenuCompleto, obtenerImagenFallback } from './services/pedidosService';
import { supabase, RESTAURANTE_ID } from './lib/supabaseClient';
import { verificarHorarioAtencion } from './services/horarioService';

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

  // MONSTERS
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

  // COMBOS DE ALITAS
  {
    id: '0013596b-ccd6-408b-b820-4679c8d5fe81',
    name: 'Takemi Duo',
    description: '2 sabores de alitas a elegir + papas fritas + 2 salsas',
    price: 29.00,
    category: 'Alitas',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.8152654697727938.jpg',
    rating: 4.9,
    hasFlavorSelection: true,
    maxFlavors: 2
  },
  {
    id: 'aded3c65-3d7b-46be-867f-2dcceb6d5745',
    name: 'Takemi Legend',
    description: '4 sabores diferentes de alitas + papas fritas + 4 salsas',
    price: 58.00,
    category: 'Alitas',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.7488450512648641.jpg',
    rating: 5.0,
    hasFlavorSelection: true,
    maxFlavors: 4
  },
  {
    id: '072bd383-171f-49e2-8373-35d1514fbf50',
    name: 'TAKEMI POWER',
    description: '15 alitas + 1 porcion de Takemeshi + Jarra de chicha Morada',
    price: 50.00,
    category: 'Alitas',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.018779012893337388.jpeg',
    rating: 5.0,
    isPromotion: true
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
  },

  // TRAGOS Y COCTELES DE AUTOR
  {
    id: 60,
    name: 'Piña Colada',
    description: 'Cremosa y refrescante con piña dulce natural, crema de coco y ron blanco.',
    price: 12.00,
    category: 'Tragos',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.5107807478931247.jpg',
    rating: 4.9
  },
  {
    id: 61,
    name: 'Chilcano de Maracuya',
    description: 'Pisco quebranta seleccionado, zumo de maracuyá fresco, ginger ale y hielo picado.',
    price: 12.00,
    category: 'Tragos',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.43796041622583404.jpg',
    rating: 4.9
  },
  {
    id: 62,
    name: 'Daikiri',
    description: 'Coctel clásico caribeño con toques frutales y cítricos bien helado.',
    price: 12.00,
    category: 'Tragos',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.04871615368277249.jpg',
    rating: 4.8
  },

  // SMOOTHIES FUSIÓN
  {
    id: 63,
    name: 'Sakura Berry',
    description: 'Smoothie fusión oriental con frutos rojos, fresas y toque dulce suave.',
    price: 12.00,
    category: 'Smothies',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.9777343975345183.jpg',
    rating: 4.9
  },
  {
    id: 64,
    name: 'Tropical',
    description: 'Smoothie de frutas tropicales frescas con hielo frappé bien refrescante.',
    price: 12.00,
    category: 'Smothies',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.5272022257022048.jpg',
    rating: 4.8
  },
  {
    id: 65,
    name: 'Maracuya',
    description: 'Smoothie frappé de maracuyá agridulce concentrado y refrescante.',
    price: 12.00,
    category: 'Smothies',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.43796041622583404.jpg',
    rating: 4.8
  },
  {
    id: 66,
    name: 'Ichigo',
    description: 'Smoothie de fresa fresca batida estilo frappé con toque japonés.',
    price: 12.00,
    category: 'Smothies',
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.5107807478931247.jpg',
    rating: 4.8
  }
];

// Datos del carrusel actualizados con los combos y platos estrella de Takemi (sincronizados con Supabase)
const carouselSlides = [
  {
    id: 1,
    keyMatch: 'duo',
    title: 'TAKEMI DUO',
    description: '2 sabores de alitas a elegir + papas fritas + 2 salsas artesanales.',
    price: 29.00,
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.8152654697727938.jpg',
    buttonText: '¡Ordenar Ahora!'
  },
  {
    id: 2,
    keyMatch: 'power',
    title: 'TAKEMI POWER',
    description: '15 alitas + 1 porción de Takemeshi + Jarra de chicha Morada helada.',
    price: 50.00,
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.018779012893337388.jpeg',
    buttonText: '¡Ordenar Combo!'
  },
  {
    id: 3,
    keyMatch: 'legend',
    title: 'TAKEMI LEGEND',
    description: '4 sabores diferentes de alitas + papas fritas + 4 salsas artesanales.',
    price: 58.00,
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.7488450512648641.jpg',
    buttonText: '¡Ordenar Legend!'
  },
  {
    id: 4,
    keyMatch: 'clasica',
    title: 'TAKEMI CLÁSICA',
    description: 'Jugosa carne artesanal de res, papas fritas y salsas especiales de la casa.',
    price: 8.00,
    image: 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.14442881282814157.jpg',
    buttonText: '¡Pedir Hamburguesa!'
  }
];

// Helper para obtener el precio mínimo real (útil para platos con precio base 0 como Papa Frita y Takemeshi)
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

function App() {
  const [products, setProducts] = useState(productsData);
  const [categories, setCategories] = useState(['Todos', 'Hamburguesas de Carne', 'Hamburguesas de Pollo', 'Alitas', 'Tragos', 'Smothies', 'Bebidas', 'Promociones']);
  const [isLoadingMenu, setIsLoadingMenu] = useState(true);
  const [productoAPersonalizar, setProductoAPersonalizar] = useState(null);

  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Estado del Horario Oficial (6:30 PM a 12:00 AM)
  const [horarioStatus, setHorarioStatus] = useState(verificarHorarioAtencion());

  useEffect(() => {
    // Actualizar estado de horario cada 30 segundos de forma reactiva
    const timer = setInterval(() => {
      setHorarioStatus(verificarHorarioAtencion());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Cargar productos directamente desde Supabase
  const cargarMenu = async (silent = false) => {
    try {
      if (!silent) setIsLoadingMenu(true);
      const data = await obtenerMenuCompleto(RESTAURANTE_ID);
      if (data.productos && data.productos.length > 0) {
        setProducts(data.productos);
        setCategories(data.categorias);
      }
    } catch (error) {
      console.warn('Usando catálogo local de reserva:', error);
    } finally {
      if (!silent) setIsLoadingMenu(false);
    }
  };

  useEffect(() => {
    cargarMenu();

    // Sincronización en Tiempo Real: Si cambias un producto o precio en tu POS, la web se actualiza al instante
    const channel = supabase
      .channel('public:menu_realtime_landing')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'productos', filter: `restaurante_id=eq.${RESTAURANTE_ID}` }, () => {
        cargarMenu(true);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categorias', filter: `restaurante_id=eq.${RESTAURANTE_ID}` }, () => {
        cargarMenu(true);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Auto-avance del carrusel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Funciones del carrito con soporte para sabores y agregados
  const addToCart = (product, customizations = null) => {
    // Si el producto tiene opciones/sabores/agregados y no viene ya personalizado, abrir el modal
    if (!customizations && product.agregados && product.agregados.length > 0) {
      setProductoAPersonalizar(product);
      return;
    }

    const unitPrice = customizations?.unitPrice !== undefined ? customizations.unitPrice : product.price;
    const quantityToAdd = customizations?.quantity || 1;
    const itemAgregados = customizations?.agregados || [];
    const itemNotes = customizations?.notes || '';

    // Llave única según las opciones seleccionadas
    const optionsKey = itemAgregados.map(a => `${a.nombre}:${a.cantidad || 1}`).sort().join('|');
    const cartItemId = `${product.id}_${optionsKey}_${itemNotes}`;

    const existingIndex = cart.findIndex(item => item.cartItemId === cartItemId);

    if (existingIndex > -1) {
      setCart(cart.map((item, idx) =>
        idx === existingIndex ? { ...item, quantity: item.quantity + quantityToAdd, unitPrice: unitPrice, price: unitPrice } : item
      ));
    } else {
      setCart([...cart, {
        ...product,
        cartItemId,
        quantity: quantityToAdd,
        unitPrice: unitPrice,
        price: unitPrice,
        agregados: itemAgregados,
        notes: itemNotes
      }]);
    }
  };

  const removeFromCart = (cartItemId) => {
    setCart(cart.filter(item => (item.cartItemId || item.id) !== cartItemId));
  };

  const updateQuantity = (cartItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
    } else {
      setCart(cart.map(item =>
        (item.cartItemId || item.id) === cartItemId ? { ...item, quantity } : item
      ));
    }
  };

  const getCartCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + ((item.unitPrice || item.price) * item.quantity), 0);
  };

  const calculateTotal = () => {
    return calculateSubtotal();
  };

  const sendWhatsAppOrder = () => {
    const message = `¡Hola Takemi! Quiero hacer un pedido:\n\n${cart.map(item => {
      let desc = `${item.quantity}x ${item.name} - S/. ${((item.unitPrice || item.price) * item.quantity).toFixed(2)}`;
      if (item.agregados && item.agregados.length > 0) {
        desc += `\n   Opciones: ${item.agregados.map(a => `${a.grupo_nombre ? `${a.grupo_nombre}: ` : '+ '}${a.nombre}${a.precio > 0 ? ` (+S/. ${a.precio})` : ''}`).join(', ')}`;
      }
      if (item.notes) {
        desc += `\n   Nota: "${item.notes}"`;
      }
      return desc;
    }).join('\n\n')}\n\nTotal: S/. ${calculateTotal().toFixed(2)}`;
    
    // Abrir WhatsApp en una nueva pestaña
    window.open(`https://wa.me/51920214837?text=${encodeURIComponent(message)}`, '_blank');

    setCart([]);
    setIsCartOpen(false);
  };

  // Platos regulares disponibles (excluyendo promociones, combos y agotados)
  const menuProducts = useMemo(() => {
    return products.filter(p => 
      p.disponible !== false && 
      !p.isPromotion && 
      !p.category?.toUpperCase().includes('PROMOCION')
    );
  }, [products]);

  // Contador de productos por categoría para los botones de filtro
  const categoryCounts = useMemo(() => {
    const counts = { Todos: menuProducts.length };
    menuProducts.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [menuProducts]);

  // Slides del carrusel sincronizados en tiempo real con los productos cargados de Supabase
  const activeSlides = useMemo(() => {
    return carouselSlides.map(slide => {
      const dbProduct = products.find(p => 
        (slide.keyMatch && p.name.toLowerCase().includes(slide.keyMatch.toLowerCase())) ||
        p.name.toLowerCase() === slide.title.toLowerCase()
      );
      if (dbProduct) {
        return {
          ...slide,
          id: dbProduct.id,
          title: dbProduct.name.toUpperCase(),
          description: dbProduct.description || slide.description,
          price: dbProduct.price,
          image: dbProduct.image || slide.image,
          productRef: dbProduct
        };
      }
      return slide;
    });
  }, [products]);

  // Promociones y Combos disponibles para la sección "Promociones Especiales" (excluyendo agotados y Monsters)
  const promoProducts = useMemo(() => {
    return products.filter(p => 
      p.disponible !== false && 
      (p.isPromotion || 
       p.category?.toUpperCase().includes('PROMOCION') ||
       p.name.toLowerCase().includes('duo') ||
       p.name.toLowerCase().includes('power') ||
       p.name.toLowerCase().includes('legend') ||
       p.name.toLowerCase().includes('combo takemi')) &&
      !p.name.toLowerCase().includes('monster')
    );
  }, [products]);

  // Filtrar productos regulares por categoría seleccionada Y término de búsqueda
  const filteredProducts = useMemo(() => {
    return menuProducts.filter(p => {
      const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch = !term || 
        p.name.toLowerCase().includes(term) ||
        (p.description && p.description.toLowerCase().includes(term)) ||
        (p.category && p.category.toLowerCase().includes(term));
      return matchesCategory && matchesSearch;
    });
  }, [menuProducts, selectedCategory, searchTerm]);

  // Navegación del carrusel
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % activeSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Banner Informativo Ninja */}
      <div className="bg-zinc-950 text-zinc-300 text-[11px] py-1.5 px-4 border-b border-zinc-800/80 hidden sm:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-amber-400 font-medium">
              <MapPin size={13} className="text-red-500" />
              <span>Calle Sapiola 1776, La Esperanza</span>
            </span>
            <span className="text-zinc-600">•</span>
            <span className="flex items-center gap-1 text-zinc-400">
              <Clock size={12} className="text-amber-500" />
              <span>Miér - Dom: 6:30 PM - 12:00 AM</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            {horarioStatus.estaAbierto ? (
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                🟢 Cocina Abierta • Pedidos al POS
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                <Clock size={11} className="text-amber-400 shrink-0" />
                🔴 Cocina Cerrada • Pedidos de 6:30 PM a 12:00 AM
              </span>
            )}
            <a 
              href="https://wa.me/51920214837" 
              target="_blank" 
              rel="noreferrer"
              className="hover:text-amber-400 transition flex items-center gap-1 font-semibold text-zinc-300"
            >
              <Phone size={11} className="text-emerald-400" />
              <span>+51 920 214 837</span>
            </a>
          </div>
        </div>
      </div>

      {/* Navbar con Estilo Ninja de Nivel Profesional */}
      <nav className="bg-zinc-950/95 backdrop-blur-md sticky top-0 z-50 border-b border-zinc-800/80 shadow-2xl">
        {/* Línea decorativa de fuego / katana */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-red-600 to-amber-500"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo Oficial Takemi */}
            <a href="#inicio" className="flex items-center gap-2 sm:gap-3.5 group">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-amber-500 rounded-2xl blur-sm opacity-60 group-hover:opacity-100 transition duration-300"></div>
                <img 
                  src="/logo.png" 
                  alt="Takemi Logo" 
                  className="relative w-10 h-10 sm:w-12 sm:h-12 object-contain rounded-2xl bg-amber-400 p-0.5 shadow-lg border-2 border-amber-300 group-hover:scale-105 transition-transform" 
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-1 sm:gap-1.5">
                  <span className="font-ninja text-xl sm:text-2xl tracking-wider text-white group-hover:text-amber-400 transition leading-none drop-shadow">
                    TAKEMI
                  </span>
                  <span className="font-kanji text-[10px] sm:text-xs text-red-500 font-bold">
                    タケミ
                  </span>
                </div>
                <span className="text-[9px] sm:text-[10px] font-black tracking-[0.2em] sm:tracking-[0.25em] text-red-500 uppercase mt-0.5">
                  • FUSION FOOD •
                </span>
              </div>
            </a>

            {/* Links de Navegación con Tipografía Ninja */}
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2 bg-zinc-900/80 p-1.5 rounded-2xl border border-zinc-800/80 shadow-inner">
              <a 
                href="#inicio" 
                className="font-ninja tracking-wider text-xs lg:text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/80 px-4 py-2 rounded-xl transition duration-200"
              >
                Inicio
              </a>
              <a 
                href="#menu" 
                className="font-ninja tracking-wider text-xs lg:text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/80 px-4 py-2 rounded-xl transition duration-200"
              >
                Menú
              </a>
              <a 
                href="#promociones" 
                className="font-ninja tracking-wider text-xs lg:text-sm text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 px-4 py-2 rounded-xl transition duration-200 flex items-center gap-1.5"
              >
                <span>🔥</span>
                <span>Promociones</span>
              </a>
              <a 
                href="#contacto" 
                className="font-ninja tracking-wider text-xs lg:text-sm text-zinc-300 hover:text-white hover:bg-zinc-800/80 px-4 py-2 rounded-xl transition duration-200"
              >
                Contacto
              </a>
            </div>

            {/* Botones de Acción Derecha */}
            <div className="flex items-center space-x-3">
              {/* Botón Carrito Ninja con Relieve y Glow */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative bg-gradient-to-r from-red-600 via-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-ninja tracking-wider py-2.5 px-4 sm:px-5 rounded-2xl shadow-lg shadow-red-600/30 hover:shadow-red-600/50 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 border border-amber-300/30 text-xs sm:text-sm"
              >
                <ShoppingCart size={18} />
                <span>Carrito</span>
                {getCartCount() > 0 && (
                  <span className="bg-white text-red-600 font-sans font-black text-xs rounded-full w-5 h-5 flex items-center justify-center shadow-md animate-bounce">
                    {getCartCount()}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2.5 rounded-xl bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800"
              >
                {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Menú Mobile */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-zinc-800/80 space-y-1.5 font-ninja">
              <a href="#inicio" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl text-zinc-200 hover:bg-zinc-900 hover:text-amber-400 text-sm tracking-wider">Inicio</a>
              <a href="#menu" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl text-zinc-200 hover:bg-zinc-900 hover:text-amber-400 text-sm tracking-wider">Menú</a>
              <a href="#promociones" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl text-amber-400 hover:bg-zinc-900 text-sm tracking-wider">🔥 Promociones</a>
              <a href="#contacto" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-2.5 rounded-xl text-zinc-200 hover:bg-zinc-900 hover:text-amber-400 text-sm tracking-wider">Contacto</a>
              <div className="pt-2 px-4 text-xs font-sans space-y-1">
                <div className="text-zinc-400">📍 Calle Sapiola 1776, La Esperanza</div>
                <div className={horarioStatus.estaAbierto ? "text-emerald-400 font-bold" : "text-amber-400 font-bold"}>
                  {horarioStatus.estaAbierto ? "🟢 Cocina Abierta (Hasta 12:00 AM)" : "🔴 Cerrado (Pedidos de 6:30 PM a 12:00 AM)"}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Carousel */}
      <section id="inicio" className="relative min-h-[520px] sm:min-h-[580px] md:h-[600px] overflow-hidden bg-gradient-to-r from-red-500 via-orange-500 to-yellow-400 flex items-center">
        {activeSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 flex items-center ${
              index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-8 md:py-0 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
              <div className="text-white space-y-2 sm:space-y-4 md:w-1/2 text-center md:text-left z-10">
                <h2 className="font-ninja text-3xl sm:text-4xl md:text-6xl text-white tracking-wide drop-shadow-lg leading-tight">{slide.title}</h2>
                <p className="text-sm sm:text-base md:text-xl text-amber-50 max-w-md mx-auto md:mx-0 line-clamp-2 sm:line-clamp-none">{slide.description}</p>
                <p className="font-ninja text-3xl sm:text-5xl md:text-6xl text-amber-300 drop-shadow">S/. {slide.price.toFixed(2)}</p>
                <button
                  onClick={() => {
                    const product = slide.productRef || products.find(p => p.name.toLowerCase() === slide.title.toLowerCase()) || {
                      id: `carousel_${slide.id}`,
                      name: slide.title,
                      description: slide.description,
                      price: slide.price,
                      image: slide.image,
                      category: 'Promociones'
                    };
                    addToCart(product);
                  }}
                  className="bg-gradient-to-r from-red-600 via-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white px-6 sm:px-8 py-2.5 sm:py-3.5 rounded-2xl font-ninja text-sm sm:text-lg transition transform hover:scale-105 active:scale-95 shadow-xl shadow-red-600/40 tracking-wider flex items-center justify-center gap-2 border border-amber-300/30 mx-auto md:mx-0"
                >
                  <span>{slide.buttonText}</span>
                  <span>🔥</span>
                </button>
              </div>
              <div className="md:w-1/2 flex justify-center mt-2 md:mt-0">
                <img
                  src={slide.image}
                  alt={slide.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = obtenerImagenFallback(slide.title, 'Alitas');
                  }}
                  className="rounded-3xl shadow-2xl w-full max-w-[220px] sm:max-w-xs md:max-w-md max-h-44 sm:max-h-64 md:max-h-[380px] object-cover"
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
          {activeSlides.map((_, index) => (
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
      <section id="menu" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        
        {/* Cabecera del Menú */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-50 to-amber-50 text-red-600 border border-red-100 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider mb-4 shadow-sm">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Menú Digital • Sincronizado en vivo con el POS
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-gray-900 tracking-tight mb-4">
            Explora Nuestra <span className="font-ninja bg-gradient-to-r from-red-600 to-amber-600 bg-clip-text text-transparent tracking-wide">Carta Takemi</span>
          </h2>
          <p className="text-gray-600 text-base sm:text-lg">
            Platos preparados al momento con recetas exclusivas de la cocina fusión y nuestras salsas artesanales.
          </p>
        </div>

        {/* Barra de Búsqueda Profesional */}
        <div className="max-w-xl mx-auto mb-10">
          <div className="relative shadow-sm rounded-2xl">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por plato (ej. Royal, Alitas BBQ, Salchipapa, Chicha)..."
              className="w-full pl-12 pr-10 py-3.5 bg-white border border-gray-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition shadow-inner placeholder-gray-400"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex justify-between items-center px-2 mt-2 text-xs text-gray-500 font-medium">
            <span>
              {filteredProducts.length} {filteredProducts.length === 1 ? 'plato disponible' : 'platos disponibles'}
            </span>
            {searchTerm && (
              <span className="text-red-600 font-semibold">
                Filtrando: "{searchTerm}"
              </span>
            )}
          </div>
        </div>

        {/* Categorías dinámicas tipo Píldoras con scroll táctil en móvil y wrap en desktop */}
        <div className="flex sm:flex-wrap items-center overflow-x-auto no-scrollbar sm:justify-center gap-2 sm:gap-3 mb-10 sm:mb-12 pb-2 sm:pb-0 px-1 sm:px-0">
          {categories.map(category => {
            const count = categoryCounts[category] || 0;
            const isSelected = selectedCategory === category;

            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`font-ninja px-4 sm:px-5 py-2.5 rounded-2xl transition text-xs sm:text-sm flex items-center gap-2 tracking-wide shrink-0 ${
                  isSelected
                    ? 'bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-lg shadow-red-500/30 scale-105 border border-amber-300/40'
                    : 'bg-white text-gray-700 hover:bg-gray-100 hover:text-red-600 border border-gray-200 shadow-sm'
                }`}
              >
                <span>{category}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-sans font-black ${
                  isSelected ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid de productos dinámicos */}
        {isLoadingMenu ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <RefreshCw size={40} className="mx-auto text-red-600 animate-spin mb-4" />
            <p className="text-gray-700 font-bold text-lg">Cargando platos frescos desde el POS...</p>
            <p className="text-gray-400 text-sm mt-1">Sincronizando menú, sabores y disponibilidad</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-200/80 p-8 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3">
              <Search size={28} />
            </div>
            <h4 className="font-bold text-gray-800 text-lg mb-1">No se encontraron platos</h4>
            <p className="text-gray-500 text-xs mb-4">
              {searchTerm 
                ? `No hay resultados para "${searchTerm}". Intenta con otra palabra.`
                : 'No hay platos disponibles en esta categoría en este momento.'}
            </p>
            {(searchTerm || selectedCategory !== 'Todos') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('Todos');
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold px-4 py-2 rounded-xl transition"
              >
                Ver toda la carta
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => {
              const tieneAgregados = product.agregados && product.agregados.length > 0;
              const estaDisponible = product.disponible !== false;

              return (
                <div
                  key={product.id}
                  className={`group bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col hover:-translate-y-1.5 ${
                    !estaDisponible ? 'opacity-65' : ''
                  }`}
                >
                  {/* Imagen y Badges */}
                  <div className="relative h-52 overflow-hidden bg-gray-100">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = obtenerImagenFallback(product.name, product.category);
                      }}
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 pointer-events-none"></div>

                    {/* Badge Agotado */}
                    {!estaDisponible && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center">
                        <span className="bg-red-600 text-white text-xs font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider shadow-lg">
                          Agotado
                        </span>
                      </div>
                    )}

                    {/* Rating badge */}
                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-900 px-2.5 py-1 rounded-full flex items-center space-x-1 text-xs font-black shadow-md">
                      <Star size={13} className="text-yellow-500 fill-yellow-500" />
                      <span>{product.rating || 4.8}</span>
                    </div>

                    {/* Categoría badge flotante */}
                    <div className="absolute bottom-3 left-3">
                      <span className="text-[10px] font-black text-white bg-black/50 backdrop-blur-sm px-2.5 py-1 rounded-lg uppercase tracking-wider">
                        {product.category}
                      </span>
                    </div>
                  </div>

                  {/* Info del Producto */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        {tieneAgregados ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-md">
                            <Sparkles size={11} className="text-amber-500" />
                            <span>Elige Sabores / Extras</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-gray-400">
                            Takemi Clásico
                          </span>
                        )}
                      </div>

                      <h3 className="font-ninja text-base sm:text-lg text-gray-900 mb-1.5 leading-snug group-hover:text-red-600 transition tracking-wide">
                        {product.name}
                      </h3>
                      <p className="text-gray-500 text-xs mb-4 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex justify-between items-center mt-auto">
                      <div>
                        <span className="text-[10px] text-gray-400 font-semibold block uppercase">
                          {product.price <= 0 ? 'Desde' : 'Precio'}
                        </span>
                        <span className="font-ninja text-2xl text-red-600 tracking-wide">
                          S/. {obtenerPrecioMinimo(product).toFixed(2)}
                        </span>
                      </div>

                      {!estaDisponible ? (
                        <button
                          disabled
                          className="bg-gray-100 text-gray-400 px-3.5 py-2 rounded-xl text-xs font-ninja tracking-wider cursor-not-allowed"
                        >
                          Agotado
                        </button>
                      ) : tieneAgregados ? (
                        <button
                          onClick={() => addToCart(product)}
                          className="bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700 text-white px-4 py-2.5 rounded-xl transition flex items-center space-x-1.5 text-xs font-ninja tracking-wider shadow-md shadow-red-500/20 active:scale-95"
                        >
                          <SlidersHorizontal size={14} />
                          <span>Elegir</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => addToCart(product)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl transition flex items-center space-x-1.5 text-xs font-ninja tracking-wider shadow-md shadow-red-500/20 active:scale-95"
                        >
                          <Plus size={16} />
                          <span>Agregar</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Promotions Section */}
      <section id="promociones" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-50 to-orange-50 text-red-600 border border-red-100 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider mb-4 shadow-sm">
            <span>🔥</span> Ofertas & Combos Exclusivos
          </div>
          <h2 className="text-3xl sm:text-5xl font-black mb-4">
            Promociones <span className="font-ninja bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent tracking-wide">Especiales</span>
          </h2>
          <p className="text-gray-600 text-base sm:text-lg">
            ¡Aprovecha nuestros increíbles combos y promociones por tiempo limitado!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {promoProducts.map(promo => {
            const tieneAgregados = promo.agregados && promo.agregados.length > 0;
            const estaDisponible = promo.disponible !== false;

            return (
              <div
                key={promo.id}
                className="group bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1.5 flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-gray-100">
                  <img
                    src={promo.image}
                    alt={promo.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = obtenerImagenFallback(promo.name, promo.category);
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70 pointer-events-none"></div>

                  <div className="absolute top-4 left-4 bg-gradient-to-r from-red-600 to-orange-500 text-white px-3.5 py-1.5 rounded-full font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                    <span>🔥</span> Combo Especial
                  </div>

                  {!estaDisponible && (
                    <div className="absolute inset-0 bg-black/65 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="bg-red-600 text-white text-xs font-black px-4 py-2 rounded-full uppercase tracking-wider shadow-lg">
                        Agotado
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black text-orange-600 uppercase tracking-wider bg-orange-50 px-2.5 py-1 rounded-lg">
                        {promo.category || 'Promoción'}
                      </span>
                      {tieneAgregados && (
                        <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md flex items-center gap-1 border border-amber-200/50">
                          <Sparkles size={12} className="text-amber-500" /> Con extras
                        </span>
                      )}
                    </div>
                    <h3 className="font-ninja text-xl sm:text-2xl text-gray-900 mb-2 leading-tight group-hover:text-red-600 transition tracking-wide">
                      {promo.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                      {promo.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                    <div>
                      <span className="text-xs text-gray-400 block font-bold uppercase tracking-wider">Precio Combo</span>
                      <span className="font-ninja text-3xl text-red-600 tracking-wide">
                        S/. {promo.price.toFixed(2)}
                      </span>
                    </div>

                    {!estaDisponible ? (
                      <button
                        disabled
                        className="bg-gray-100 text-gray-400 px-5 py-3 rounded-xl text-sm font-ninja tracking-wider cursor-not-allowed"
                      >
                        Agotado
                      </button>
                    ) : (
                      <button
                        onClick={() => addToCart(promo)}
                        className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-5 py-3 rounded-2xl font-ninja tracking-wider transition flex items-center space-x-2 shadow-lg shadow-red-500/30 hover:shadow-red-500/50 active:scale-95 text-sm"
                      >
                        {tieneAgregados ? (
                          <>
                            <SlidersHorizontal size={18} />
                            <span>Elegir</span>
                          </>
                        ) : (
                          <>
                            <Plus size={18} />
                            <span>¡Pedir Combo!</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer con Branding Oficial Ninja y Nueva Dirección */}
      <footer id="contacto" className="bg-[#09090b] text-white pt-16 pb-12 px-4 sm:px-6 lg:px-8 border-t-2 border-red-600/80 relative">
        {/* Glow de fondo superior */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-amber-500 to-red-600"></div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Columna 1: Marca & Redes */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-amber-500 rounded-2xl blur-sm opacity-50"></div>
                <img 
                  src="/logo.png" 
                  alt="Takemi Logo" 
                  className="relative w-14 h-14 object-contain rounded-2xl bg-amber-400 p-0.5 shadow-lg border-2 border-amber-300" 
                />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <h3 className="font-ninja text-2xl tracking-wider text-white leading-none">TAKEMI</h3>
                  <span className="font-kanji text-xs text-red-500 font-bold">タケミ</span>
                </div>
                <p className="text-[10px] font-black tracking-[0.25em] text-red-500 uppercase mt-1">• FUSION FOOD •</p>
              </div>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              La mejor comida rápida y fusión de La Esperanza. Sabores auténticos, ingredientes frescos y servicio al cliente legendario al estilo ninja.
            </p>
            <div className="flex space-x-3 pt-1">
              <a 
                href="https://www.instagram.com/takemi_fastfood?igsh=b3B1d3NudTBybGc%3D&utm_source=qr" 
                target="_blank" 
                rel="noreferrer" 
                className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl hover:border-pink-500 hover:text-pink-500 transition shadow"
              >
                <Instagram size={18} />
              </a>
              <a 
                href="https://www.facebook.com/share/1BQZeYNf4h/?mibextid=wwXIfr" 
                target="_blank" 
                rel="noreferrer" 
                className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl hover:border-blue-500 hover:text-blue-500 transition shadow"
              >
                <Facebook size={18} />
              </a>
              <a 
                href="https://www.tiktok.com/@takemifastfood?_r=1&_t=ZS-91VjOdiO35b" 
                target="_blank" 
                rel="noreferrer" 
                className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl hover:border-white hover:text-white transition shadow flex items-center justify-center"
              >
                <span className="font-ninja text-xs">TikTok</span>
              </a>
            </div>
          </div>

          {/* Columna 2: Ubicación & Contacto Actualizada */}
          <div>
            <h4 className="font-ninja text-lg mb-4 text-amber-400 tracking-wider flex items-center gap-2">
              <span>📍</span> Ubicación & Pedidos
            </h4>
            <div className="space-y-3.5 text-zinc-300 text-sm">
              <div className="flex items-start space-x-2.5">
                <MapPin size={18} className="text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Calle Sapiola 1776</span>
                  <span className="text-zinc-400 text-xs">La Esperanza, Trujillo</span>
                </div>
              </div>
              <div className="flex items-center space-x-2.5">
                <Phone size={18} className="text-emerald-400 shrink-0" />
                <div>
                  <span className="font-bold text-white block">+51 920 214 837</span>
                  <span className="text-zinc-400 text-xs">Atención & WhatsApp</span>
                </div>
              </div>
            </div>
            <button
              onClick={sendWhatsAppOrder}
              className="mt-5 w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white px-4 py-2.5 rounded-xl transition flex items-center justify-center space-x-2 text-xs font-ninja tracking-wider shadow-lg shadow-emerald-600/25 active:scale-95"
            >
              <Send size={15} />
              <span>Pedir por WhatsApp</span>
            </button>
          </div>

          {/* Columna 3: Horarios */}
          <div>
            <h4 className="font-ninja text-lg mb-4 text-amber-400 tracking-wider flex items-center gap-2">
              <span>⏱️</span> Horarios de Atención
            </h4>
            <div className="space-y-3 text-zinc-300 text-sm">
              <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                <span className="font-bold text-white block text-xs uppercase tracking-wider text-amber-400">Miércoles a Viernes</span>
                <span className="text-zinc-200 text-sm font-semibold">6:30 PM - 11:30 PM</span>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                <span className="font-bold text-white block text-xs uppercase tracking-wider text-amber-400">Sábados y Domingos</span>
                <span className="text-zinc-200 text-sm font-semibold">6:30 PM - 12:00 AM</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 pt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Atención nocturna & Delivery activo</span>
              </div>
            </div>
          </div>

          {/* Columna 4: Modalidades de Servicio */}
          <div>
            <h4 className="font-ninja text-lg mb-4 text-amber-400 tracking-wider flex items-center gap-2">
              <span>🍱</span> Modalidades
            </h4>
            <div className="space-y-2.5 text-zinc-400 text-sm">
              <div className="flex items-center gap-2 text-zinc-300">
                <span>🛵</span> <span>Delivery a domicilio</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <span>🛍️</span> <span>Para llevar / Recojo en local</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <span>🍽️</span> <span>Consumo en Salón y Terraza</span>
              </div>
              <div className="flex items-center gap-2 text-zinc-300">
                <span>💳</span> <span>Yape, Plin y Efectivo</span>
              </div>
            </div>
            <div className="mt-5 p-3 rounded-xl bg-red-950/40 border border-red-800/40 text-xs text-red-200">
              <span className="font-ninja text-amber-400 block mb-0.5">SISTEMA INTEGRADO</span>
              Tus pedidos llegan en segundos a nuestra pantalla de cocina.
            </div>
          </div>
        </div>

        {/* Barra inferior */}
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-zinc-800/80 flex flex-col sm:flex-row justify-between items-center text-zinc-500 text-xs gap-3">
          <p>© 2025 Takemi FastFood • Calle Sapiola 1776, La Esperanza. Todos los derechos reservados.</p>
          <p className="font-ninja text-zinc-400 text-[11px] tracking-wider">
            TAKEMI • FUSION FOOD
          </p>
        </div>
      </footer>

      {/* Cart Sidebar con Branding */}
      {isCartOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="fixed right-0 top-0 h-full w-full sm:w-[420px] md:w-96 bg-white z-50 shadow-2xl flex flex-col justify-between">
            {/* Header Fijo */}
            <div className="p-5 sm:p-6 pb-4 border-b border-gray-100 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <img 
                  src="/logo.png" 
                  alt="Takemi" 
                  className="w-10 h-10 object-contain rounded-xl bg-amber-400 p-0.5 shadow-sm border border-amber-300" 
                />
                <div>
                  <h2 className="font-ninja text-lg tracking-wide text-gray-900 leading-tight">Tu Pedido</h2>
                  <span className="text-[10px] font-extrabold text-red-600 uppercase tracking-wider">• FUSION FOOD •</span>
                </div>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            {/* Contenido Scrolleable */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 py-4">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingCart size={64} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500 font-medium">Tu carrito está vacío</p>
                  <p className="text-gray-400 text-xs mt-1">Agrega deliciosos platos de la carta para empezar.</p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {cart.map(item => {
                    const itemKey = item.cartItemId || item.id;
                    const unitPrice = item.unitPrice || item.price;

                    return (
                      <div key={itemKey} className="flex space-x-3 bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-xl shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-sm text-gray-900 leading-tight truncate">{item.name}</h3>
                          <p className="text-red-600 font-bold text-sm mt-0.5">S/. {unitPrice.toFixed(2)}</p>

                          {/* Sabores y Agregados seleccionados */}
                          {item.agregados && item.agregados.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {item.agregados.map((a, i) => (
                                <span key={i} className="bg-red-50 text-red-700 text-[10px] font-semibold px-1.5 py-0.5 rounded border border-red-100">
                                  {a.grupo_nombre ? `${a.grupo_nombre}: ` : '+ '}{a.nombre}{a.precio > 0 ? ` (+S/. ${a.precio})` : ''}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Notas del item */}
                          {item.notes && (
                            <p className="text-[11px] text-gray-500 italic mt-1 bg-white p-1 rounded border border-gray-100">
                              "{item.notes}"
                            </p>
                          )}

                          <div className="flex items-center space-x-2 mt-2">
                            <button
                              onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                              className="bg-gray-200 p-1 rounded-md hover:bg-gray-300 transition"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="font-bold text-sm px-1">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                              className="bg-gray-200 p-1 rounded-md hover:bg-gray-300 transition"
                            >
                              <Plus size={14} />
                            </button>
                            <button
                              onClick={() => removeFromCart(itemKey)}
                              className="ml-auto text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer Fijo con Total y Checkout */}
            {cart.length > 0 && (
              <div className="p-5 sm:p-6 pt-4 border-t border-gray-100 bg-white shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.04)] space-y-3">
                <div className="flex justify-between items-center text-xl">
                  <span className="font-ninja tracking-wide text-gray-800">Total:</span>
                  <span className="font-ninja text-2xl text-red-600 tracking-wide">S/. {calculateTotal().toFixed(2)}</span>
                </div>
                <p className="text-gray-400 text-[11px]">* Precios netos incluyen todos los impuestos</p>

                {/* Banner de Horario en Carrito */}
                {!horarioStatus.estaAbierto && (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-amber-950 text-xs flex items-start gap-2">
                    <Clock size={16} className="text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block text-amber-900">Cocina fuera de horario</span>
                      <span className="text-[11px] text-amber-800 leading-tight block mt-0.5">{horarioStatus.mensaje}</span>
                    </div>
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    className={`w-full py-3.5 rounded-2xl font-ninja tracking-wider transition flex items-center justify-center space-x-2 text-sm active:scale-95 border ${
                      !horarioStatus.estaAbierto
                        ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-400 shadow-md'
                        : 'bg-gradient-to-r from-red-600 via-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-lg shadow-red-500/30 border-amber-300/30'
                    }`}
                  >
                    {!horarioStatus.estaAbierto ? (
                      <>
                        <Clock size={18} />
                        <span>Ver Horario y Pedido</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={18} />
                        <span>Confirmar Pedido</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={sendWhatsAppOrder}
                    className="w-full bg-emerald-50 text-emerald-700 border border-emerald-300 py-2.5 rounded-2xl font-ninja tracking-wider hover:bg-emerald-100 transition flex items-center justify-center space-x-2 text-xs"
                  >
                    <Send size={15} />
                    <span>O pedir por WhatsApp</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Bot Take - Mesero Virtual Interactivo Ninja de Takemi */}
      <BotTake
        products={products}
        addToCart={addToCart}
        cart={cart}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
        onPersonalizar={(p) => setProductoAPersonalizar(p)}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* Checkout Modal conectado con Supabase / POS */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        clearCart={() => setCart([])}
        total={calculateTotal()}
      />

      {/* Modal de Personalización de Producto (Sabores, Extras, etc.) */}
      <ModalPersonalizarProducto
        producto={productoAPersonalizar}
        isOpen={!!productoAPersonalizar}
        onClose={() => setProductoAPersonalizar(null)}
        onConfirmar={(productoPersonalizado) => {
          addToCart(productoPersonalizado, {
            unitPrice: productoPersonalizado.unitPrice,
            agregados: productoPersonalizado.agregados,
            quantity: productoPersonalizado.quantity,
            notes: productoPersonalizado.notes
          });
          setIsCartOpen(true);
        }}
      />
    </div>
  );
}

export default App;