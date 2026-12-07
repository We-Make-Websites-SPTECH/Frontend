const formatoDataHora = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const formatoDataHoraCurta = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

function paraData(valor) {
  // Jackson pode serializar LocalDateTime como lista [ano, mes, dia, hora, minuto, ...].
  if (Array.isArray(valor)) {
    const [ano, mes = 1, dia = 1, hora = 0, minuto = 0, segundo = 0, nano = 0] = valor
    return new Date(ano, mes - 1, dia, hora, minuto, segundo, Math.floor(nano / 1e6))
  }

  return new Date(valor)
}

export function formatarDataHora(valor) {
  if (!valor) {
    return '—'
  }

  const data = paraData(valor)

  if (Number.isNaN(data.getTime())) {
    return String(valor)
  }

  return formatoDataHora.format(data).replace(', ', ' às ')
}

export function formatarDataHoraCurta(valor) {
  if (!valor) {
    return '—'
  }

  const data = paraData(valor)

  if (Number.isNaN(data.getTime())) {
    return String(valor)
  }

  return formatoDataHoraCurta.format(data)
}

export function hojeISO() {
  return new Date().toLocaleDateString('en-CA')
}
