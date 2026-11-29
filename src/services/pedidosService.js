import { supabase, RESTAURANTE_ID, DEFAULT_USER_ID } from '../lib/supabaseClient';

/**
 * Fallback images auténticas de Takemi almacenadas en Supabase Storage.
 * Asegura que ningún plato use fotos genéricas de stock o fotos equivocadas como sushi.
 */
export const obtenerImagenFallback = (nombre = '', categoria = '') => {
  const n = (nombre || '').toLowerCase();
  const c = (categoria || '').toLowerCase();

  // Combos estrella de Takemi
  if (n.includes('duo')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.8152654697727938.jpg';
  }
  if (n.includes('power')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.018779012893337388.jpeg';
  }
  if (n.includes('legend')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.7488450512648641.jpg';
  }
  if (n.includes('combo takemi')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.8152654697727938.jpg';
  }
  if (n.includes('fusion')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.34022792756048703.jpg';
  }

  // Broaster y Pollo
  if (n.includes('broaster')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.1032024484577605.jpg';
  }

  // Alitas y tipos de salsa
  if (n.includes('alita') || c.includes('alita')) {
    if (n.includes('acevichada')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.3492037256009134.jpg';
    if (n.includes('bbq')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.16186216441929235.jpeg';
    if (n.includes('bufalo') || n.includes('búfalo')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.9813126796574019.jpg';
    if (n.includes('japonesa')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.9935978688248768.jpg';
    if (n.includes('maracuya') || n.includes('maracuyá')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.7940909418959281.jpg';
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.9958044522249413.jpg';
  }

  // Hamburguesas Takemi
  if (n.includes('hamburguesa') || n.includes('burguer') || n.includes('clasica') || n.includes('clásica') || c.includes('hamburguesa')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.14442881282814157.jpg';
  }

  // Salchipapas
  if (n.includes('salchi') || c.includes('salchi')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.625476682215628.jpg';
  }

  // Guarniciones / Takemeshi / Papas
  if (n.includes('takemeshi') || n.includes('arroz')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.4953463924858438.jpg';
  }
  if (n.includes('papa')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.996845578408791.jpg';
  }

  // Bebidas, Gaseosas y Jarras
  if (n.includes('gaseosa') || n.includes('agua') || n.includes('chicha') || n.includes('jarra') || c.includes('bebida')) {
    if (n.includes('jarra')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.5090751033004627.jpg';
    if (n.includes('inca')) return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.6802183919905435.jpg';
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.6104803514797382.jpg';
  }

  // Tragos, Smoothies y Cocteles de autor
  if (n.includes('daikiri')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.04871615368277249.jpg';
  }
  if (n.includes('chilcano') || (n.includes('maracuya') && c.includes('trago'))) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.43796041622583404.jpg';
  }
  if (n.includes('sakura')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.9777343975345183.jpg';
  }
  if (n.includes('tropical')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.5272022257022048.jpg';
  }
  if (n.includes('trago') || n.includes('piña colada') || n.includes('ichigo') || n.includes('maracuya') || c.includes('trago') || c.includes('smothie')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.5107807478931247.jpg';
  }

  // Platos especiales / Dumpling / Katsu
  if (n.includes('dumpling') || n.includes('katsu') || n.includes('kajatsu') || c.includes('especial')) {
    return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.09684367297746399.jpeg';
  }

  return 'https://tvsbeiedrwsaxsdumoyi.supabase.co/storage/v1/object/public/productos/28956fbb-4bc6-49da-9fe2-d2c7195958c5/0.8152654697727938.jpg';
};

/**
 * Genera un número de pedido en formato ORD-XXXXXXYY compatible con el POS.
 */
export const generarNumeroPedido = () => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
  return `ORD-${timestamp}${random}`;
};

/**
 * Obtiene el siguiente correlativo diario (orden_dia) para Takemi FastFood en zona horaria Lima.
 */
export const obtenerSiguienteCorrelativo = async (restauranteId = RESTAURANTE_ID) => {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', { 
      timeZone: 'America/Lima',
      year: 'numeric', month: '2-digit', day: '2-digit'
    });
    const fechaLima = formatter.format(new Date());
    const inicioUTC = new Date(`${fechaLima}T00:00:00-05:00`).toISOString();

    const { data, error } = await supabase
      .from('pedidos')
      .select('orden_dia')
      .eq('restaurante_id', restauranteId)
      .gte('created_at', inicioUTC)
      .order('orden_dia', { ascending: false })
      .limit(1);

    if (error) throw error;
    const maxOrden = data && data.length > 0 ? (data[0].orden_dia || 0) : 0;
    return maxOrden + 1;
  } catch (error) {
    console.error('Error obteniendo correlativo diario:', error);
    return 1;
  }
};

/**
 * Carga todo el menú (categorías y productos) directamente desde Supabase en tiempo real.
 */
export const obtenerMenuCompleto = async (restauranteId = RESTAURANTE_ID) => {
  try {
    const [resCategorias, resProductos] = await Promise.all([
      supabase
        .from('categorias')
        .select('id, nombre, orden')
        .eq('restaurante_id', restauranteId)
        .order('orden', { ascending: true }),
      supabase
        .from('productos')
        .select('*')
        .eq('restaurante_id', restauranteId)
        .order('nombre', { ascending: true })
    ]);

    if (resCategorias.error) throw resCategorias.error;
    if (resProductos.error) throw resProductos.error;

    const categoriasDB = resCategorias.data || [];
    const productosDB = resProductos.data || [];

    // Mapa rápido de id de categoría a nombre
    const catMap = {};
    categoriasDB.forEach(c => {
      catMap[c.id] = c.nombre;
    });

    // Mapear cada producto con su categoría e imagen enriquecida
    const productosFormateados = productosDB.map(p => {
      let categoriaNombre = p.categoria_id ? catMap[p.categoria_id] : null;

      // Inferencia inteligente para productos sin categoría asignada en base de datos
      if (!categoriaNombre) {
        const n = p.nombre.toLowerCase();
        if (n.includes('salchi')) categoriaNombre = 'Salchipapas';
        else if (n.includes('alita')) categoriaNombre = 'Alitas';
        else if (n.includes('hamburguesa') || n.includes('burguer')) categoriaNombre = 'Hamburguesas de Carne';
        else if (n.includes('bebida') || n.includes('gaseosa') || n.includes('popibobas')) categoriaNombre = 'Bebidas';
        else if (n.includes('maki')) categoriaNombre = 'Especiales';
        else if (n.includes('dumpling')) categoriaNombre = 'Dumpling';
        else categoriaNombre = 'Carta General';
      }

      // Si por alguna razón tiene categoría Broaster, se descarta
      if (categoriaNombre && categoriaNombre.toLowerCase().includes('broaster')) {
        categoriaNombre = 'Carta General';
      }

      const esImagenValida = p.imagen_url && 
        typeof p.imagen_url === 'string' && 
        !p.imagen_url.startsWith('blob:') && 
        p.imagen_url.trim().length > 0;

      const imagenFinal = esImagenValida
        ? p.imagen_url
        : obtenerImagenFallback(p.nombre, categoriaNombre);

      const esPromocion = (categoriaNombre && categoriaNombre.toUpperCase().includes('PROMOCION')) || 
        p.nombre.toLowerCase().includes('combo');

      return {
        id: p.id,
        name: p.nombre,
        description: p.descripcion || 'Preparado fresco con ingredientes seleccionados y nuestras salsas artesanales.',
        price: parseFloat(p.precio || 0),
        category: categoriaNombre,
        categoriaId: p.categoria_id,
        image: imagenFinal,
        rating: 4.8,
        disponible: p.disponible !== false,
        agregados: Array.isArray(p.agregados) ? p.agregados : [],
        limiteAgregados: p.limite_agregados || null,
        stock: p.stock,
        isPromotion: esPromocion
      };
    });

    // Filtrar estrictamente productos disponibles (los agotados no aparecen en la web)
    const productosDisponibles = productosFormateados.filter(p => p.disponible !== false);

    // Obtener qué categorías tienen actualmente platos disponibles (excluyendo promociones y categorías eliminadas como Broaster)
    const categoriasConProductos = new Set(
      productosDisponibles
        .filter(p => !p.isPromotion && !p.category.toUpperCase().includes('PROMOCION') && !p.category.toUpperCase().includes('BROASTER'))
        .map(p => p.category)
    );

    // Lista de categorías para los filtros del menú regular (excluyendo PROMOCIONES y BROASTER)
    const nombresCategorias = ['Todos'];
    categoriasDB.forEach(c => {
      const nom = c.nombre || '';
      if (categoriasConProductos.has(nom) && !nom.toUpperCase().includes('PROMOCION') && !nom.toUpperCase().includes('BROASTER') && !nombresCategorias.includes(nom)) {
        nombresCategorias.push(nom);
      }
    });
    categoriasConProductos.forEach(catName => {
      if (!nombresCategorias.includes(catName) && !catName.toUpperCase().includes('BROASTER')) {
        nombresCategorias.push(catName);
      }
    });

    return {
      productos: productosDisponibles,
      categorias: nombresCategorias
    };
  } catch (error) {
    console.error('Error cargando menú desde Supabase:', error);
    throw error;
  }
};

/**
 * Carga las salas y mesas activas desde Supabase para los pedidos en mesa.
 */
export const obtenerSalasYMesas = async (restauranteId = RESTAURANTE_ID) => {
  try {
    const [resSalas, resMesas] = await Promise.all([
      supabase
        .from('salas')
        .select('id, nombre, orden')
        .eq('restaurante_id', restauranteId)
        .eq('activo', true)
        .order('orden', { ascending: true }),
      supabase
        .from('mesas')
        .select('id, sala_id, numero_mesa, estado, activo')
        .eq('activo', true)
        .order('numero_mesa', { ascending: true })
    ]);

    if (resSalas.error) throw resSalas.error;
    if (resMesas.error) throw resMesas.error;

    const salas = resSalas.data || [];
    const mesas = resMesas.data || [];

    return salas.map(sala => ({
      ...sala,
      mesas: mesas.filter(m => m.sala_id === sala.id)
    }));
  } catch (error) {
    console.warn('Error cargando salas y mesas desde Supabase:', error);
    return [
      {
        id: 'salon',
        nombre: 'Salón',
        mesas: [
          { id: 'm1', numero_mesa: 'Mesa 1', estado: 'disponible' },
          { id: 'm2', numero_mesa: 'Mesa 2', estado: 'disponible' },
          { id: 'm3', numero_mesa: 'Mesa 3', estado: 'disponible' },
          { id: 'm4', numero_mesa: 'Mesa 4', estado: 'disponible' }
        ]
      },
      {
        id: 'terraza',
        nombre: 'Terraza',
        mesas: [
          { id: 't1', numero_mesa: 'Mesa 1', estado: 'disponible' },
          { id: 't2', numero_mesa: 'Mesa 2', estado: 'disponible' },
          { id: 't3', numero_mesa: 'Mesa 3', estado: 'disponible' },
          { id: 't4', numero_mesa: 'Mesa 4', estado: 'disponible' }
        ]
      }
    ];
  }
};

/**
 * Registra un pedido completo en Supabase y lo lista en tiempo real en el POS.
 */
export const registrarPedidoSupabase = async (clienteInfo, carrito) => {
  if (!carrito || carrito.length === 0) {
    throw new Error('El carrito no contiene productos.');
  }

  // 1. Obtener correlativo diario
  const correlativo = await obtenerSiguienteCorrelativo(RESTAURANTE_ID);

  const subtotal = carrito.reduce((sum, item) => {
    const itemUnitTotal = item.unitPrice || item.price;
    return sum + (itemUnitTotal * item.quantity);
  }, 0);

  const total = subtotal; // Total neto
  const numeroPedido = generarNumeroPedido();

  const pedidoData = {
    restaurante_id: RESTAURANTE_ID,
    usuario_id: DEFAULT_USER_ID,
    numero_pedido: numeroPedido,
    orden_dia: correlativo,
    tipo: (clienteInfo.tipo || 'delivery').slice(0, 10),
    tipo_servicio: (clienteInfo.tipo || 'delivery').slice(0, 10),
    numero_mesa: clienteInfo.tipo === 'mesa' ? String(clienteInfo.numeroMesa || 'Mesa 1').trim().slice(0, 10) : null,
    cliente_nombre: (clienteInfo.nombre || 'Cliente Web').trim(),
    cliente_celular: (clienteInfo.celular || '').trim(),
    direccion_delivery: clienteInfo.tipo === 'delivery' ? (clienteInfo.direccion || '').trim() : '',
    estado: 'pendiente', // Aparece directamente en "Pendientes" en el POS
    subtotal: subtotal,
    iva: 0.00,
    descuento: 0.00,
    propina: 0.00,
    cargo_servicio: 0.00,
    cargo_embalaje: 0.00,
    costo_taper: 0.00,
    taper_adicional: false,
    total: total,
    metodo_pago: clienteInfo.metodoPago || 'yape',
    monto_recibido: clienteInfo.montoRecibido ? parseFloat(clienteInfo.montoRecibido) : 0,
    vuelto: clienteInfo.vuelto ? parseFloat(clienteInfo.vuelto) : 0,
    notas: (clienteInfo.notas || '').trim(),
    tiene_productos_sin_imprimir: true,
    pagado: false
  };

  // 2. Insertar pedido principal
  const { data: newPedido, error: errorPedido } = await supabase
    .from('pedidos')
    .insert([pedidoData])
    .select()
    .single();

  if (errorPedido) {
    console.error('Error insertando pedido en Supabase:', errorPedido);
    throw new Error(`Error al registrar el pedido: ${errorPedido.message}`);
  }

  // 3. Si es pedido en mesa y se seleccionó una mesa real de Supabase, actualizar estado en el POS
  if (clienteInfo.tipo === 'mesa' && clienteInfo.mesaId && !clienteInfo.mesaId.startsWith('m') && !clienteInfo.mesaId.startsWith('t')) {
    try {
      const updateData = {
        estado: 'ocupada'
      };
      // Solo actualizamos hora_inicio y pedido_activo_id si la mesa no estaba previamente ocupada
      if (!clienteInfo.esAdicion) {
        updateData.hora_inicio = new Date().toISOString();
        updateData.pedido_activo_id = newPedido.id;
      }
      await supabase
        .from('mesas')
        .update(updateData)
        .eq('id', clienteInfo.mesaId);
    } catch (mesaErr) {
      console.warn('No se pudo actualizar el estado de la mesa en el POS:', mesaErr);
    }
  }

  // 4. Preparar e insertar items con sus agregados/sabores exactos
  const itemsToInsert = carrito.map(item => {
    const itemUnitTotal = item.unitPrice || item.price;
    const subtotalItem = itemUnitTotal * item.quantity;

    return {
      pedido_id: newPedido.id,
      producto_id: item.id && item.id.length > 10 ? item.id : null,
      producto_nombre: item.name,
      cantidad: item.quantity,
      precio_unitario: item.unitPrice || item.price,
      subtotal: subtotalItem,
      agregados: item.agregados || [],
      impreso: false,
      notas: item.notes || ''
    };
  });

  const { error: errorItems } = await supabase
    .from('pedido_items')
    .insert(itemsToInsert);

  if (errorItems) {
    console.error('Error insertando items del pedido:', errorItems);
    throw new Error(`Pedido creado (#${correlativo}), pero hubo un problema guardando el detalle: ${errorItems.message}`);
  }

  return {
    success: true,
    pedido: newPedido,
    items: itemsToInsert,
    numeroPedido,
    ordenDia: correlativo
  };
};
