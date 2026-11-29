/**
 * Servicio de Validación de Horario de Atención - Takemi FastFood
 * Zona horaria: America/Lima (Perú, UTC-5)
 * Horario activo: 6:30 PM (18:30) a 12:00 AM (00:00 Medianoche)
 * Días de atención: Miércoles a Domingo (Lunes y Martes descanso)
 */

export const verificarHorarioAtencion = () => {
  // Soporte para modo prueba si el dueño necesita probar pedidos fuera de horario (?demo=1 o ?abierto=1)
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '1' || params.get('abierto') === '1') {
      return {
        estaAbierto: true,
        enRangoHorario: true,
        esDiaAtencion: true,
        horaPeru: 'Modo Prueba',
        mensaje: 'Modo prueba activado: se permite realizar pedidos de prueba.'
      };
    }
  }

  try {
    const ahora = new Date();
    // Forzar la hora en zona horaria oficial del restaurante (Perú: America/Lima)
    const formatter = new Intl.DateTimeFormat('es-PE', {
      timeZone: 'America/Lima',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short'
    });

    const parts = formatter.formatToParts(ahora);
    let hora = 0;
    let minuto = 0;
    let dia = '';

    parts.forEach(p => {
      if (p.type === 'hour') hora = parseInt(p.value, 10);
      if (p.type === 'minute') minuto = parseInt(p.value, 10);
      if (p.type === 'weekday') dia = p.value.toLowerCase();
    });

    // Minutos del día: 18:30 = 18 * 60 + 30 = 1110 min
    const minutosActuales = hora * 60 + minuto;
    const inicioMinutos = 18 * 60 + 30; // 6:30 PM
    const finMinutos = 24 * 60; // 12:00 AM (Medianoche)

    // Días de atención: Miércoles a Domingo (Lunes y Martes descanso)
    const esLunesOMartes = dia.startsWith('lun') || dia.startsWith('mar');
    const esDiaAtencion = !esLunesOMartes;

    // En horario: entre 6:30 PM (18:30) y 11:59 PM (23:59:59)
    const enRangoHorario = minutosActuales >= inicioMinutos && minutosActuales < finMinutos;

    const estaAbierto = esDiaAtencion && enRangoHorario;

    let mensajeEstado = '';
    if (!esDiaAtencion) {
      mensajeEstado = 'Hoy nos encontramos descansando. Nuestro horario de atención es de Miércoles a Domingo de 6:30 PM a 12:00 AM.';
    } else if (!enRangoHorario) {
      if (minutosActuales < inicioMinutos) {
        mensajeEstado = 'Nuestra cocina abre hoy a las 6:30 PM. Horario de pedidos: 6:30 PM a 12:00 AM.';
      } else {
        mensajeEstado = 'Nuestra cocina ya cerró por hoy (12:00 AM). Te esperamos en nuestro próximo turno a partir de las 6:30 PM.';
      }
    } else {
      mensajeEstado = '¡Estamos abiertos y atendiendo pedidos ahora mismo!';
    }

    return {
      estaAbierto,
      enRangoHorario,
      esDiaAtencion,
      horaPeru: `${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}`,
      mensaje: mensajeEstado
    };
  } catch (err) {
    console.warn('Error validando horario:', err);
    // En caso de error inesperado en Intl, permitimos por defecto
    return {
      estaAbierto: true,
      enRangoHorario: true,
      esDiaAtencion: true,
      horaPeru: '',
      mensaje: ''
    };
  }
};
