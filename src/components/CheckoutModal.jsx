import React, { useState, useEffect } from 'react';
import { 
  X, Truck, ShoppingBag, UtensilsCrossed, CheckCircle2, AlertCircle, Loader2, 
  Send, Phone, MapPin, User, FileText, DollarSign, Smartphone, Clock
} from 'lucide-react';
import { registrarPedidoSupabase, obtenerSalasYMesas } from '../services/pedidosService';
import { verificarHorarioAtencion } from '../services/horarioService';

export default function CheckoutModal({ isOpen, onClose, cart, clearCart, total }) {
  const [step, setStep] = useState('form'); // 'form' | 'submitting' | 'success'
  const [tipo, setTipo] = useState('delivery'); // 'delivery' | 'llevar' | 'mesa'
  const [salasMesas, setSalasMesas] = useState([]);
  const [isLoadingSalas, setIsLoadingSalas] = useState(false);
  const [selectedSalaId, setSelectedSalaId] = useState(null);
  const [selectedMesa, setSelectedMesa] = useState(null);

  const [formData, setFormData] = useState({
    nombre: '',
    celular: '',
    direccion: '',
    referencia: '',
    metodoPago: 'yape',
    montoPagaCon: '',
    notas: ''
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);

  // Verificación en tiempo real del horario oficial (6:30 PM - 12:00 AM)
  const estadoHorario = verificarHorarioAtencion();

  // Cargar salas y mesas activas desde Supabase y resetear estado al abrir el modal
  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setErrorMsg('');
      setPedidoConfirmado(null);
      setSelectedMesa(null);
      setFormData(prev => ({
        ...prev,
        montoPagaCon: '',
        notas: ''
      }));
      setIsLoadingSalas(true);
      obtenerSalasYMesas()
        .then(salas => {
          setSalasMesas(salas);
          if (salas && salas.length > 0) {
            setSelectedSalaId(prev => (prev && salas.some(s => s.id === prev)) ? prev : salas[0].id);
          }
        })
        .catch(err => console.error('Error cargando mesas:', err))
        .finally(() => setIsLoadingSalas(false));
    }
  }, [isOpen]);

  const handleClose = () => {
    setStep('form');
    setErrorMsg('');
    setPedidoConfirmado(null);
    setSelectedMesa(null);
    onClose();
  };

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
    setErrorMsg('');
  };

  const calcularVuelto = () => {
    if (formData.metodoPago !== 'efectivo' || !formData.montoPagaCon) return 0;
    const pagaCon = parseFloat(formData.montoPagaCon);
    if (isNaN(pagaCon) || pagaCon < total) return 0;
    return (pagaCon - total).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Verificación de horario de atención oficial (6:30 PM a 12:00 AM)
    const horarioActual = verificarHorarioAtencion();
    if (!horarioActual.estaAbierto) {
      setErrorMsg(horarioActual.mensaje || 'En este momento nuestra cocina se encuentra fuera de horario (Atendemos de Miércoles a Domingo de 6:30 PM a 12:00 AM).');
      return;
    }

    // En Delivery y Para Llevar el nombre y teléfono son obligatorios
    if (tipo !== 'mesa') {
      if (!formData.nombre.trim()) {
        setErrorMsg('Por favor ingresa tu nombre');
        return;
      }
      if (!formData.celular.trim() || formData.celular.trim().length < 9) {
        setErrorMsg('Por favor ingresa un número de celular válido (mínimo 9 dígitos)');
        return;
      }
    } else {
      // En servicio a mesa, el teléfono es opcional (solo si ingresa algo verificamos que sea válido)
      if (formData.celular.trim() && formData.celular.trim().length < 9) {
        setErrorMsg('Si ingresas un celular, debe tener al menos 9 dígitos');
        return;
      }
    }

    if (tipo === 'delivery' && !formData.direccion.trim()) {
      setErrorMsg('Por favor ingresa la dirección de entrega');
      return;
    }
    if (tipo === 'mesa' && !selectedMesa) {
      setErrorMsg('Por favor selecciona la mesa en la que te encuentras ubicado');
      return;
    }

    if (formData.metodoPago === 'efectivo' && formData.montoPagaCon) {
      const pagaCon = parseFloat(formData.montoPagaCon);
      if (pagaCon < total) {
        setErrorMsg(`El monto ingresado (S/. ${pagaCon}) es menor al total a pagar (S/. ${total.toFixed(2)})`);
        return;
      }
    }

    setStep('submitting');
    setErrorMsg('');

    try {
      let direccionFinal = 'Recojo en local';
      let numeroMesaFinal = null;
      const esAdicion = tipo === 'mesa' && selectedMesa?.estado === 'ocupada';

      if (tipo === 'delivery') {
        direccionFinal = `${formData.direccion.trim()}${formData.referencia ? ` (Ref: ${formData.referencia.trim()})` : ''}`;
      } else if (tipo === 'mesa') {
        direccionFinal = `En Mesa: ${selectedMesa.sala_nombre} - ${selectedMesa.numero_mesa}`;
        // En la base de datos la columna numero_mesa tiene un límite estricto de 10 caracteres (ej. "Mesa 1")
        numeroMesaFinal = selectedMesa.numero_mesa ? String(selectedMesa.numero_mesa).trim().slice(0, 10) : 'Mesa 1';
      }

      const vuelto = calcularVuelto();

      let nombreCliente = formData.nombre.trim();
      if (!nombreCliente) {
        if (tipo === 'mesa') {
          const mesaStr = selectedMesa.numero_mesa || '';
          nombreCliente = mesaStr.toLowerCase().startsWith('mesa') 
            ? `Cliente ${mesaStr}` 
            : `Cliente Mesa ${mesaStr}`;
        } else {
          nombreCliente = 'Cliente Web';
        }
      }

      // Si es mesa, indicamos la sala y si es adición en las notas para que cocina y mozos lo vean claro
      const prefijoMesa = tipo === 'mesa' && selectedMesa?.sala_nombre
        ? `[${selectedMesa.sala_nombre} - ${selectedMesa.numero_mesa}${esAdicion ? ' • ADICIÓN' : ''}]`
        : '';
      const notasFinales = `${prefijoMesa} ${formData.notas || ''}`.trim();

      const resultado = await registrarPedidoSupabase(
        {
          nombre: nombreCliente,
          celular: formData.celular.trim(),
          direccion: direccionFinal,
          tipo: tipo,
          numeroMesa: numeroMesaFinal,
          mesaId: tipo === 'mesa' ? selectedMesa.id : null,
          esAdicion: esAdicion,
          metodoPago: formData.metodoPago,
          montoRecibido: formData.montoPagaCon || 0,
          vuelto: vuelto || 0,
          notas: notasFinales
        },
        cart
      );

      setPedidoConfirmado(resultado);
      clearCart();
      setStep('success');
    } catch (err) {
      console.error('Error registrando pedido:', err);
      setErrorMsg(err.message || 'Ocurrió un error al registrar el pedido. Intenta nuevamente.');
      setStep('form');
    }
  };

  const enviarWhatsAppRespaldo = () => {
    if (!pedidoConfirmado) return;
    const { ordenDia, numeroPedido } = pedidoConfirmado;

    const detalleItems = cart.length > 0 
      ? cart.map(item => {
          const itemPrice = (item.unitPrice !== undefined ? item.unitPrice : item.price) || 0;
          let linea = `• ${item.quantity}x ${item.name} (S/. ${(itemPrice * item.quantity).toFixed(2)})`;
          if (item.agregados && item.agregados.length > 0) {
            linea += `\n   Opciones: ${item.agregados.map(a => `${a.grupo_nombre ? `${a.grupo_nombre}: ` : '+ '}${a.nombre}${a.precio > 0 ? ` (+S/. ${a.precio})` : ''}`).join(', ')}`;
          }
          if (item.notes) {
            linea += `\n   Nota: "${item.notes}"`;
          }
          return linea;
        }).join('\n')
      : 'Detalle registrado en sistema';

    let modalidadTexto = 'Para Llevar / Recojo';
    if (tipo === 'delivery') {
      modalidadTexto = `Delivery a ${formData.direccion}`;
    } else if (tipo === 'mesa') {
      modalidadTexto = `🍽️ En Mesa (${selectedMesa?.sala_nombre || ''} - ${selectedMesa?.numero_mesa || ''})`;
    }

    const clienteDisplay = formData.nombre.trim() 
      ? formData.nombre.trim() 
      : (tipo === 'mesa' ? `Cliente en ${selectedMesa?.sala_nombre} - ${selectedMesa?.numero_mesa}` : 'Cliente Web');

    const lineaCelular = formData.celular.trim() ? `\n📞 *Celular:* ${formData.celular.trim()}` : '';

    const texto = `👋 ¡Hola Takemi FastFood!\n` +
      `Acabo de realizar el pedido *#${ordenDia || ''}* (${numeroPedido}) desde la web:\n\n` +
      `👤 *Cliente:* ${clienteDisplay}` +
      `${lineaCelular}\n` +
      `📍 *Modalidad:* ${modalidadTexto}\n` +
      `💳 *Pago:* ${formData.metodoPago.toUpperCase()}\n\n` +
      `🍔 *Pedido:* \n${detalleItems}\n\n` +
      `💰 *Total:* S/. ${total.toFixed(2)}\n\n` +
      `_Por favor confirmen la recepción._ ¡Muchas gracias!`;

    window.open(`https://wa.me/51920214837?text=${encodeURIComponent(texto)}`, '_blank');
  };

  const currentSala = salasMesas.find(s => s.id === selectedSalaId) || salasMesas[0];
  const mesasDeSala = currentSala?.mesas || [];

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden my-4 animate-in fade-in zoom-in-95 duration-200 border border-gray-100">
        
        {/* Cabecera con Logo Profesional */}
        <div className="bg-gradient-to-r from-red-600 via-red-600 to-amber-600 text-white p-5 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-3">
            <img 
              src="/logo.png" 
              alt="Takemi Fusion Food" 
              className="w-12 h-12 object-contain rounded-2xl bg-amber-400 p-0.5 shadow-md border-2 border-white/30"
            />
            <div>
              <h3 className="font-ninja text-lg sm:text-xl tracking-wide leading-tight text-white">
                {step === 'success' ? '¡Pedido Confirmado!' : 'Finalizar Pedido'}
              </h3>
              <p className="text-amber-100 text-xs font-medium">
                {step === 'success' ? 'Enviado directo al sistema POS' : 'Takemi FastFood • Enlace directo al POS'}
              </p>
            </div>
          </div>
          {step !== 'submitting' && (
            <button 
              onClick={handleClose}
              className="p-2 hover:bg-white/20 rounded-full transition text-white"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Pantalla de Éxito */}
        {step === 'success' ? (
          <div className="p-6 text-center space-y-5">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 size={38} />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold tracking-wider text-gray-500 uppercase">Número de Orden del Día</span>
              <div className="font-ninja text-5xl text-red-600 tracking-wide">
                #{pedidoConfirmado?.ordenDia || '1'}
              </div>
              <p className="text-xs text-gray-400">
                Código: {pedidoConfirmado?.numeroPedido}
              </p>
            </div>

            {tipo === 'mesa' && selectedMesa && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 text-center">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider block mb-0.5">Ubicación en Salón</span>
                <span className="text-lg font-black text-red-600">
                  🍽️ {selectedMesa.sala_nombre} • {selectedMesa.numero_mesa}
                </span>
                <p className="text-xs text-amber-800 mt-1">
                  {selectedMesa.estado === 'ocupada'
                    ? 'Tu pedido se envió como una adición / nueva ronda para tu mesa.'
                    : 'Tu mesa ya fue registrada como ocupada en el sistema del restaurante.'}
                </p>
              </div>
            )}

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-900 text-left space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                <span>⚡</span> ¡Tu pedido ya llegó a nuestro POS!
              </p>
              <p className="text-xs leading-relaxed text-emerald-700">
                Apareció inmediatamente en la pantalla de pedidos bajo el estado <b>Pendiente</b> y la cocina empezará la preparación de inmediato.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={enviarWhatsAppRespaldo}
                className="w-full bg-emerald-600 text-white py-3.5 px-4 rounded-xl font-ninja tracking-wider text-xs hover:bg-emerald-700 transition flex items-center justify-center gap-2 shadow-md"
              >
                <Send size={16} />
                <span>Enviar comprobante por WhatsApp</span>
              </button>

              <button
                onClick={handleClose}
                className="w-full bg-gray-100 text-gray-700 py-3 px-4 rounded-xl font-ninja tracking-wider text-xs hover:bg-gray-200 transition"
              >
                Cerrar y nuevo pedido
              </button>
            </div>
          </div>
        ) : (
          /* Formulario de Checkout */
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            
            {/* Aviso de Horario Fuera de Servicio */}
            {!estadoHorario.estaAbierto && (
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-4 text-amber-950 shadow-sm space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm text-amber-900">
                  <Clock size={18} className="text-amber-600 shrink-0" />
                  <span>Nuestra Cocina Abre a las 6:30 PM</span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed font-medium">
                  {estadoHorario.mensaje}
                </p>
                <div className="pt-1">
                  <a
                    href="https://wa.me/51920214837?text=Hola%20Takemi%20FastFood!%20Deseo%20hacer%20una%20consulta%20sobre%20pedidos"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 px-3 py-1.5 rounded-xl transition"
                  >
                    <Phone size={13} />
                    <span>Consultar por WhatsApp (+51 920 214 837)</span>
                  </a>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs flex items-start gap-2 shadow-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
                <span className="font-medium">{errorMsg}</span>
              </div>
            )}

            {/* Selector de Modalidad: Delivery, Para Llevar o En Mesa */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                ¿Cómo disfrutarás tu pedido?
              </label>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setTipo('delivery')}
                  className={`p-2 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 sm:gap-1.5 font-ninja tracking-wider text-[11px] sm:text-xs transition ${
                    tipo === 'delivery'
                      ? 'border-red-600 bg-red-50 text-red-700 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
                  }`}
                >
                  <Truck size={18} className={`sm:w-5 sm:h-5 ${tipo === 'delivery' ? 'text-red-600' : 'text-gray-400'}`} />
                  <span>Delivery</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTipo('llevar')}
                  className={`p-2 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 sm:gap-1.5 font-ninja tracking-wider text-[11px] sm:text-xs transition ${
                    tipo === 'llevar'
                      ? 'border-red-600 bg-red-50 text-red-700 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
                  }`}
                >
                  <ShoppingBag size={18} className={`sm:w-5 sm:h-5 ${tipo === 'llevar' ? 'text-red-600' : 'text-gray-400'}`} />
                  <span>Para Llevar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTipo('mesa')}
                  className={`p-2 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 sm:gap-1.5 font-ninja tracking-wider text-[11px] sm:text-xs transition ${
                    tipo === 'mesa'
                      ? 'border-red-600 bg-red-50 text-red-700 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'
                  }`}
                >
                  <UtensilsCrossed size={18} className={`sm:w-5 sm:h-5 ${tipo === 'mesa' ? 'text-red-600' : 'text-gray-400'}`} />
                  <span>En Mesa</span>
                </button>
              </div>
            </div>

            {/* SECCIÓN ELECCIÓN DE MESA (Cuando es 'mesa') */}
            {tipo === 'mesa' && (
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🪑</span> Selecciona tu Mesa
                  </label>
                  {isLoadingSalas && (
                    <span className="text-[11px] text-amber-700 flex items-center gap-1">
                      <Loader2 size={12} className="animate-spin" /> Cargando...
                    </span>
                  )}
                </div>

                {/* Tabs de Salas (ej. Salón, Terraza) */}
                {salasMesas.length > 0 && (
                  <div className="flex gap-2 p-1 bg-amber-100/70 rounded-xl">
                    {salasMesas.map(sala => (
                      <button
                        key={sala.id}
                        type="button"
                        onClick={() => setSelectedSalaId(sala.id)}
                        className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition ${
                          (selectedSalaId === sala.id || (!selectedSalaId && salasMesas[0]?.id === sala.id))
                            ? 'bg-white text-red-600 shadow-sm'
                            : 'text-amber-900 hover:text-red-700'
                        }`}
                      >
                        {sala.nombre}
                      </button>
                    ))}
                  </div>
                )}

                {/* Grid de Mesas */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {mesasDeSala.map(mesa => {
                    const isSelected = selectedMesa?.id === mesa.id;
                    const isOcupada = mesa.estado === 'ocupada';

                    return (
                      <button
                        key={mesa.id}
                        type="button"
                        onClick={() => setSelectedMesa({
                          id: mesa.id,
                          numero_mesa: mesa.numero_mesa,
                          sala_id: currentSala.id,
                          sala_nombre: currentSala.nombre,
                          estado: mesa.estado
                        })}
                        className={`p-2.5 rounded-xl border-2 text-center transition flex flex-col items-center justify-center gap-1 relative ${
                          isSelected
                            ? 'border-red-600 bg-red-600 text-white shadow-md scale-[1.02]'
                            : isOcupada
                              ? 'border-amber-300 hover:border-amber-400 text-gray-800 bg-amber-50/70'
                              : 'border-emerald-200 hover:border-emerald-400 text-gray-800 bg-white'
                        }`}
                      >
                        <span className="text-base">{isSelected ? '✓' : '🪑'}</span>
                        <span className="text-xs font-extrabold">{mesa.numero_mesa}</span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold transition ${
                          isSelected
                            ? 'bg-white/20 text-white'
                            : isOcupada 
                              ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        }`}>
                          {isOcupada ? 'En Atención' : 'Disponible'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Indicador y explicación de la mesa seleccionada */}
                {selectedMesa ? (
                  <div className={`p-3 rounded-xl border text-xs space-y-1.5 shadow-sm transition ${
                    selectedMesa.estado === 'ocupada'
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 size={16} className={selectedMesa.estado === 'ocupada' ? 'text-amber-600' : 'text-emerald-600'} />
                        <span>Mesa: <b>{selectedMesa.sala_nombre} • {selectedMesa.numero_mesa}</b></span>
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        selectedMesa.estado === 'ocupada'
                          ? 'bg-amber-200/90 text-amber-900 border-amber-300'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}>
                        {selectedMesa.estado === 'ocupada' ? 'Mesa en atención' : 'Mesa Libre'}
                      </span>
                    </div>
                    {selectedMesa.estado === 'ocupada' ? (
                      <p className="text-[11px] text-amber-800 leading-tight">
                        ℹ️ Esta mesa ya está abierta en el restaurante. Tu pedido se registrará como una <b>adición / nueva ronda</b> para cocina y mozos.
                      </p>
                    ) : (
                      <p className="text-[11px] text-emerald-700 leading-tight">
                        ✨ Mesa disponible. Tu pedido abrirá la mesa en el POS del restaurante.
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-amber-800 bg-white/70 border border-amber-200 p-2.5 rounded-xl flex items-center gap-1.5">
                    <AlertCircle size={15} className="shrink-0 text-amber-600" />
                    Toca la mesa donde estás ubicado para que el mozo te lleve el pedido directo a tu sitio.
                  </p>
                )}
              </div>
            )}

            {/* Datos del Cliente */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Tu Nombre {tipo === 'mesa' ? <span className="text-gray-400 font-normal lowercase">(opcional)</span> : '*'}
                </label>
                <div className="relative">
                  <User size={18} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    type="text"
                    name="nombre"
                    required={tipo !== 'mesa'}
                    placeholder={tipo === 'mesa' ? "Opcional (ej. Juan)" : "Ej. Juan Pérez"}
                    value={formData.nombre}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm bg-gray-50/50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Teléfono / WhatsApp {tipo === 'mesa' ? <span className="text-gray-400 font-normal lowercase">(opcional)</span> : '*'}
                </label>
                <div className="relative">
                  <Phone size={18} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    type="tel"
                    name="celular"
                    required={tipo !== 'mesa'}
                    maxLength={12}
                    placeholder={tipo === 'mesa' ? "Opcional (ej. 987654321)" : "Ej. 987654321"}
                    value={formData.celular}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm bg-gray-50/50 focus:bg-white"
                  />
                </div>
              </div>

              {tipo === 'delivery' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Dirección de Entrega *
                    </label>
                    <div className="relative">
                      <MapPin size={18} className="absolute left-3.5 top-3 text-gray-400" />
                      <input
                        type="text"
                        name="direccion"
                        required
                        placeholder="Ej. Calle Sapiola 1776, La Esperanza"
                        value={formData.direccion}
                        onChange={handleChange}
                        className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm bg-gray-50/50 focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <input
                      type="text"
                      name="referencia"
                      placeholder="Referencia (ej. Frente al parque, timbre 2)"
                      value={formData.referencia}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-xs bg-gray-50/50 focus:bg-white"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Método de Pago */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                Método de Pago
              </label>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {[
                  { id: 'yape', label: 'Yape', icon: Smartphone },
                  { id: 'plin', label: 'Plin', icon: Smartphone },
                  { id: 'efectivo', label: 'Efectivo', icon: DollarSign }
                ].map((met) => {
                  const Icon = met.icon;
                  const isSel = formData.metodoPago === met.id;
                  return (
                    <button
                      key={met.id}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, metodoPago: met.id }))}
                      className={`p-2 sm:p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1 ${
                        isSel 
                          ? 'border-red-600 bg-red-50 text-red-700 font-bold shadow-sm' 
                          : 'border-gray-200 text-gray-600 hover:border-gray-300 text-xs bg-white'
                      }`}
                    >
                      <Icon size={18} className={isSel ? 'text-red-600' : 'text-gray-400'} />
                      <span className="text-xs">{met.label}</span>
                    </button>
                  );
                })}
              </div>

              {formData.metodoPago === 'efectivo' && (
                <div className="mt-3 bg-gray-50 p-3 rounded-2xl border border-gray-200 space-y-2">
                  <label className="block text-xs text-gray-600 font-medium">
                    ¿Con cuánto vas a pagar? (Para prepararte vuelto)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 font-bold text-sm">S/.</span>
                    <input
                      type="number"
                      name="montoPagaCon"
                      step="0.50"
                      min={total}
                      placeholder={total.toFixed(2)}
                      value={formData.montoPagaCon}
                      onChange={handleChange}
                      className="w-full p-2 border border-gray-300 rounded-xl text-sm outline-none focus:border-red-500 bg-white"
                    />
                  </div>
                  {calcularVuelto() > 0 && (
                    <p className="text-xs text-emerald-700 font-semibold">
                      Tu vuelto será: <b>S/. {calcularVuelto()}</b>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Notas / Observaciones */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Instrucciones especiales (Opcional)
              </label>
              <div className="relative">
                <FileText size={18} className="absolute left-3.5 top-2.5 text-gray-400" />
                <textarea
                  name="notas"
                  rows={2}
                  placeholder="Ej. Sin tártara, hamburguesa bien cocida, traer servilletas extra..."
                  value={formData.notas}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-xs bg-gray-50/50 focus:bg-white"
                />
              </div>
            </div>

            {/* Total y Botón Enviar */}
            <div className="pt-3 border-t border-gray-100">
              <div className="flex justify-between items-center mb-3">
                <span className="font-ninja text-gray-700 tracking-wide text-sm">Total a Pagar:</span>
                <span className="font-ninja text-2xl text-red-600 tracking-wide">
                  S/. {total.toFixed(2)}
                </span>
              </div>

              <button
                type="submit"
                disabled={step === 'submitting' || !estadoHorario.estaAbierto}
                className={`w-full py-3.5 px-4 rounded-2xl font-ninja tracking-wider transition flex items-center justify-center gap-2 text-sm border ${
                  !estadoHorario.estaAbierto
                    ? 'bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-red-600 via-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white shadow-lg shadow-red-500/25 active:scale-95 border-amber-300/30'
                } disabled:opacity-75`}
              >
                {step === 'submitting' ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Conectando con el POS...</span>
                  </>
                ) : !estadoHorario.estaAbierto ? (
                  <>
                    <Clock size={18} className="text-gray-400" />
                    <span>Cerrado (Atención: 6:30 PM - 12:00 AM)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    <span>Confirmar y Enviar Pedido</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
