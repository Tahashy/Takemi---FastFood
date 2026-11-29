import React, { useState } from 'react';
import { X, Plus, Minus, Check, MessageSquare, AlertCircle } from 'lucide-react';

export default function ModalPersonalizarProducto({ producto, isOpen, onClose, onConfirmar }) {
  if (!isOpen || !producto) return null;

  const [cantidad, setCantidad] = useState(1);
  const [notas, setNotas] = useState('');
  const [agregadosSeleccionados, setAgregadosSeleccionados] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const todosLosAgregados = Array.isArray(producto.agregados) ? producto.agregados : [];
  const grupos = todosLosAgregados.filter(a => a.tipo === 'grupo');
  const simples = todosLosAgregados.filter(a => a.tipo === 'simple' || !a.tipo);
  const limiteSimples = producto.limiteAgregados || 0;
  const precioBase = parseFloat(producto.price || 0);
  const esPlatoPorcion = precioBase <= 0;

  // Cálculo del precio mínimo para mostrar en platos por porciones
  const preciosDisponibles = [];
  if (precioBase > 0) preciosDisponibles.push(precioBase);
  todosLosAgregados.forEach(a => {
    if (a.tipo === 'grupo' && Array.isArray(a.opciones)) {
      a.opciones.forEach(o => {
        const p = parseFloat(o.precio || 0);
        if (p > 0) preciosDisponibles.push(p);
      });
    } else {
      const p = parseFloat(a.precio || 0);
      if (p > 0) preciosDisponibles.push(p);
    }
  });
  const precioMinimoPlato = preciosDisponibles.length > 0 ? Math.min(...preciosDisponibles) : 0;

  const getSeleccionadosPorGrupo = (grupoId) =>
    agregadosSeleccionados.filter(a => a.grupo_id === grupoId);

  const getSeleccionadosSimples = () =>
    agregadosSeleccionados.filter(a => !a.grupo_id);

  // Manejo de Agregados Simples (Tocino, Queso, o Porciones cuando precioBase === 0)
  const agregarSimple = (agregado) => {
    setErrorMsg('');
    if (esPlatoPorcion) {
      // Si el precio base es 0, las opciones simples actúan como selección única de porción (radio button)
      setAgregadosSeleccionados(prev => [
        ...prev.filter(a => a.grupo_id),
        { ...agregado, cantidad: 1 }
      ]);
      return;
    }

    const selSimples = getSeleccionadosSimples();
    const totalSimples = selSimples.reduce((s, a) => s + (a.cantidad || 1), 0);

    if (limiteSimples > 0 && totalSimples >= limiteSimples) {
      setErrorMsg(`Solo puedes elegir hasta ${limiteSimples} agregados simples.`);
      return;
    }

    const existe = selSimples.find(a => a.nombre === agregado.nombre);
    if (existe) {
      setAgregadosSeleccionados(prev =>
        prev.map(a => (!a.grupo_id && a.nombre === agregado.nombre)
          ? { ...a, cantidad: (a.cantidad || 1) + 1 } : a)
      );
    } else {
      setAgregadosSeleccionados(prev => [...prev, { ...agregado, cantidad: 1 }]);
    }
  };

  const restarSimple = (agregado) => {
    setErrorMsg('');
    if (esPlatoPorcion) {
      // En platos con precio base 0, no permitimos dejarlo en 0 al deseleccionar si era el único
      setAgregadosSeleccionados(prev =>
        prev.filter(a => !(a.nombre === agregado.nombre && !a.grupo_id))
      );
      return;
    }

    const existe = agregadosSeleccionados.find(a => !a.grupo_id && a.nombre === agregado.nombre);
    if (!existe) return;

    if ((existe.cantidad || 1) > 1) {
      setAgregadosSeleccionados(prev =>
        prev.map(a => (!a.grupo_id && a.nombre === agregado.nombre)
          ? { ...a, cantidad: a.cantidad - 1 } : a)
      );
    } else {
      setAgregadosSeleccionados(prev =>
        prev.filter(a => !(a.nombre === agregado.nombre && !a.grupo_id))
      );
    }
  };

  // Manejo de Grupos (Sabores de Alitas, Sabor de Makis, etc.)
  const toggleOpcionGrupo = (grupo, opcion) => {
    setErrorMsg('');
    const selGrupo = getSeleccionadosPorGrupo(grupo.id);
    const yaEsta = selGrupo.find(a => a.nombre === opcion.nombre);

    if (yaEsta) {
      setAgregadosSeleccionados(prev =>
        prev.filter(a => !(a.grupo_id === grupo.id && a.nombre === opcion.nombre))
      );
    } else {
      if (grupo.limite && selGrupo.length >= grupo.limite) {
        if (grupo.limite === 1) {
          // Reemplaza automáticamente si el límite es 1
          setAgregadosSeleccionados(prev => [
            ...prev.filter(a => a.grupo_id !== grupo.id),
            { ...opcion, cantidad: 1, grupo_id: grupo.id, grupo_nombre: grupo.nombre }
          ]);
          return;
        }
        setErrorMsg(`Solo puedes elegir ${grupo.limite} opciones en "${grupo.nombre}".`);
        return;
      }
      setAgregadosSeleccionados(prev => [
        ...prev,
        { ...opcion, cantidad: 1, grupo_id: grupo.id, grupo_nombre: grupo.nombre }
      ]);
    }
  };

  // Cálculo de totales
  const precioAgregados = agregadosSeleccionados.reduce(
    (sum, a) => sum + (parseFloat(a.precio || 0) * (a.cantidad || 1)), 0
  );
  const precioUnitarioFinal = precioBase + precioAgregados;
  const totalItem = precioUnitarioFinal * cantidad;

  const handleConfirmar = () => {
    // Si el plato tiene precio base 0, la selección de porción es estrictamente obligatoria
    if (esPlatoPorcion && (agregadosSeleccionados.length === 0 || precioAgregados <= 0)) {
      setErrorMsg('Por favor selecciona una porción para continuar con tu pedido.');
      return;
    }

    // Validar si algún grupo obligatorio requiere selección
    for (const g of grupos) {
      const selG = getSeleccionadosPorGrupo(g.id);
      if (g.limite === 1 && selG.length === 0) {
        setErrorMsg(`Por favor selecciona una opción para "${g.nombre}"`);
        return;
      }
    }

    onConfirmar({
      ...producto,
      unitPrice: precioUnitarioFinal,
      price: precioUnitarioFinal,
      agregados: agregadosSeleccionados,
      quantity: cantidad,
      notes: notas.trim()
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header con imagen */}
        <div className="relative h-44 bg-gray-900">
          <img
            src={producto.image}
            alt={producto.name}
            className="w-full h-full object-cover opacity-85"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/50 hover:bg-black/80 text-white p-1.5 rounded-full backdrop-blur-sm transition"
          >
            <X size={20} />
          </button>
          <div className="absolute bottom-3 left-4 right-4 text-white">
            <span className="text-xs uppercase tracking-wider bg-red-600/90 px-2 py-0.5 rounded font-bold">
              {producto.category}
            </span>
            <h3 className="text-xl font-bold mt-1 drop-shadow-md">{producto.name}</h3>
            <p className="text-sm font-semibold text-yellow-400">
              {esPlatoPorcion 
                ? `Elige tu porción (Desde S/. ${precioMinimoPlato.toFixed(2)})`
                : `Precio Base: S/. ${precioBase.toFixed(2)}`}
            </p>
          </div>
        </div>

        {/* Contenido scrolleable */}
        <div className="p-5 max-h-[60vh] overflow-y-auto space-y-5">
          {errorMsg && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0 text-amber-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Grupos de Opciones / Sabores */}
          {grupos.map((grupo) => {
            const selGrupo = getSeleccionadosPorGrupo(grupo.id);
            return (
              <div key={grupo.id} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-sm text-gray-800">
                    {grupo.nombre}
                    {grupo.limite === 1 ? (
                      <span className="ml-2 text-xs font-normal text-red-500">* Elige 1</span>
                    ) : grupo.limite ? (
                      <span className="ml-2 text-xs font-normal text-gray-500">(Hasta {grupo.limite})</span>
                    ) : null}
                  </h4>
                  <span className="text-xs text-gray-400">{selGrupo.length} seleccionado(s)</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {grupo.opciones?.map((opc) => {
                    const isSelected = selGrupo.some(a => a.nombre === opc.nombre);
                    const opcPrecio = parseFloat(opc.precio || 0);

                    return (
                      <button
                        key={opc.id || opc.nombre}
                        type="button"
                        onClick={() => toggleOpcionGrupo(grupo, opc)}
                        className={`p-2.5 rounded-lg border text-left text-xs font-medium transition flex items-center justify-between ${
                          isSelected
                            ? 'border-red-600 bg-red-50 text-red-700 font-bold shadow-sm'
                            : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <span>{opc.nombre}</span>
                        {opcPrecio > 0 ? (
                          <span className="text-red-600 font-bold ml-1">+S/. {opcPrecio.toFixed(2)}</span>
                        ) : isSelected ? (
                          <Check size={14} className="text-red-600" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Agregados Simples (Extras o Porciones) */}
          {simples.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
                  {esPlatoPorcion ? (
                    <>
                      <span>Elige tu Porción</span>
                      <span className="text-red-500 text-xs font-normal">* Obligatorio</span>
                    </>
                  ) : (
                    <span>Agregados y Extras</span>
                  )}
                </h4>
                {!esPlatoPorcion && limiteSimples > 0 && (
                  <span className="text-xs text-gray-500">(Máximo {limiteSimples})</span>
                )}
              </div>

              <div className="space-y-2">
                {simples.map((agregado) => {
                  const sel = agregadosSeleccionados.find(a => !a.grupo_id && a.nombre === agregado.nombre);
                  const isSelected = !!sel;
                  const cant = sel ? (sel.cantidad || 1) : 0;
                  const precio = parseFloat(agregado.precio || 0);

                  // Si el plato es por porciones (precio base 0), se muestra como selector exclusivo (radio)
                  if (esPlatoPorcion) {
                    return (
                      <button
                        key={agregado.id || agregado.nombre}
                        type="button"
                        onClick={() => agregarSimple(agregado)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                          isSelected
                            ? 'border-red-600 bg-red-50 text-red-950 font-bold ring-2 ring-red-500/20 shadow-sm'
                            : 'border-gray-200 bg-white hover:border-gray-300 text-gray-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                            isSelected ? 'border-red-600 bg-red-600' : 'border-gray-300 bg-white'
                          }`}>
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                          <span className="text-sm font-semibold">{agregado.nombre}</span>
                        </div>
                        <span className="text-red-600 font-extrabold text-sm">
                          S/. {precio.toFixed(2)}
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={agregado.id || agregado.nombre}
                      className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{agregado.nombre}</p>
                        <p className="text-xs text-red-600 font-bold">
                          + S/. {precio.toFixed(2)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {cant > 0 ? (
                          <>
                            <button
                              type="button"
                              onClick={() => restarSimple(agregado)}
                              className="w-7 h-7 bg-white border border-gray-300 rounded-lg flex items-center justify-center text-gray-700 hover:bg-gray-100"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-5 text-center font-bold text-sm text-red-600">
                              {cant}
                            </span>
                            <button
                              type="button"
                              onClick={() => agregarSimple(agregado)}
                              className="w-7 h-7 bg-red-600 text-white rounded-lg flex items-center justify-center hover:bg-red-700"
                            >
                              <Plus size={14} />
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => agregarSimple(agregado)}
                            className="px-3 py-1 bg-white border border-gray-300 hover:border-red-500 text-xs font-semibold rounded-lg text-gray-700 hover:text-red-600 transition"
                          >
                            + Agregar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notas del Plato */}
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
              Instrucciones para este plato
            </label>
            <div className="relative">
              <MessageSquare size={16} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Ej. Sin tártara, carne bien cocida..."
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>
        </div>

        {/* Footer con Cantidad y Botón */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCantidad(Math.max(1, cantidad - 1))}
              className="w-9 h-9 rounded-xl bg-white border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-100"
            >
              <Minus size={16} />
            </button>
            <span className="font-bold text-base w-4 text-center">{cantidad}</span>
            <button
              type="button"
              onClick={() => setCantidad(cantidad + 1)}
              className="w-9 h-9 rounded-xl bg-white border border-gray-300 flex items-center justify-center text-gray-700 hover:bg-gray-100"
            >
              <Plus size={16} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirmar}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-bold transition flex items-center justify-between shadow-md"
          >
            <span>Agregar al Pedido</span>
            <span className="font-extrabold text-base">S/. {totalItem.toFixed(2)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
